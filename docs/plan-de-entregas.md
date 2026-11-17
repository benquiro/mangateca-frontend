# Plan de entregas del frontend

Orden de trabajo y criterios de aceptación para implementar el frontend por entregas. Cada entrega es una unidad que un agente puede tomar sola: dice qué construir, dónde está el diseño, qué endpoints usa y cómo se comprueba que está terminada.

## Documentos de referencia

El agente lee estos documentos antes de cada entrega. Las secciones concretas de la guía y del mapa de páginas se indican en cada entrega.

| Documento | Para qué |
|---|---|
| `docs/arquitectura-frontend.md` | Stack, dependencias, integración con la API, carpetas y pruebas |
| `docs/componentes.md` | Componentes, hooks y utilidades: capa, variantes y quién los usa; manda sobre los prototipos en las inconsistencias |
| `docs/errores-frontend.md` | Texto y ubicación de cada error de la API |
| `docs/paginas-frontend.md` | Rutas, contenido y endpoints de cada página (T1–T32, A1–A16) |
| `docs/design/guia-de-diseno.md` | Tokens, componentes, textos y decisiones de cada pantalla |
| `docs/design/NN-*.html` | Referencia visual. Se abre en el navegador; **no se copia su HTML**: se reconstruye con los componentes del proyecto |
| `mangateca-backend/docs/api/openapi.json` | Contrato de la API (1.3.2) |
| `mangateca-backend/docs/seed-data.md` | Cuentas y datos de prueba del backend local |

## Definición de terminado (todas las entregas)

Una entrega está terminada cuando se cumplen **todos** estos puntos, además de sus criterios propios:

1. `npm run lint`, `npm run build` y `npm run test` terminan sin errores.
2. Cada criterio de aceptación tiene al menos una prueba (Vitest + Testing Library; MSW para la API) que falla si el criterio deja de cumplirse.
3. Cada código de error que la pantalla puede recibir muestra el texto y la ubicación de `docs/errores-frontend.md`, con una prueba por código propio.
4. Cada pantalla tiene sus estados: cargando, vacío, error y, si existen, sin sesión o sin permiso.
5. La pantalla coincide con su prototipo en estructura, textos y estados, a `1280px` y a `375px` de ancho.
6. La lista de "Accesibilidad mínima" de la guía se cumple: elementos nativos, foco visible, nombres accesibles, etiquetas, "Saltar al contenido" y el flujo completo con teclado.
7. Solo se usan tokens de la guía; ningún color, sombra ni radio sueltos.
8. Se revisa la pantalla con la skill `interface-review` (paso 5 de la "Ruta rápida" de la guía).
9. Con el backend local (`make up` en `mangateca-backend`) y las cuentas de `seed-data.md`, el flujo principal de la entrega funciona de punta a punta.
10. Commits con Conventional Commits; la documentación cambiada va en el mismo commit que el código.

## Resumen

| # | Entrega | Páginas | Depende de | Estado |
|---|---|---|---|---|
| E0 | Base del proyecto | — | — | Terminada |
| E1 | Capa de API y sesión | — | E0 | Terminada |
| E2 | Estructura de la tienda | Cabecera, pie, 404, error | E1 | Terminada |
| E3 | Acceso | T14–T17 | E2 | Lista |
| E4 | Carrito | T18 | E3 | Lista |
| E5 | Catálogo | T2–T8 | E4 | Lista |
| E6 | Ficha de producto | T9 | E5 | Lista |
| E7 | Inicio | T1 | E6 | Lista |
| E8 | Series, autor y editorial | T10–T13 | E5 | Lista |
| E9 | Compra y pago | T19–T20 | E4 | Lista |
| E10 | Mis pedidos | T21–T23 | E9 | Lista |
| E11 | Datos, direcciones, deseos y reseñas | T24–T28 | E3 | Lista |
| E12 | Contacto, ayuda y boletín | T29–T32 | E2 | Lista |
| E13 | Administración: estructura y Panel | A1 | E1 | Lista |
| E14 | Productos | A2–A3 | E13 | Lista |
| E15 | Inventario | A4 | E14 | Lista |
| E16 | Pedidos | A5–A6 | E13 | Lista |
| E17 | Devoluciones y reseñas | A7–A8 | E16 | Lista |
| E18 | Clasificaciones, series y colecciones | A9–A11 | E13 | Lista |
| E19 | Usuarios | A12–A13 | E13 | Lista |
| E20 | Mensajes, boletín y auditoría | A14–A16 | E13 | Lista |

