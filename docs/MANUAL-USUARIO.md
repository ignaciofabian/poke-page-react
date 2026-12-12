# Manual de usuario: PokéStore

PokéStore es una tienda en línea de cartas Pokémon. Este manual explica cómo usarla como cliente y como administrador.

- **Sitio:** https://poke-page-react.vercel.app
- **Requisitos:** un navegador actualizado (Chrome, Edge, Firefox o Safari), en computador o celular.

> La primera vez que se abre el sitio en el día, el catálogo puede tardar cerca de un minuto en aparecer mientras el servidor se activa. Mientras tanto se muestra "Cargando cartas…".

---

## 1. Navegar por la tienda

| Página | Cómo llegar | Qué tiene |
| --- | --- | --- |
| Inicio | Logo **PokéStore** | Cartas destacadas, información y contacto |
| Cartas | Menú **Cartas** | Catálogo completo con buscador y filtros |
| Nosotros | Menú **Nosotros** | Información de la tienda y el video "Aprende a jugar" |
| Contacto | Menú **Contacto** | Datos de contacto de la tienda (al final del inicio) |
| Mi cuenta | Botón **👤 con tu nombre** (con sesión iniciada) | Tus datos y tus pedidos |
| Admin | Menú **Admin** (solo administrador) | Panel de administración |

En el celular, el menú se abre con el botón **☰ Menú** y se cierra con **✕ Cerrar**.

### Buscar y filtrar cartas

1. Entra a **Cartas**.
2. Escribe parte del nombre en el buscador y presiona **Buscar**, o elige uno de los botones de tipo (agua, eléctrico, fuego, lucha, normal, planta o psíquico).
3. Bajo el título se indica cuántas cartas se encontraron.

### Ver el detalle de una carta

Haz clic en la imagen o el nombre de una carta. Verás su precio y tipo, un selector de cantidad (**−** / **+**) y cartas relacionadas del mismo tipo. Si la carta ya no existe se muestra "Carta no encontrada" con un enlace para volver al catálogo.

---

## 2. Crear una cuenta e iniciar sesión

### Registrarse

1. Presiona **👤 Iniciar sesión** en el encabezado y luego **Regístrate**.
2. Completa:
   - **Nombre** (hasta 60 caracteres).
   - **Correo electrónico** válido, por ejemplo `nombre@correo.cl`.
   - **Contraseña** de al menos 6 caracteres.
   - **Repite la contraseña** (debe ser igual).
3. Presiona **CREAR CUENTA**. Quedarás con la sesión iniciada en **Mi cuenta**.

Si un campo tiene un error, aparece en rojo con el mensaje debajo, y el formulario no se envía hasta corregirlo. Si el correo ya está registrado, se muestra el aviso correspondiente.

### Iniciar sesión

1. Escribe tu correo y contraseña.
2. Marca **Recordarme** si quieres que la sesión siga abierta aunque cierres el navegador. Sin esa opción, la sesión se cierra al cerrar la pestaña.
3. Presiona **INICIAR SESIÓN**. Los clientes llegan a **Mi cuenta** y el administrador a su **Panel de administración**.

Mensajes posibles:

| Mensaje | Qué significa |
| --- | --- |
| El correo o la contraseña son incorrectos. | Revisa los datos. También aparece si la cuenta fue bloqueada. |
| Tu sesión expiró. Inicia sesión nuevamente. | Pasó demasiado tiempo sin usar la página, o el administrador bloqueó la cuenta. |
| No se pudo conectar con el servidor… | No hay internet o el servidor no responde. Intenta de nuevo en unos segundos. |

Mientras usas la página, la sesión se renueva sola.

### Cerrar sesión

Presiona **Salir** en el encabezado o **Cerrar sesión** en **Mi cuenta**.

---

## 3. Comprar

1. En el catálogo, presiona **Agregar al carro** (o, en el detalle de una carta, elige la cantidad y presiona **Añadir al carrito**).
2. El carrito se abre a la derecha. Ahí puedes sumar (**+**), restar (**−**) o **Quitar** cartas. El total se actualiza solo.
3. El carrito se guarda aunque recargues la página. Para abrirlo, usa el botón **Carrito 🛒** del encabezado.
4. Presiona **Confirmar pedido**:
   - Sin sesión iniciada, el botón dice **Iniciar sesión para continuar** y te lleva al login.
   - Con sesión, el pedido se envía a la tienda, el carrito se vacía y se te lleva a **Mi cuenta**, donde aparece el pedido.
5. Si el pedido no se pudo guardar (por ejemplo, una carta ya no está disponible), el mensaje aparece en el carrito y tus productos se conservan.

> El total final lo calcula la tienda con los precios vigentes.

---

## 4. Mi cuenta

- **Mis datos:** puedes cambiar tu nombre y presionar **Actualizar datos**. El correo no se puede cambiar.
- **Mis pedidos:** lista de tus pedidos con su número, fecha, cartas, cantidades y total.

---

## 5. Newsletter

Al final de cada página, escribe tu correo y presiona **Suscribirme**. Si el correo no es válido se indica bajo el campo.

---

## 6. Panel de administración

Solo lo ve la cuenta con rol de administrador. Arriba se muestra un resumen: cantidad de cartas, usuarios y pedidos.

### Cartas

- **Agregar:** completa Nombre (hasta 40 caracteres), Tipo, Precio (número entero en pesos, sin puntos; por ejemplo `15000`) y, si quieres, la URL de la imagen (debe empezar con `http://`, `https://` o `/`; si la dejas vacía se usa una imagen por defecto). Presiona **Agregar carta**.
- **Editar:** presiona **Editar** junto a la carta, cambia los datos y presiona **Guardar cambios** (o **Cancelar**).
- **Eliminar:** presiona **Eliminar** y confirma.
- **Restaurar cartas originales:** vuelve el catálogo a su estado inicial (pide confirmación).

### Usuarios

- **Bloquear / Desbloquear:** un usuario bloqueado no puede iniciar sesión, y si tenía la sesión abierta se le cierra la próxima vez que use algo de su cuenta (por ejemplo, ver sus pedidos o comprar).
- **Eliminar:** borra la cuenta (pide confirmación).
- Tu propia cuenta no muestra estos botones, para no bloquearte por error.

### Pedidos

Lista de todos los pedidos de la tienda con su número, el correo del cliente, la fecha, la cantidad de cartas y el total.

---

## 7. Preguntas frecuentes

**¿Olvidé mi contraseña?**
La recuperación automática no está disponible. Escribe a la tienda usando los datos de **Contacto**.

**¿Por qué el catálogo tarda en cargar?**
El servidor gratuito se suspende cuando no tiene visitas y tarda unos segundos en volver a activarse.

**¿Mis datos quedan en el navegador?**
Solo la sesión (correo, nombre y un código de acceso temporal), el carrito y el correo del newsletter. Las cuentas y los pedidos se guardan en el servidor de la tienda.
