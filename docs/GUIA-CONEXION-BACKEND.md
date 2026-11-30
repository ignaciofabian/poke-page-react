# Guía: conexión del frontend con el backend

Esta guía explica cómo el frontend de PokéStore se comunica con la API del backend (`backend-pokepage`): dónde se configura la URL, cómo se hacen las peticiones, cómo se obtiene y se guarda el token al iniciar sesión, y cómo se envía en las rutas protegidas.

El frontend empezó con datos simulados (`localStorage`). En los últimos commits (`13a02cc`, `4f3ef3e` y `d21178f`) se reemplazaron por llamadas al backend. La explicación de cómo el backend valida los tokens y se conecta a MongoDB está en el repositorio del backend, en `docs/GUIA-CONEXION-Y-AUTENTICACION.md`.

## Índice

1. [Visión general](#1-visión-general)
2. [Configurar la URL del backend](#2-configurar-la-url-del-backend)
3. [La función `request`](#3-la-función-request)
4. [Peticiones públicas: el catálogo](#4-peticiones-públicas-el-catálogo)
5. [Inicio de sesión y registro](#5-inicio-de-sesión-y-registro)
6. [Dónde se guarda el token](#6-dónde-se-guarda-el-token)
7. [Enviar el token en las rutas protegidas](#7-enviar-el-token-en-las-rutas-protegidas)
8. [Páginas protegidas y rol de administrador](#8-páginas-protegidas-y-rol-de-administrador)
9. [Cerrar sesión y vencimiento del token](#9-cerrar-sesión-y-vencimiento-del-token)
10. [Errores](#10-errores)
11. [Qué sigue en el navegador](#11-qué-sigue-en-el-navegador)
12. [Probar la integración en local](#12-probar-la-integración-en-local)
13. [Limitaciones conocidas](#13-limitaciones-conocidas)

---

## 1. Visión general

```mermaid
sequenceDiagram
  actor U as Usuario
  participant L as Login.jsx
  participant S as userService.js
  participant A as App.jsx
  participant B as Backend (/api/v1)
  participant ST as localStorage / sessionStorage

  U->>L: correo + contraseña
  L->>S: authenticateUser(email, password)
  S->>B: POST /auth/iniciar-sesion { email, password }
  B-->>S: { email, nombre, rol, token }
  S-->>L: { email, name, rol, token }
  L->>A: login(account, remember)
  A->>ST: guarda "pokestore-user"
  A->>A: setUser(account)

  Note over U,B: Más tarde, en una página protegida
  U->>A: abre /admin
  A->>S: getUsers(user.token)
  S->>B: GET /admin/users<br/>Authorization: Bearer <token>
  B-->>S: 200 lista · 401 sin sesión · 403 sin permisos
```

Archivos involucrados:

| Archivo | Papel |
|---|---|
| [src/config.js](../src/config.js) | URL base del backend (`API_URL`). |
| [src/services/userService.js](../src/services/userService.js) | Función `request` y llamadas de autenticación y administración. |
| [src/App.jsx](../src/App.jsx) | Guarda la sesión (`user`) y la reparte a las páginas por props. |
| [src/pages/Login.jsx](../src/pages/Login.jsx) | Formulario de login, registro y recuperación. |
| [src/pages/MiCuenta.jsx](../src/pages/MiCuenta.jsx) | Cambiar el nombre (ruta protegida). |
| [src/pages/Admin.jsx](../src/pages/Admin.jsx) | CRUD de cartas y gestión de usuarios (rutas de admin). |
| [src/components/Catalog.jsx](../src/components/Catalog.jsx), [src/pages/Productos.jsx](../src/pages/Productos.jsx) | Catálogo público. |

## 2. Configurar la URL del backend

[src/config.js:6](../src/config.js#L6):

```js
export const API_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:3000').replace(/\/$/, '')
```

- `VITE_API_URL` se define en un archivo `.env` (ver [.env.example](../.env.example)) o en el panel de Vercel.
- Si no está definida, se usa el backend local `http://localhost:3000`.
- Vite solo expone al navegador las variables que empiezan por `VITE_`, y **las escribe en el código al compilar**. Si se cambia en Vercel, hay que volver a desplegar; en local, reiniciar `npm run dev`.
- Se quita la `/` final para poder escribir `${API_URL}/api/v1/...` sin duplicarla.

| Entorno | `VITE_API_URL` |
|---|---|
| Local | `http://localhost:3000` (o sin definir) |
| Producción (Vercel) | `https://backend-pokepage.onrender.com` |

El backend, a su vez, debe aceptar el origen del frontend en su variable `FRONTEND_URL` (CORS). Si falta, el navegador bloquea las respuestas y en la consola aparece *blocked by CORS policy*.

## 3. La función `request`

Todas las llamadas de cuentas y administración pasan por `request` ([userService.js:17](../src/services/userService.js#L17)):

```js
request(path, { token, method = 'GET', body })
```

Qué hace:

1. Arma la URL: `${API_URL}/api/v1${path}`.
2. Si hay `body`, agrega `Content-Type: application/json` y lo envía con `JSON.stringify`. El backend usa `express.json()`, que solo lee el cuerpo con esa cabecera.
3. **Si hay `token`, agrega `Authorization: Bearer <token>`** ([userService.js:21](../src/services/userService.js#L21)).
4. Lee la respuesta como JSON. Si no es JSON, usa `null`.
5. `fetch` **no** lanza error cuando el servidor responde 401 o 500; solo cuando no hay red. Por eso se revisa `response.ok` a mano. Si la respuesta es un error, lanza un `Error` con:
   - `error.message`: el texto que mandó el backend en `{ "error": "..." }`.
   - `error.status`: el código HTTP.

Ejemplo de uso:

```js
// pública
const cartas = await request('/cards')

// protegida
await request('/admin/cards', { token, method: 'POST', body: { name, type, price, image } })
```

## 4. Peticiones públicas: el catálogo

`GET /api/v1/cards` y `GET /api/v1/cards/:id` no necesitan token. Se llaman con `fetch` directamente (no con `request`) en tres lugares:

| Dónde | Para qué |
|---|---|
| [App.jsx](../src/App.jsx) | Tener las cartas para calcular el carrito (nombre, precio, imagen). |
| [Catalog.jsx:35](../src/components/Catalog.jsx#L35) | Mostrar el catálogo. El filtro por tipo y la búsqueda se hacen en el navegador. |
| [Productos.jsx:15](../src/pages/Productos.jsx#L15) | Detalle de una carta y cartas relacionadas. |

El panel de administración, en cambio, carga las cartas con `request('/cards')`.

## 5. Inicio de sesión y registro

[Login.jsx](../src/pages/Login.jsx) usa el mismo formulario para tres modos (`login`, `register`, `recover`). Al enviar ([Login.jsx:30](../src/pages/Login.jsx#L30)):

1. Llama a `authenticateUser(email, password)` o a `registerUser(email, password, name)`.
2. Esas funciones hacen `POST /auth/iniciar-sesion` o `POST /auth/registro`. El backend responde:

   ```json
   { "email": "ash@pokestore.cl", "nombre": "Ash", "rol": "user", "token": "eyJhbGciOi..." }
   ```

3. `toAccount` ([userService.js:40](../src/services/userService.js#L40)) renombra `nombre` a `name`, que es el nombre que usa el resto del frontend:

   ```js
   { email, name, rol, token }
   ```

4. `login(account, remember)` de `App.jsx` guarda la sesión (sección 6).
5. Redirige a `/admin` si `rol` es `admin`, o a `/mi-cuenta` si no.

El registro también devuelve un token, así que el usuario queda con la sesión iniciada sin tener que volver a escribir sus datos.

**El frontend no comprueba la contraseña ni decide el rol**: solo envía los datos y usa lo que responde el backend.

## 6. Dónde se guarda el token

`App.jsx` guarda la sesión en el estado `user` y en el navegador, bajo la clave `pokestore-user`:

| "Recordarme" | Almacenamiento | Dura |
|---|---|---|
| Marcado | `localStorage` | Hasta cerrar sesión (aunque se cierre el navegador). |
| Sin marcar | `sessionStorage` | Hasta cerrar la pestaña. |

`login()` ([App.jsx:103](../src/App.jsx#L103)) borra primero la sesión de ambos almacenamientos y luego la guarda solo en el que corresponde.

Al cargar la página, el estado inicial `user` ([App.jsx:42](../src/App.jsx#L42)) se lee de `localStorage` y, si no está, de `sessionStorage`. Las sesiones sin `token` (guardadas por la versión anterior, con datos simulados) se descartan ([App.jsx:47](../src/App.jsx#L47)), porque no sirven para hablar con el backend.

Desde `App.jsx`, el `user` (con su `token`) llega a las páginas por props: `<MiCuenta user={user} />`, `<Admin user={user} />`, etc.

Al cambiar el nombre en *Mi cuenta*, `updateUser` ([App.jsx:127](../src/App.jsx#L127)) actualiza la sesión guardada en el mismo almacenamiento donde estaba, conservando el token.

## 7. Enviar el token en las rutas protegidas

Las funciones que llaman a rutas protegidas reciben el token como primer argumento y se lo pasan a `request`:

| Función / llamada | Petición | Dónde se usa |
|---|---|---|
| `updateProfile(token, name)` | `PATCH /auth/perfil` | `App.jsx` → `MiCuenta` |
| `getUsers(token)` | `GET /admin/users` | `Admin.jsx` |
| `setBlocked(token, email, blocked)` | `PATCH /admin/users/:email` | `Admin.jsx` |
| `deleteUser(token, email)` | `DELETE /admin/users/:email` | `Admin.jsx` |
| `request('/admin/cards', { token, method: 'POST' })` | Crear carta | `Admin.jsx` |
| `request('/admin/cards/:id', { token, method: 'PUT' })` | Editar carta | `Admin.jsx` |
| `request('/admin/cards/:id', { token, method: 'DELETE' })` | Eliminar carta | `Admin.jsx` |
| `request('/admin/cards/reset', { token, method: 'POST' })` | Restaurar catálogo | `Admin.jsx` |

Todas terminan enviando la cabecera:

```
Authorization: Bearer eyJhbGciOi...
```

Con ella, el backend verifica la firma del token, comprueba en MongoDB que la cuenta siga activa y, en `/admin/*`, que su rol sea `admin`.

El correo va en la URL de las rutas de usuarios, por eso se codifica con `encodeURIComponent` (por ejemplo, un `+` en el correo).

## 8. Páginas protegidas y rol de administrador

Las páginas revisan la sesión antes de mostrarse:

| Página | Condición | Si no se cumple |
|---|---|---|
| `/mi-cuenta` | Hay `user` | Redirige a `/login` |
| `/admin` | `user.rol === 'admin'` ([Admin.jsx:24](../src/pages/Admin.jsx#L24)) | Redirige a `/` |
| `/login`, `/registro` | No hay `user` | Redirige a `/mi-cuenta` |

El *Header* también usa `user.rol` para mostrar el enlace "Admin".

**Estas comprobaciones son solo de interfaz.** Cualquiera puede editar `pokestore-user` en el navegador y escribir `"rol": "admin"`: verá la página del panel, pero cada petición a `/admin/*` fallará con `401` o `403`, porque el backend no confía en lo que dice el frontend y vuelve a revisar el token y el rol en la base de datos. La seguridad real está en el backend.

## 9. Cerrar sesión y vencimiento del token

`logout()` ([App.jsx:116](../src/App.jsx#L116)) borra `pokestore-user` de ambos almacenamientos, limpia el estado y lleva a `/login`.

El backend no guarda sesiones, así que no hay una petición de "cerrar sesión": el token simplemente se olvida en el navegador. Si alguien lo hubiera copiado, seguiría funcionando hasta que venza.

**El token vence a la hora.** El frontend no lo revisa: la sesión sigue apareciendo como iniciada, pero la siguiente petición protegida responde `401` y la página muestra el mensaje del backend (`"Inicia sesión nuevamente."`). Para seguir, hay que cerrar sesión y volver a entrar. Lo mismo pasa si un administrador bloquea o elimina la cuenta: el backend invalida sus tokens al instante.

## 10. Errores

| Código | Cuándo | Qué muestra el frontend |
|---|---|---|
| `400` | Datos inválidos (correo con formato incorrecto, contraseña de menos de 6 caracteres, carta inválida) | Mensaje del backend |
| `401` en el login | Correo o contraseña incorrectos, o cuenta bloqueada | "El correo o la contraseña son incorrectos." ([Login.jsx:60](../src/pages/Login.jsx#L60)) |
| `401` en otras rutas | Token vencido o inválido, o cuenta bloqueada | Mensaje del backend ("Inicia sesión nuevamente." / "Sesión inválida.") |
| `403` | La cuenta no es admin | "Acceso restringido." |
| `409` | El correo ya está registrado | Mensaje del backend |

`MiCuenta` y `Admin` muestran `error.message` en un párrafo con `role="status"`, para que los lectores de pantalla lo anuncien.

## 11. Qué sigue en el navegador

No todo pasó al backend:

| Dato | Dónde está |
|---|---|
| Cartas | Backend (MongoDB) |
| Cuentas, contraseñas y roles | Backend (MongoDB) |
| Sesión (`pokestore-user`, con el token) | `localStorage` o `sessionStorage` |
| Carrito (`pokestore-cart`) | `localStorage` |
| Pedidos (`pokestore-orders`) | `localStorage` |

Los pedidos de *Mi cuenta* son solo locales: no se envían al backend y no se ven desde otro navegador.

## 12. Probar la integración en local

1. En el repositorio del backend: configurar `.env` (con `FRONTEND_URL=http://localhost:5173`) y ejecutar `npm run dev`. Debe aparecer `Conectado exitosamente a MongoDB Atlas`.
2. En este repositorio: copiar `.env.example` a `.env` (o dejar `VITE_API_URL` sin definir) y ejecutar `npm run dev`.
3. Abrir http://localhost:5173 y entrar con `admin@pokestore.cl` / `Pokemon123!` (o `ignacio@pokestore.cl` / `123456` como usuario normal).
4. En las herramientas de desarrollo del navegador:
   - **Red (Network)**: ver la petición `iniciar-sesion` y su respuesta con el `token`; luego, en `/admin`, ver la cabecera `Authorization: Bearer ...` en `users`.
   - **Aplicación (Application) → Storage**: ver `pokestore-user` en `localStorage` o `sessionStorage`.
5. Para probar la protección del backend: con un usuario normal, cambiar `rol` a `admin` en `pokestore-user`, recargar y abrir `/admin`. El panel se muestra, pero la lista de usuarios falla con "Acceso restringido.".

En producción, la primera petición puede tardar entre 30 y 60 segundos: Render apaga el backend cuando no recibe tráfico.

## 13. Limitaciones conocidas

No se corrigieron en esta rama, que solo agrega documentación y comentarios:

- **No se detecta el vencimiento del token** (sección 9). Una mejora sería cerrar sesión automáticamente al recibir un `401` en una ruta protegida.
- **El token se guarda en `localStorage`/`sessionStorage`**, accesible desde JavaScript. Si la página tuviera una vulnerabilidad XSS, podría robarse. La alternativa habitual es una cookie `HttpOnly`.
- **Las peticiones públicas con `fetch` directo no manejan errores.** Si el backend no responde, el catálogo queda vacío sin mensaje.
- **Detalle de una carta inexistente:** el backend responde `404` con `{ "error": "..." }`, pero [Productos.jsx](../src/pages/Productos.jsx) guarda esa respuesta como si fuera una carta, así que no aparece "Carta no encontrada".
- **Pruebas desactualizadas:** varias pruebas de `src/test/` (por ejemplo, `Usuarios.test.jsx` y `Mock.test.js`) se escribieron para la versión con datos simulados. Fallan porque ahora el frontend llama al backend.
- **README parcialmente desactualizado:** las secciones "Cuentas de prueba" y "Almacenamiento y sesión" describen la versión anterior. Las cuentas actuales las crea el backend.