La tienda va primero porque es lo que ven los clientes. Desde E13, la administración puede avanzar en paralelo a la tienda: no comparten pantallas, solo la base (E0–E1).

---

## E0 · Base del proyecto

**Alcance:** proyecto Vite + React + TypeScript con las dependencias y versiones de `arquitectura-frontend.md`; Tailwind v4 con los tokens de la guía (secciones Color, Tipografía, Forma, Profundidad y Movimiento) en `src/styles/globals.css`; fuente Manrope; `shadcn init`; ESLint y Prettier; Vitest con jsdom, Testing Library y MSW; scripts de "Scripts previstos"; estructura de carpetas vacía; `.nvmrc` con Node 26; proxy de Vite de `/api` a `http://localhost:8080`.

**Criterios de aceptación:**
1. `npm run dev` sirve la aplicación en `http://localhost:5173` y `npm run build` genera `dist/`.
2. Todos los tokens de color, radio y sombra de la guía existen como variables CSS y como utilidades de Tailwind, con los valores de la guía.
3. Una página de muestra con `Button` (principal, secundario, fantasma y de icono) coincide con la sección "Componentes" de la guía.
4. `npm run test` ejecuta una prueba de ejemplo con MSW activo.
5. Una petición a `/api/v1/genres` desde el navegador llega al backend local a través del proxy.

## E1 · Capa de API y sesión

**Alcance:** `orval.config.ts` y el cliente generado en `src/shared/api/generated/` desde `api/openapi.json`; `http-client.ts` (función propia de Orval) con token en memoria, renovación única y error tipado; `errors.ts` con `ProblemType` y `toUserMessage`; `query-client.ts` con la política de reintentos; proveedor de sesión (`GET /auth/me`, `POST /auth/refresh` al arrancar, `POST /auth/logout`); credencial del carrito de visitante en `localStorage`; formato de CLP y fechas en `shared/lib`.

**Referencias:** `arquitectura-frontend.md` ("Integración con el backend" y "Generación del cliente"); `errores-frontend.md` ("Errores genéricos" y "Reglas de implementación").

**Criterios de aceptación:**
1. `npm run api:generate` regenera el cliente sin cambios manuales y el proyecto compila.
2. Toda petición autenticada lleva `Authorization: Bearer <token>`; el token nunca se escribe en `localStorage` ni `sessionStorage`.
3. Si tres peticiones reciben 401 a la vez, se hace **una sola** llamada a `POST /auth/refresh` y las tres se repiten con el token nuevo.
4. Si la renovación falla, se borra la sesión y se navega a `/login?redirect=<ruta actual>` con el aviso de sesión caducada.
5. Al recargar la página con una cookie de renovación válida, la sesión se recupera sin pedir credenciales.
6. `toUserMessage` devuelve el texto de `errores-frontend.md` para cada código del catálogo y, para códigos desconocidos, el texto genérico de su estado.
7. TanStack Query no reintenta ningún 4xx y reintenta como mucho 2 veces los errores de red y los 5xx, solo en lecturas.
8. `formatClp(8990)` devuelve `$8.990`, y las fechas se formatean en español de Chile.

## E2 · Estructura de la tienda

**Alcance:** cabecera (logo, buscador con sugerencias, Manga · Cómics · Libros, menú "Explorar", Ofertas, deseos, cuenta y carrito), pie con el boletín, "Saltar al contenido", página 404 y error genérico, ruta de navegación.

**Referencias:** prototipos `03-inicio.html` (cabecera y pie) y `15-mensajes.html` (404 y error); guía, "Componentes" (Cabecera, Menú "Explorar", Buscador, Ruta de navegación) y "Boletín (baja y confirmación) y errores"; `paginas-frontend.md`, "Elementos globales".

**Endpoints:** `GET /genres`, `GET /search-suggestions?q=`, `GET /auth/me`, `POST /auth/logout`, `GET /users/me/restock-alerts/unread-count`, `POST /newsletter-subscriptions`.

