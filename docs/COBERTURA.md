# Pruebas y cobertura

Resultado de `npm run test:coverage` (Vitest 5 + cobertura v8), diciembre 2026.

- **9 archivos de prueba, 64 pruebas, todas pasando.**
- Las pruebas no usan el backend real: `src/test/api.js` reemplaza `fetch` por un backend simulado, así se pueden probar respuestas como 401, 404, 409, 500 o la falta de conexión.
- La cobertura mide el código de la aplicación en `src/` (sin contar las pruebas ni `main.jsx`).

## Resumen

| Métrica | Cobertura |
| --- | --- |
| Sentencias | 89,37 % (446/499) |
| Ramas | 91,25 % (292/320) |
| Funciones | 84,21 % (128/152) |
| Líneas | 89,37 % (412/461) |

## Por archivo

| Archivo | Sentencias | Ramas | Funciones | Líneas |
| --- | --- | --- | --- | --- |
| src/App.jsx | 86.86% | 81.57% | 85.18% | 88.17% |
| src/config.js | 100% | 100% | 100% | 100% |
| src/components/Campo.jsx | 100% | 100% | 100% | 100% |
| src/components/Catalog.jsx | 83.33% | 90% | 64.28% | 82.35% |
| src/components/Footer.jsx | 91.66% | 94.44% | 100% | 95.45% |
| src/components/Header.jsx | 67.85% | 85.71% | 33.33% | 70.37% |
| src/components/ProductCard.jsx | 100% | 100% | 100% | 100% |
| src/pages/Admin.jsx | 84.88% | 81.57% | 83.87% | 84.14% |
| src/pages/Cartas.jsx | 100% | 100% | 100% | 100% |
| src/pages/Inicio.jsx | 57.14% | 25% | 100% | 57.14% |
| src/pages/Login.jsx | 90.69% | 94.73% | 100% | 90.47% |
| src/pages/MiCuenta.jsx | 97.14% | 95.83% | 100% | 96.96% |
| src/pages/Nosotros.jsx | 100% | 100% | 100% | 100% |
| src/pages/Productos.jsx | 95.65% | 100% | 90% | 95.45% |
| src/services/userService.js | 97.61% | 100% | 94.44% | 97.22% |
| src/utils/money.js | 100% | 100% | 100% | 100% |
| src/utils/token.js | 100% | 100% | 100% | 100% |
| src/utils/validaciones.js | 100% | 100% | 100% | 100% |

## Qué se prueba

| Archivo de prueba | Pruebas | Qué revisa |
| --- | --- | --- |
| `Validaciones.test.js` | 14 | Reglas de correo, contraseña, confirmación, nombre, precio e imagen; formularios completos de cuenta y carta |
| `Token.test.js` | 4 | Lectura del vencimiento del JWT, token dañado o vencido, momento de renovación |
| `Servicio.test.js` | 9 | Cabecera `Authorization`, cuerpo JSON, errores del backend, sin conexión, 401 con y sin token, pedido con solo id y cantidad |
| `Usuarios.test.jsx` | 19 | Login y registro con validación por campo, redirección según rol, Recordarme, cierre de sesión, token vencido, token rechazado (401), renovación, edición del nombre, carrito y pedidos |
| `Paginas.test.jsx` | 9 | Detalle de carta (encontrada, 404, error 500), newsletter, alta, edición y eliminación de cartas, bloqueo de usuarios, errores del panel |
| `Inicio.spec.jsx` | 4 | Inicio, cartas destacadas, catálogo completo y error al cargarlo |
| `Rutas.test.jsx` | 3 | Carga de las rutas `/`, `/login` y `/mi-cuenta` |
| `Renderizado.test.jsx` | 1 | La aplicación se monta sin errores |
| `Accesibilidad.test.jsx` | 1 | La página de login no tiene infracciones detectables con jest-axe |

## Partes con menor cobertura

- `Header.jsx`: los botones del menú móvil y de cantidades en el carrito se prueban solo en parte; el flujo de compra completo sí está probado.
- `Inicio.jsx`: falta probar el desplazamiento automático a la sección de contacto al abrir `/#contacto`.
- `Catalog.jsx`: los filtros por tipo y la búsqueda por nombre no tienen prueba propia.

## Cómo repetirlo

```bash
npm install
npm run test:coverage
```
