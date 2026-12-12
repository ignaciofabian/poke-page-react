# PokéStore

[![Live](https://img.shields.io/badge/live-poke--page--react.vercel.app-brightgreen?logo=vercel)](https://poke-page-react.vercel.app)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/tests-64%20pasando-success?logo=vitest&logoColor=white)
![Estado](https://img.shields.io/badge/estado-actualizado-blue)

**🔴 Live:** **[https://poke-page-react.vercel.app](https://poke-page-react.vercel.app)**

Tienda en línea de cartas Pokémon desarrollada con React y Vite como proyecto académico de DUOC UC. Permite explorar un catálogo de cartas, filtrarlas por tipo, administrar un carrito, registrarse, iniciar sesión, confirmar pedidos de prueba y gestionar cartas y usuarios desde un panel de administrador.

El proyecto nació como un sitio HTML estático, se migró a una SPA en React con datos de prueba y ahora se conecta a un backend propio: **[backend-pokepage](https://github.com/bburgosvader/backend-pokepage)** (Node.js + Express + MongoDB Atlas). El catálogo, las cuentas, el inicio de sesión (con token JWT) y los pedidos se guardan en el backend; el navegador solo guarda la sesión activa, el carrito y el newsletter.

## Estado del proyecto

✅ **Actualizado (diciembre 2026).** Frontend conectado al backend con autenticación JWT, pedidos guardados en la base de datos y diseño adaptable con Bootstrap.

- Rutas, carrito y sesión en React (`App.jsx`); datos y pedidos desde la API REST (`src/services/userService.js`).
- Validación de todos los formularios con mensajes bajo cada campo (`src/utils/validaciones.js`).
- Panel de administrador para cartas, usuarios y pedidos.
- Suite de pruebas con Vitest: 9 archivos y 64 pruebas pasando, con el backend simulado y pruebas de accesibilidad con jest-axe. Cobertura en [docs/COBERTURA.md](docs/COBERTURA.md).
- Manual de uso en [docs/MANUAL-USUARIO.md](docs/MANUAL-USUARIO.md).
- Despliegue continuo en Vercel desde la rama `main` de GitHub: cada cambio fusionado en `main` se publica automáticamente en el enlace **Live**.

## Demo en vivo

| | |
| --- | --- |
| **URL** | [https://poke-page-react.vercel.app](https://poke-page-react.vercel.app) |
| **Plataforma** | Vercel |
| **Rama desplegada** | `main` |
| **Repositorio** | [github.com/ignaciofabian/poke-page-react](https://github.com/ignaciofabian/poke-page-react) |

Para probar la demo puedes usar cualquiera de las [cuentas de prueba](#cuentas-de-prueba). Con la cuenta de administrador se habilita el acceso a `/admin`.

> Las cuentas, pedidos y cambios al catálogo se guardan en la base de datos del backend, así que se ven desde cualquier navegador. El backend gratuito de Render se suspende si no recibe visitas: la primera carga puede tardar cerca de un minuto.

## Funcionalidades

**Para clientes**

- Página de inicio con cartas destacadas e información de contacto.
- Catálogo de 40 cartas con búsqueda por nombre y filtros por tipo (agua, eléctrico, fuego, lucha, normal, planta y psíquico).
- Detalle de cada carta, con selector de cantidad y productos relacionados.
- Carrito para agregar, aumentar, disminuir y eliminar productos; se conserva al recargar la página.
- Registro e inicio de sesión, con opción **Recordarme** y cierre de sesión.
- Mi cuenta: edición del nombre y consulta de los pedidos propios.
- Confirmación de pedidos para usuarios con sesión iniciada: el pedido se guarda en el backend, que calcula el total con sus propios precios.
- Video "Aprende a jugar" en la página Nosotros (canal oficial de Pokémon en YouTube).
- Suscripción al newsletter.
- Página 404 para rutas inexistentes.

**Para el administrador**

- Agregar, editar, eliminar y restaurar cartas del catálogo.
- Bloquear, desbloquear y eliminar usuarios.
- Ver todos los pedidos de la tienda.

## Tecnologías

- **React 19:** componentes funcionales, estado con `useState` y efectos con `useEffect`.
- **Vite:** servidor de desarrollo y compilación para producción.
- **React Router:** rutas, navegación y parámetros de búsqueda.
- **Bootstrap 5.3 (CSS):** grilla adaptable (`row`/`col`), menú plegable en móviles (`d-none`/`d-lg-flex`), campos de formulario con `form-control`, `is-invalid` e `invalid-feedback`, y video con `ratio-16x9`.
- **CSS propio:** estilos por página y componente, cargados después de Bootstrap para que tengan prioridad.
- **API REST con JWT:** `fetch` con la cabecera `Authorization: Bearer <token>`.
- **Vitest y Testing Library:** pruebas de componentes, rutas y comportamiento de usuarios.
- **jsdom y jest-axe:** entorno de navegador para pruebas y comprobaciones automáticas de accesibilidad.
- **ESLint:** revisión estática del código.
- **Vercel:** hosting y despliegue continuo.

## Requisitos e instalación

La versión instalada de Vite requiere Node.js `20.19+` dentro de la rama 20, o `22.12+`. También necesitas npm.

Clona el repositorio, instala las dependencias e inicia el servidor:

```bash
git clone https://github.com/ignaciofabian/poke-page-react.git
cd poke-page-react
npm install
npm run dev
```

Abre la dirección que indique la terminal. Por defecto, Vite suele utilizar `http://localhost:5173`.

El front usa la URL del backend de la variable `VITE_API_URL` (ver `src/config.js`). Si no está definida usa `http://localhost:3000`, donde corre el backend con `npm run dev`. Para usar el backend publicado, crea un archivo `.env.local`:

```bash
VITE_API_URL=https://backend-pokepage.onrender.com
```

Si PowerShell bloquea la ejecución de `npm.ps1`, puedes usar `npm.cmd` en los mismos comandos, por ejemplo `npm.cmd run dev`.

## Estructura del proyecto

```text
poke-page-react/
|-- public/                 # Archivos públicos e imágenes
|-- src/
|   |-- assets/             # Imágenes y estilos de las páginas
|   |-- components/         # Header, Footer, Catalog y ProductCard
|   |-- pages/              # Páginas de la aplicación
|   |-- services/           # userService.js: todas las peticiones al backend
|   |-- utils/              # validaciones.js, token.js (vencimiento del JWT) y money.js
|   |-- test/               # Pruebas y configuración compartida
|   |-- App.jsx             # Rutas, carrito, sesión y renovación del token
|   |-- main.jsx            # Inicio de React, BrowserRouter y Bootstrap
|   |-- index.css           # Estilos globales
|-- docs/                 # Manual de usuario y reporte de cobertura
|-- package.json            # Dependencias y comandos
|-- vite.config.js          # Configuración de Vite y Vitest
```

`App.jsx` mantiene el estado compartido del carrito y la sesión, y pasa datos y funciones a las páginas mediante props. `src/services/userService.js` concentra todas las llamadas a la API para mantener esa lógica fuera de los componentes de interfaz.

## Rutas

| Ruta | Contenido |
| --- | --- |
| `/` | Inicio y cartas destacadas |
| `/cartas` | Catálogo completo |
| `/productos/:id` | Detalle de una carta |
| `/nosotros` | Información de la tienda |
| `/login` | Inicio de sesión |
| `/registro` | Registro de usuarios |
| `/recuperar` | Información sobre recuperación de acceso |
| `/mi-cuenta` | Datos personales y pedidos; requiere sesión |
| `/admin` | Panel exclusivo del administrador |
| `*` | Página no encontrada |

El catálogo utiliza los parámetros `tipo` y `q` en la URL. Por ejemplo, [`/cartas?tipo=fuego`](https://poke-page-react.vercel.app/cartas?tipo=fuego) muestra las cartas de fuego.

## Cuentas de prueba

Las cuentas las crea el backend (ver su README, sección "Cuentas iniciales"):

| Cuenta | Correo | Contraseña |
| --- | --- | --- |
| Administrador | `admin@pokestore.cl` | La de `POKESTORE_ADMIN_PASSWORD` en el backend (`Pokemon123!` en desarrollo) |
| Clientes (solo en desarrollo) | `ignacio@pokestore.cl`, `bryan@pokestore.cl`, `felipe@pokestore.cl` | `123456` |

También puedes crear una cuenta en `/registro` (contraseña de al menos 6 caracteres). El rol lo decide el backend: el front solo lo lee de la respuesta del inicio de sesión para mostrar u ocultar el panel `/admin`, y el backend lo vuelve a revisar en cada petición.

## Sesión y token

1. Al iniciar sesión o registrarse, el backend responde `{ email, nombre, rol, token }`.
2. El front guarda esa sesión en `localStorage` si se marca **Recordarme**, o en `sessionStorage` si no (se borra al cerrar la pestaña).
3. Cada petición protegida (perfil, pedidos, panel admin) envía `Authorization: Bearer <token>`.
4. El token dura 1 hora. Cinco minutos antes de vencer, `App.jsx` pide uno nuevo a `POST /auth/renovar`, así la sesión sigue mientras se use la página.
5. Si el backend responde 401 a una petición con token (venció o la cuenta fue bloqueada), se cierra la sesión y el login muestra "Tu sesión expiró. Inicia sesión nuevamente.".
6. Al recargar, si el token guardado ya venció se descarta sin llamar al backend.

| Clave | Almacenamiento | Uso |
| --- | --- | --- |
| `pokestore-user` | localStorage o sessionStorage | Sesión actual: correo, nombre, rol y token |
| `pokestore-cart` | localStorage | Productos y cantidades del carrito |
| `pokestore-newsletter` | localStorage | Correos suscritos al newsletter |

## Pruebas

Para ejecutar la suite una vez:

```bash
npm test
```

Para trabajar con las pruebas en modo observación:

```bash
npm test -- --watch
```

Para generar el reporte de cobertura:

```bash
npm run test:coverage
```

Las pruebas están en `src/test` y no necesitan el backend: `src/test/api.js` reemplaza `fetch` por un backend simulado y crea tokens JWT de prueba. Cubren:

- `Validaciones.test.js` y `Token.test.js`: reglas de cada campo y lectura del vencimiento del token.
- `Servicio.test.js`: cabecera `Authorization`, errores del backend, sin conexión y cierre de sesión ante un 401.
- `Usuarios.test.jsx`: login, registro, redirección según rol, Recordarme, token vencido o rechazado, renovación, Mi cuenta y pedidos.
- `Paginas.test.jsx`: detalle de carta (incluido 404), newsletter y acciones del administrador.
- `Inicio.spec.jsx`, `Rutas.test.jsx`, `Renderizado.test.jsx` y `Accesibilidad.test.jsx` (jest-axe sobre el login).

`setup.js` carga los matchers de Testing Library y jest-axe, simula un catálogo vacío antes de cada prueba y limpia el almacenamiento después. El resultado de la cobertura está en [docs/COBERTURA.md](docs/COBERTURA.md).

## Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo |
| `npm test` | Ejecuta las pruebas con Vitest |
| `npm run test:coverage` | Ejecuta las pruebas y muestra la cobertura |
| `npm run lint` | Revisa el código con ESLint |
| `npm run build` | Genera la compilación en `dist/` |
| `npm run preview` | Sirve localmente la compilación generada |

Antes de entregar cambios, ejecuta:

```bash
npm test
npm run lint
npm run build
```

Para revisar la compilación en el navegador, ejecuta `npm run preview` después de `npm run build`.

## Equipo

Proyecto desarrollado por Ignacio, Bryan y Felipe para DUOC UC.