**Criterios de aceptación:**
1. El buscador pide sugerencias al dejar de escribir (con un retardo), muestra títulos, autores y series, se maneja con flechas, Intro y `Esc`, y al enviarlo va a `/search?q=`.
2. El menú "Explorar" se abre con el ratón y con el teclado, y muestra Descubrir (Novedades, Más vendidos, Mejor valorados, Próximos lanzamientos y Series) y los géneros de la API.
3. El menú de cuenta muestra, según la sesión: iniciar sesión o crear cuenta (visitante); cuenta, pedidos, lista y cerrar sesión (cliente); y además el enlace al panel (`ADMIN`).
4. Al suscribirse al boletín, el formulario se sustituye por "Revisa tu correo. Te enviamos un enlace para confirmar la suscripción; vence en 7 días." (la API responde siempre 202).
5. Una ruta inexistente muestra la página 404, y un error al cargar muestra el error genérico con "Código de referencia".

**Cómo quedó (E2):**
- El bloque oscuro del boletín (`NewsletterSection`, en `shared/domain/newsletter/`) está construido y probado, pero **no va en el pie**: los prototipos solo lo muestran en el inicio, así que lo coloca la entrega E7. El criterio 4 se comprueba sobre ese componente.
- `GET /users/me/restock-alerts/unread-count` no se usa: los avisos de reposición llegan por correo y la campana se quitó (decisión del usuario, ver `guia-de-diseno.md`).
- El contador del carrito (`GET /carts/me`) llega con E4: `StoreHeader` ya acepta `cartCount`.
- `/` muestra una portada provisional hasta E7.

## E3 · Acceso (T14–T17)

**Alcance:** iniciar sesión, crear cuenta, recuperar contraseña y nueva contraseña; vuelta a la página de origen; aviso de sesión caducada.

**Referencias:** `09-acceso.html` (todos sus `?state=`); guía, "Acceso"; `errores-frontend.md`, "Acceso y cuenta".

**Endpoints:** `POST /auth/login`, `POST /auth/register`, `POST /auth/password-recovery-requests`, `POST /auth/password-resets`.

**Criterios de aceptación:**
1. Al iniciar sesión se vuelve a `redirect` (o al inicio) y la cabecera muestra la cuenta.
2. Crear cuenta inicia sesión justo después (`register` + `login`).
3. Credenciales incorrectas y cuenta bloqueada (`account-locked`) muestran **el mismo** aviso.
4. Recuperar contraseña muestra siempre el mensaje neutro, exista o no el correo.
5. Un enlace de recuperación vencido muestra el estado "Este enlace ya no sirve…" con "Pedir un enlace nuevo".
6. Las validaciones de cliente (correo, contraseña de 8 a 64 caracteres, nombre de 1 a 100) usan los textos de la guía.
7. Con `cliente@mangateca.example` / `Mangateca2026!` se inicia sesión contra el backend local; con `bloqueado@example.com`, aparece el aviso de credenciales incorrectas.

## E4 · Carrito (T18)

**Alcance:** carrito de visitante y de cliente, contador de la cabecera, aviso "Añadido al carrito", fusión al iniciar sesión o registrarse, página del carrito con estados de línea, cantidades, subtotal, envío, total y barra de envío gratis. Incluye la acción "Añadir al carrito" reutilizable que usarán E5 y E6.

**Referencias:** `06-carrito.html`; guía, "Carrito" y "Reglas de negocio visibles en la interfaz"; `errores-frontend.md`, "Carrito".

**Endpoints:** `/carts/me…`, `/guest-carts…`, `POST /carts/me/merges`.

**Criterios de aceptación:**
1. Un visitante añade un producto: se crea el carrito de visitante, se guarda la credencial y el contador muestra las unidades.
2. Al iniciar sesión con un carrito de visitante, se fusiona, se borra la credencial y, si hay `adjustedLines`, se avisa qué líneas cambiaron.
3. Las líneas muestran su estado (disponible, stock insuficiente, agotado o retirado) con los textos de la guía, y "Finalizar compra" se bloquea mientras haya líneas marcadas.
4. El selector de cantidad va de 1 a 10; `+` se desactiva en el máximo.
5. La barra de envío gratis usa `missingForFreeShipping`; el envío es `$3.990` o gratis desde `$50.000`, según la API.
6. Un carrito de visitante caducado (404) se descarta sin avisar.
7. Con `lectora@example.com`, la línea de *Tokyo Ghoul, Vol. 1* aparece con stock insuficiente.

## E5 · Catálogo (T2–T8)

**Alcance:** plantilla de listado con filtros, orden, paginación y estado vacío; los preajustes de catálogo, por tipo, búsqueda, ofertas, más vendidos, próximos lanzamientos y colección; tarjeta de producto con etiquetas, oferta, agotado y corazón de la lista de deseos.

**Referencias:** `04-catalogo.html`; guía, "Catálogo" y "Componentes" (Tarjeta de producto, Portada, Etiquetas, Filtros, Paginación, Estado vacío); `paginas-frontend.md`, "T2–T8".

**Endpoints:** `GET /products`, `GET /product-facets`, `GET /genres`, `/authors`, `/publishers`, `/series`, `GET /collections/{slug}`, `GET /users/me/wishlist-product-ids`, `PUT|DELETE /users/me/wishlist-items/{productId}`.

**Criterios de aceptación:**
1. Los filtros, el orden y la página viven en la URL: recargar o compartir el enlace muestra el mismo resultado.
2. Cada preajuste aplica sus parámetros (`onSale=true`, `sort=bestSelling`, `publishedFrom=<hoy>` con orden por fecha ascendente, etc.).
3. La tarjeta muestra la oferta (precio rebajado y anterior tachado), "Agotado" con "Avisarme" y **no** muestra estrellas.
4. El corazón refleja `wishlist-product-ids`. Sin sesión, lleva a `/login?redirect=` (supuesto: la guía no lo define); con la lista llena, muestra el aviso de `wishlist-full`.
5. "Quitar filtros" y las etiquetas de filtro aplicado funcionan; sin resultados, aparece el estado vacío con la búsqueda.
6. Se pide una sola vez `wishlist-product-ids` por página de resultados, no una vez por tarjeta.

## E6 · Ficha de producto (T9)

**Alcance:** galería, datos, recuadro de compra, "Avisarme", valoraciones (media, distribución, reseñas paginadas y orden), otros volúmenes, relacionados, vistos recientemente (en `localStorage`) y modal de contacto sobre el producto.

**Referencias:** `05-producto.html` y `contact-modal.js`; guía, "Ficha de producto" y "Modal de contacto"; `paginas-frontend.md`, "T9".

**Endpoints:** `GET /products/{id}`, `GET /products/{id}/reviews?sort=`, `GET /series/{id}/volumes`, `GET /products/{id}/related`, `POST /contact-messages`.

**Criterios de aceptación:**
1. Un producto inexistente o no publicado muestra la 404.
2. Las valoraciones muestran media, número y distribución de `rating`; las reseñas se ordenan por más recientes, mejor o peor valoradas, y "Ver más reseñas" carga 4 más.
3. Agotado o próximo lanzamiento: "Avisarme" añade a la lista de deseos en lugar de "Añadir al carrito".
4. Sin serie (`series: null`), no aparece el carrusel de otros volúmenes.
5. Vistos recientemente guarda como mucho los últimos productos visitados, sin repetir, y no falla si el almacenamiento no está disponible.
6. El modal de contacto envía `subject: PRODUCT` con `productId`, y no se cierra con texto escrito sin confirmar.

## E7 · Inicio (T1)

**Alcance:** bloque principal con colecciones, comprar por tipo con recuento, novedades con filtro, más vendidos, ofertas, géneros con recuento, mejor valorados, próximos lanzamientos, vistos recientemente y boletín.

**Referencias:** `03-inicio.html`; guía, "Inicio"; `paginas-frontend.md`, "T1".

**Criterios de aceptación:**
1. Cada sección usa la consulta de la tabla "T1 · Inicio" de `paginas-frontend.md`.
2. Una sección que falla o viene vacía se oculta sin romper el resto de la página.
3. Las colecciones se ordenan por `position`.

## E8 · Series, autor y editorial (T10–T13)

**Alcance:** índice de series con filtro por tipo y búsqueda; ficha de serie con tomos ("Solo disponibles" y orden); páginas de autor y de editorial con sus series y obras.

**Referencias:** `11-series.html`, `12-autor-editorial.html`; guía, "Series" y "Autor y editorial"; `paginas-frontend.md`, "T10–T13".

**Endpoints:** `GET /series?type=&q=&authorId=&publisherId=`, `GET /series/{id}`, `GET /series/{id}/volumes?available=&sort=`, `GET /authors/{id}`, `GET /publishers/{id}`, `GET /products?authorId=|publisherId=`.

**Criterios de aceptación:**
1. Los campos que pueden venir `null` (`type`, `publisher`, `coverUrl`, `nextVolume`) se muestran como indica la guía, sin huecos ni errores.
2. "Solo disponibles" envía `available=true` y el orden alterna `volumeNumber,asc` y `volumeNumber,desc`.
3. Autor y editorial muestran biografía, imagen, número de títulos publicados, sus series y su catálogo.

## E9 · Compra y pago (T19–T20)

**Medio de pago (decisión del usuario, 17 de noviembre de 2026):** el backend usa una pasarela simulada. El formulario de tarjeta es el del prototipo y un **tokenizador simulado** convierte la tarjeta en `paymentToken` según sus últimos 4 dígitos (tabla "Tarjetas de prueba" en `arquitectura-frontend.md`). El tokenizador es una interfaz (`CardTokenizer`): cuando el backend conecte Mercado Pago, se cambia solo su implementación.

**Alcance:** dirección (guardada o nueva), revisión, creación del pedido con `expectedTotal`, pago con cuenta atrás de 30 minutos y `Idempotency-Key`, estados de procesando, pagado, rechazado y expirado, aviso de pedido pendiente.

**Referencias:** `07-compra.html`, `08-pago.html`; guía, "Cabecera y pie de la compra", "Envío y revisión" y "Pago"; `errores-frontend.md`, "Compra y pago".

**Endpoints:** `/users/me/addresses`, `POST /orders`, `POST /orders/{orderId}/payments`, `GET /orders/{orderId}`.

**Criterios de aceptación:**
1. `/checkout` sin sesión lleva a iniciar sesión y vuelve después.
2. El pedido se crea con el `expectedTotal` que vio el cliente; `order-total-changed` y `cart-not-purchasable` devuelven al paso correspondiente con los avisos de la guía.
3. Cada intento de pago lleva una `Idempotency-Key` nueva; repetir el mismo envío reutiliza la suya.
4. Tras el 202, se consulta el pedido hasta `PAID`, un intento `DECLINED` o la expiración, y se muestra la pantalla de resultado correspondiente.
5. La cuenta atrás usa `paymentDeadline` y cambia a ámbar con menos de 5 minutos.
6. Cada tarjeta de prueba produce el resultado de su fila en "Tarjetas de prueba", con una prueba por fila.
7. Los datos de la tarjeta (número, nombre, vencimiento y código) no se envían al backend, no se guardan en ningún almacenamiento y no aparecen en los registros: solo sale el `paymentToken`.
8. Mientras se procesa, el pedido se consulta cada 2 segundos hasta `PAID`, un intento `DECLINED` nuevo o la expiración (`paymentDeadline`).
9. Con `cliente@mangateca.example` (carrito de 3 productos) se completa una compra contra el backend local con `4111 1111 1111 1111`, y se ve el rechazo con `4000 0000 0000 0002`.

## E10 · Mis pedidos (T21–T23)

**Alcance:** resumen de Mi cuenta, lista de pedidos filtrable por estado, detalle con líneas (con portada), dirección, historial, seguimiento, pagos y reembolso; pagar o cancelar si está pendiente; modal de contacto sobre el pedido; modal de solicitud de devolución y estado de las devoluciones del pedido.

**Referencias:** `10-mi-cuenta.html` (devolución: `?view=order&id=10455&return=open`); guía, "Mi cuenta"; `paginas-frontend.md`, "T21–T28".

**Endpoints:** `GET /orders?status=`, `GET /orders/{orderId}`, `PUT /orders/{orderId}/status`, `POST /orders/{orderId}/return-requests`, `POST /contact-messages`.

**Criterios de aceptación:**
1. La lista pagina (el cliente principal tiene 22 pedidos, 2 páginas) y filtra por estado.
2. Cancelar pide confirmación con el texto de la guía y, al cancelar, el pedido cambia de estado sin recargar la página.
3. El número de pedido se muestra como `#` y los 8 primeros caracteres del id en mayúsculas.
4. El modal de contacto envía `subject: ORDER` con el `orderId`.
5. "Solicitar devolución" solo aparece en pedidos entregados, hasta 10 días después de la entrega y mientras queden unidades sin una solicitud activa.
6. El modal envía `lines` con el `orderLineId` y la cantidad de cada producto marcado, el `reason` elegido y el `comment` recortado (vacío se omite); sin productos o sin motivo muestra el error de su grupo y no envía nada.
7. Con algo marcado o escrito, cerrar pide confirmación; tras enviar, la tarjeta "Devolución solicitada" aparece en el pedido con su estado.
8. `order-not-delivered`, `return-window-closed` y `return-units-unavailable` muestran los textos de `errores-frontend.md`.

## E11 · Datos, direcciones, deseos y reseñas (T24–T28)

**Alcance:** datos personales (correo de solo lectura), contraseña y preferencia de correos; direcciones (crear, editar, eliminar y predeterminada); lista de deseos con oferta; pendientes de reseñar y mis reseñas (crear, editar y borrar).

**Referencias:** `10-mi-cuenta.html`; guía, "Mi cuenta"; `errores-frontend.md`, "Acceso y cuenta" y "Reseñas, lista de deseos y boletín".

**Endpoints:** `/users/me`, `/users/me/password`, `/users/me/restock-email-preference`, `/users/me/addresses`, `/users/me/default-address`, `/users/me/wishlist-items`, `/users/me/reviewable-products`, `/users/me/reviews`.

**Criterios de aceptación:**
1. `PATCH /users/me` nunca envía `email`, y "Guardar cambios" se activa solo si algo cambió.
2. Cambiar la contraseña cierra la sesión con el aviso de la guía.
3. Las direcciones respetan el máximo de 10 (`address-limit-reached`) y los campos obligatorios de la guía.
4. La lista de deseos muestra la oferta igual que el catálogo.
5. La reseña acepta de 1 a 5 estrellas, título opcional de hasta 100 caracteres y comentario de hasta 2.000; una reseña oculta muestra su motivo y no se puede editar.

## E12 · Contacto, ayuda y boletín (T29–T32)

**Alcance:** página de contacto (con y sin sesión), páginas de ayuda estáticas, confirmación y baja del boletín.

**Referencias:** `13-contacto.html`, `14-ayuda.html`, `15-mensajes.html`; guía, "Contacto", "Ayuda" y "Boletín (baja y confirmación) y errores".

**Endpoints:** `POST /contact-messages`, `POST /newsletter-subscription-confirmations`, `POST /newsletter-unsubscriptions`.

**Criterios de aceptación:**
1. Sin sesión no hay campo de pedido; con sesión, el selector lista los pedidos del usuario y `/contact?order=<id>` lo deja elegido.
2. El campo trampa `website` está oculto para personas y para el teclado.
3. El 429 muestra "Enviaste varios mensajes seguidos. Inténtalo de nuevo en una hora." sin borrar lo escrito.
4. Confirmación y baja leen el `token` del enlace y muestran el estado de la guía. La baja responde siempre 204; solo la confirmación puede devolver `newsletter-link-invalid`.
5. La etiqueta "Texto provisional" del prototipo **no** se implementa.

## E13 · Administración: estructura y Panel (A1)

**Alcance:** rutas `/admin` protegidas por rol (`ADMIN`), navegación lateral con contadores y Panel con ventas por periodo, más vendidos, stock bajo y pedidos pendientes. Todo `/admin` se carga en diferido.

**Referencias:** `16-admin-panel.html`; guía, "Administración: estructura común" y "Panel".

**Endpoints:** `/admin/reports/sales`, `/best-sellers`, `/low-stock-products`, `/pending-orders`, `GET /admin/return-requests?status=PENDING`, `GET /admin/contact-messages?status=PENDING`.

**Criterios de aceptación:**
1. Un cliente o un visitante que entra en `/admin` no ve el panel; el paquete de administración no se descarga en la tienda.
2. Los contadores de Pedidos, Devoluciones y Mensajes salen de los endpoints indicados.
3. El gráfico de ventas cambia con el periodo elegido; un periodo inválido muestra el error de `invalid-report-period`.

## E14 · Productos (A2–A3)

**Alcance:** lista con búsqueda, filtros y orden; formulario de producto con control de versión, publicar, retirar y eliminar borradores; ofertas; galería; pestaña de stock con movimientos y ajustes.

**Referencias:** `17-admin-productos.html`, `18-admin-producto.html`; guía, "Productos" y "Producto"; `errores-frontend.md`, "Administración".

**Endpoints:** `/admin/products…` (incluidos `/status`, `/images`, `/offers`, `/stock`, `/stock-movements`).

**Criterios de aceptación:**
1. La lista ordena por cabecera con `sort=title|price|stock|status…` y muestra stock, editorial y oferta.
2. Cada guardado envía la `version` leída; `stale-version` muestra el aviso con "Recargar" sin perder lo escrito.
3. `isbn-already-in-use`, `volume-already-in-use` y `offer-overlap` aparecen bajo su campo.
4. Eliminar solo está disponible en borradores.

## E15 · Inventario (A4)

**Endpoints:** `GET /admin/stock-levels?lowStock=&status=`, `GET /admin/reports/low-stock-products`, ajustes de stock.

**Criterios de aceptación:**
1. Muestra existencias, último movimiento, filtro de stock bajo y unidades en bodega (`totalUnits`).
2. Un ajuste que dejaría el stock bajo cero o con versión vieja muestra el error de su código.

## E16 · Pedidos (A5–A6)

**Endpoints:** `GET /admin/orders?status=&customer=&from=&to=`, `GET /admin/orders/{orderId}`, `PUT …/status`, `PUT …/shipment`.

**Criterios de aceptación:**
1. La búsqueda de cliente es por correo y se aplica al dejar de escribir; las fechas usan `<input type="date">`.
2. El detalle muestra el nombre del cliente, su número de pedidos y las líneas con portada.
3. Las acciones dependen del estado (enviar con seguimiento, entregar, cancelar con reembolso, corregir el envío) y piden confirmación cuando la guía lo indica.

## E17 · Devoluciones y reseñas (A7–A8)

**Endpoints:** `/admin/return-requests…` (incluidos `/status` y `/receipt`), `GET /admin/reviews?productId=&status=&rating=`, `PUT /admin/reviews/{id}/status`.

**Criterios de aceptación:**
1. Las tarjetas de devolución muestran cliente, fecha de entrega y quién resolvió; aceptar, rechazar y registrar la recepción con reembolso siguen la guía.
2. Ocultar una reseña exige un motivo (de 1 a 500 caracteres); mostrarla no lo pide.

## E18 · Clasificaciones, series y colecciones (A9–A11)

**Endpoints:** `/admin/genres`, `/admin/authors`, `/admin/publishers` (con `q` y `/profile`), `/admin/series`, `/admin/collections…`.

**Criterios de aceptación:**
1. Búsqueda por nombre y número de productos en cada lista; eliminar se desactiva si hay productos.
2. Nombre repetido y dirección de colección repetida aparecen bajo su campo con los textos de la guía.
3. Las colecciones se publican u ocultan y se ordenan con `position`.

## E19 · Usuarios (A12–A13)

**Endpoints:** `GET /admin/users?role=&status=&q=`, `GET /admin/users/{userId}`, `PUT …/status`.

**Criterios de aceptación:**
1. Bloquear o desbloquear pide confirmación; `last-admin` y `self-administration` muestran su aviso.
2. El rol no se cambia desde el panel.

## E20 · Mensajes, boletín y auditoría (A14–A16)

**Endpoints:** `GET /admin/contact-messages?status=&subject=`, `PUT …/{id}/status`, `/admin/newsletter-subscriptions` (con `/summary` y `/export`), `GET /admin/audit-entries`.

**Criterios de aceptación:**
1. Los mensajes muestran "Ver su cuenta" o "Sin cuenta" según `userId`, y el enlace al pedido o al producto si lo tienen.
2. "Exportar activos (CSV)" descarga el archivo de `/export`.
3. La auditoría muestra `resource.label` y filtra por tipo de cambio, autor, recurso y fechas.
