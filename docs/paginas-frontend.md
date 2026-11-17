# Mapa de páginas del frontend de Mangateca

El frontend tiene **dos áreas**: la **tienda** (visitantes y clientes, **31 páginas**) y el **panel de administración** (rol `ADMIN`, **16 páginas**). El mapa sigue el contrato de la API **1.3.2**.

> **Convenciones**
> - **🆕** marca lo que el frontend pidió al backend después de la API 1.1.0. Todo está en el contrato 1.3.2.
> - Todas las rutas de la API cuelgan de `/api/v1`.
> - Fuente: contrato completo `mangateca-backend/docs/api/openapi.json` (1.3.2, 140 operaciones). Versiones publicadas en `mangateca-backend/docs/api/published/` (tienda) y `admin/` (administración); cambios incompatibles en `acknowledgements/`.

## Contexto de negocio

| Hecho | Consecuencia en el frontend |
|---|---|
| Tienda en **Chile**: regiones y comunas; Chilexpress, Starken, Correos de Chile y Blue Express | Direcciones y seguimiento chilenos |
| **CLP sin decimales**, sin impuestos | Precios como `$8.990` |
| Envío con **tarifa plana** (CLP 3.990) y **gratis desde CLP 50.000** | Barra "te faltan $X para el envío gratis" |
| Tres tipos de producto: `MANGA`, `COMIC`, `LIBRO` | Navegación por tipo |
| Al crear el pedido se reserva el stock y hay **30 minutos para pagar** | Cuenta atrás en el pago |
| Pago **asíncrono** con pasarela al estilo Mercado Pago | Pantalla de "procesando pago" |
| Solo se reseña lo **entregado** | "Pendientes de reseñar" |
| Lista de deseos con **avisos de reposición** | Campana con contador |
| 🆕 Ofertas con precio anterior y vigencia | Precio rebajado y anterior tachado, etiqueta "Oferta" |
| 🆕 Carrito **sin sesión**, que se fusiona al iniciar sesión | "Añadir" funciona para visitantes; la sesión se pide al pagar |
| **No hay** cupones ni preventa | Los próximos lanzamientos usan **"Avisarme"** |

---

## Tienda

### Mapa del sitio

| # | Página | Ruta | Acceso |
|---|---|---|---|
| T1 | Inicio | `/` | Público |
| T2 | Catálogo | `/catalog` | Público |
| T3 | Catálogo por tipo | `/manga`, `/comics`, `/books` | Público |
| T4 | Búsqueda | `/search?q=` | Público |
| T5 | 🆕 Ofertas | `/deals` | Público |
| T6 | 🆕 Más vendidos | `/best-sellers` | Público |
| T7 | 🆕 Próximos lanzamientos | `/upcoming` | Público |
| T8 | 🆕 Colección | `/collections/:slug` | Público |
| T9 | Ficha de producto | `/products/:id` | Público |
| T10 | Series | `/series` | Público |
| T11 | Ficha de serie | `/series/:id` | Público |
| T12 | 🆕 Autor | `/authors/:id` | Público |
| T13 | 🆕 Editorial | `/publishers/:id` | Público |
| T14 | Iniciar sesión | `/login` | Visitantes |
| T15 | Crear cuenta | `/register` | Visitantes |
| T16 | Recuperar contraseña | `/forgot-password` | Visitantes |
| T17 | Nueva contraseña | `/reset-password?token=` | Enlace del correo |
| T18 | Carrito | `/cart` | Público 🆕 |
| T19 | Finalizar compra | `/checkout` | Cliente |
| T20 | Pago del pedido | `/checkout/:orderId/payment` | Cliente |
| T21 | Mi cuenta | `/account` | Cliente |
| T22 | Mis pedidos | `/account/orders` | Cliente |
| T23 | Detalle de pedido | `/account/orders/:id` | Cliente |
| T24 | Datos personales y contraseña | `/account/profile` | Cliente |
| T25 | Direcciones | `/account/addresses` | Cliente |
| T26 | Lista de deseos | `/account/wishlist` | Cliente |
| T27 | ~~Avisos de reposición~~ Descartada: los avisos llegan por correo; la preferencia está en Datos personales (decisión del usuario) | `/account/restock-alerts` | — |
| T28 | Mis reseñas | `/account/reviews` | Cliente |
| T29 | 🆕 Contacto | `/contact` | Público |
| T30 | Ayuda (envíos, devoluciones, preguntas frecuentes, términos y privacidad) | `/help/:topic` | Público, contenido estático |
| T31 | 🆕 Baja del boletín | `/newsletter/unsubscribe?token=` | Enlace del correo |
| T32 | 🆕 Confirmación del boletín | `/newsletter/confirm?token=` | Enlace del correo (doble confirmación) |

Además: página de error 404 y error genérico (`15-mensajes.html`). La sesión caducada no es una página: lleva a `/login?redirect=` con un aviso.

### Elementos globales

| Elemento | Comportamiento | API |
|---|---|---|
| Cabecera | Logo · buscador con sugerencias 🆕 · Manga · Cómics · Libros · Explorar ▾ (Descubrir: Novedades, Más vendidos 🆕, Mejor valorados 🆕, Próximos lanzamientos 🆕 y Series; Géneros) · Ofertas 🆕 · deseos · cuenta · carrito | `GET /genres` |
| Sugerencias de búsqueda 🆕 | Títulos, autores y series mientras se escribe | `GET /search-suggestions?q=` |
| Sesión | Identifica al usuario y renueva el token de 15 minutos en silencio | `GET /auth/me`, `POST /auth/refresh` |
| Contador del carrito | Unidades totales (también para visitantes 🆕) | `GET /carts/me` → `totalQuantity` |
| Campana de avisos | Avisos de reposición sin leer | `GET /users/me/restock-alerts/unread-count` |
| Corazón en tarjetas | Productos visibles que están en la lista de deseos | `GET /users/me/wishlist-product-ids` |
| Disponibilidad | Etiqueta "Agotado" desde el propio listado 🆕 | `ProductSummaryResponse.available` |
| Boletín 🆕 | Formulario en el inicio y en el pie | `POST /newsletter-subscriptions` |
| Menú de cuenta | Visitante: iniciar sesión o crear cuenta. Cliente: cuenta, pedidos, lista, avisos y cerrar sesión. Admin: enlace al panel | `ProfileResponse.role`, `POST /auth/logout` |
| Vistos recientemente | Carrusel en la ficha y en el inicio | Almacenamiento local del navegador |

### T1 · Inicio

| Sección | API |
|---|---|
| Bloque principal con destacados y colecciones 🆕 | `GET /collections` |
| Comprar por tipo, con recuento 🆕 | `GET /product-facets` (`total` por tipo) |
| Novedades (filtro por tipo) | `GET /products?sort=createdAt,desc&type=` |
| Más vendidos 🆕 | `GET /products?sort=bestSelling&size=10` |
| Ofertas 🆕 | `GET /products?onSale=true` |
| Promociones: coleccionismo 🆕 y avisos de reposición | `GET /collections/{slug}` |
| Géneros con recuento 🆕 | `GET /product-facets` → `genres[].count` |
| Mejor valorados 🆕 | `GET /products?sort=rating` |
| Próximos lanzamientos 🆕 ("Avisarme") | `GET /products?publishedFrom=<hoy>&sort=publicationDate` |
| Boletín 🆕 | `POST /newsletter-subscriptions` (202; luego confirmación por correo, T32) |

### T2–T8 · Listados

Todos usan **la misma plantilla de catálogo** con valores predefinidos:

| Página | Preajuste |
|---|---|
| Catálogo | Sin filtros |
| Por tipo | `type=MANGA\|COMIC\|LIBRO` |
| Búsqueda | `q=` y orden por relevancia |
| 🆕 Ofertas | `onSale=true` |
| 🆕 Más vendidos | `sort=bestSelling` |
| 🆕 Próximos lanzamientos | `publishedFrom=<hoy>`, orden por fecha de publicación ascendente, botón "Avisarme" |
| 🆕 Colección | Cabecera con imagen y texto de la colección y sus productos (`GET /collections/{slug}`) |

| Bloque de la plantilla | Detalle | API |
|---|---|---|
| Filtros | Tipo, género, autor, editorial, serie, precio, **solo disponibles** 🆕, **en oferta** 🆕 y **fecha de publicación** 🆕, sin recuentos | `GET /genres`, `/authors`, `/publishers`, `/series`, `available`, `onSale`, `publishedFrom`/`publishedTo` |
| Orden | Relevancia, novedades, **más vendidos** 🆕, **mejor valorados** 🆕, título, precio y fecha de publicación | `sort=` |
| Resultados | Cuadrícula paginada | `GET /products` |
| Estado vacío | "No hay resultados para 'x'" y "Quitar filtros" | — |

### T9 · Ficha de producto

| Bloque | Detalle | API |
|---|---|---|
| Galería 🆕 | Portada y fotos adicionales (contraportada, interior) | `images[]` |
| Datos | Título, autores (enlazan a T12), tipo, serie y volumen, editorial (enlaza a T13), géneros, ISBN, idioma, páginas, fecha y sinopsis | `GET /products/{id}` |
| Compra | Precio (con precio anterior si está en oferta 🆕), disponibilidad, cantidad y "Añadir al carrito" | `POST /carts/me/items`; sin sesión, `POST /guest-carts` y `/guest-carts/current/items` (se fusiona al entrar con `POST /carts/me/merges`) |
| Agotado o próximo lanzamiento | "Avisarme" (lista de deseos y aviso) | `PUT /users/me/wishlist-items/{productId}` |
| Valoraciones | Media, distribución, reseñas paginadas con título 🆕 y "Compra verificada"; orden más recientes, mejor o peor valoradas | `rating` de `GET /products/{id}`, `GET /products/{id}/reviews?sort=createdAt,desc\|rating,desc\|rating,asc` |
| Otros volúmenes de la serie | Carrusel | `GET /series/{id}/volumes` (la serie puede ser `null`) |
| Relacionados 🆕 | "También te puede gustar" | `GET /products/{id}/related` |
| Vistos recientemente | Carrusel | Almacenamiento local |

### T10–T13 · Series, autores y editoriales

| Página | Contenido | API |
|---|---|---|
| Series | Índice alfabético con filtro por tipo y búsqueda 🆕; cada serie con portada, tipo y número de tomos 🆕 (`type` y `coverUrl` pueden venir `null`) | `GET /series?type=&genreId=&q=` |
| Ficha de serie | Tipo, género, autor, editorial 🆕, descripción, número de tomos y próximo lanzamiento 🆕; tomos por número con "Solo disponibles" y orden ascendente o descendente 🆕 | `GET /series/{id}` (`nextVolume`), `/volumes?available=true&sort=volumeNumber,asc\|desc` |
| 🆕 Autor | Nombre, biografía, imagen, sus series 🆕 y sus obras (plantilla de catálogo con `authorId`, sin columna de filtros) | `GET /authors/{id}` (`biography`, `imageUrl`, `publishedTitleCount`), `GET /series?authorId=` |
| 🆕 Editorial | Nombre, descripción, logo, sus series 🆕 y catálogo (`publisherId`) | `GET /publishers/{id}`, `GET /series?publisherId=` |

### T14–T17 · Acceso

| Página | Comportamiento | API |
|---|---|---|
| Iniciar sesión | Vuelve a la página de origen y **fusiona el carrito de visitante** 🆕 | `POST /auth/login` |
| Crear cuenta | Nombre visible, correo y contraseña; inicia sesión justo después | `POST /auth/register` + `/login` |
| Recuperar contraseña | Mensaje neutro tras enviar | `POST /auth/password-recovery-requests` |
| Nueva contraseña | Con el token del enlace | `POST /auth/password-resets` |

### T18–T20 · Carrito, compra y pago

```
Carrito (visitante o cliente) → Iniciar sesión si hace falta → Dirección → Revisión → Pedido → Pago → Procesando → Pagado / Rechazado / Expirado
```

| Paso | Detalle | API |
|---|---|---|
| Carrito | Líneas con estado (disponible, stock insuficiente, agotado o retirado), cantidades, subtotal, envío, total y barra de envío gratis | `/carts/me`, `CartItemResponse.status`, `missingForFreeShipping` |
| Dirección | Guardada o nueva (región, comuna, calle, complemento, código postal, destinatario y teléfono) | `/users/me/addresses` |
| Pedido | Con el total esperado; si el precio o el stock cambiaron, se avisa | `POST /orders` (`expectedTotal`) |
| Pago | Formulario de tarjeta → `paymentToken`, con cuenta atrás de 30 minutos | `POST /orders/{id}/payments` |
| Procesando | Consulta el pedido hasta pagado o rechazado | `GET /orders/{id}` |
| Resultado | Pagado: confirmación. Rechazado: reintentar. Expirado: pedido cancelado | `status`, `paymentAttempts`, `cancellationReason` |

### T21–T28 · Mi cuenta

| Página | Contenido | API |
|---|---|---|
| Mi cuenta | Último pedido, avisos sin leer y productos pendientes de reseñar | Combinación de las siguientes |
| Mis pedidos | Lista filtrable por estado | `GET /orders?status=` |
| Detalle de pedido | Líneas con portada 🆕, dirección, historial, seguimiento (transportista, número y enlace), pagos y reembolso. Acciones: pagar o cancelar si está pendiente; **solicitar devolución** 🆕 en un modal si está entregado (hasta 10 días después de la entrega), y estado de sus devoluciones | `GET /orders/{id}`, `POST /orders/{id}/return-requests` |
| Datos personales y contraseña | Nombre y teléfono editables; el correo es solo lectura (`PATCH /users/me` da 400 si llega `email`); cambiar contraseña | `/users/me`, `/users/me/password` |
| Direcciones | Crear, editar, eliminar y marcar como predeterminada | `/users/me/addresses`, `/default-address` |
| Lista de deseos | Precio (con el anterior tachado si está en oferta 🆕), disponibilidad, añadir al carrito y quitar (máximo 100) | `/users/me/wishlist-items` (`offer`) |
| Avisos de reposición | Leer, marcar como leídos y preferencia de correo | `/users/me/restock-alerts…`, `/restock-email-preference` |
| Mis reseñas | Pendientes de reseñar (1–5 estrellas, título 🆕 y comentario) y mis reseñas (editar, borrar y motivo si están ocultas) | `/users/me/reviewable-products`, `/users/me/reviews` |

### T29–T31 · Contacto, ayuda y boletín

| Página | Contenido | API |
|---|---|---|
| 🆕 Contacto | Nombre, correo, asunto (seis temas), pedido (opcional, solo con sesión: lista de sus pedidos) y mensaje; campo trampa oculto; máximo 5 envíos por hora | `POST /contact-messages` (`subject`, `orderId`, `productId`, `website`) |
| Ayuda | Envíos (tarifa y umbral), devoluciones, preguntas frecuentes, términos y privacidad | Contenido estático |
| 🆕 Baja y confirmación del boletín | Confirmación de baja o de alta | `POST /newsletter-unsubscriptions`, `POST /newsletter-subscription-confirmations` (token del enlace) |

---

## Panel de administración

Bajo `/admin` y solo para `ADMIN`. Navegación lateral y tablas densas.

| # | Página | Ruta | Contenido | API |
|---|---|---|---|---|
| A1 | Panel | `/admin` | Ventas por periodo, más vendidos, stock bajo y pedidos pendientes | `/admin/reports/*` |
| A2 | Productos | `/admin/products` | Búsqueda, filtros (incluido el estado y **en oferta** 🆕), stock, editorial y oferta en la fila, orden por stock o estado 🆕 | `GET /admin/products?sort=stock\|status` |
| A3 | Producto | `/admin/products/new`, `/:id` | Formulario con control de versión, publicar, retirar y eliminar borradores. **Oferta** 🆕 (precio de oferta, precio anterior y vigencia; `/admin/products/{id}/offers`). **Galería** 🆕. Pestaña de stock con movimientos y ajustes | `/admin/products/{id}…` |
| A4 | Inventario | `/admin/inventory` | Existencias, último movimiento 🆕, filtro de stock bajo y unidades en bodega 🆕 | `GET /admin/stock-levels`, `GET /admin/reports/low-stock-products` (`totalUnits`) |
| A5 | Pedidos | `/admin/orders` | Filtros por estado, correo del cliente y fechas; nombre del cliente y motivo de cancelación en la fila 🆕 | `GET /admin/orders?customer=` (busca solo en el correo) |
| A6 | Detalle de pedido | `/admin/orders/:id` | Avanzar (enviado con seguimiento, entregado), cancelar con reembolso y corregir el envío; nombre del cliente y número de pedidos 🆕 | `PUT /admin/orders/{id}/status`, `/shipment`; portada de cada línea en `OrderLineResponse.coverUrl` |
| A7 | 🆕 Devoluciones | `/admin/returns` | Solicitudes de devolución: aceptar o rechazar, y registrar la recepción con reembolso | `GET /admin/return-requests` (`customer`, `deliveredAt`, `decidedBy`), `PUT …/{id}/status`, `PUT …/{id}/receipt` |
| A8 | Reseñas | `/admin/reviews` | Moderación: ocultar o mostrar | `/admin/reviews` |
| A9 | Clasificaciones | `/admin/classifications` | Géneros, autores y editoriales. Autor y editorial con **biografía e imagen** 🆕 | `/admin/genres`, `/authors`, `/publishers` (`q`, `productCount`), `…/{id}/profile` |
| A10 | Series | `/admin/series` | Búsqueda; tipo, portada y tomos de cada serie 🆕; crear y editar nombre y descripción | `/admin/series` (`q`, `AdminSeriesResponse`) |
| A11 | 🆕 Colecciones | `/admin/collections` | Título, imagen, texto, productos y orden en el inicio | `/admin/collections`, `…/{id}/products`, `…/{id}/status` |
| A12 | Usuarios | `/admin/users` | Búsqueda y filtros por rol y estado | `GET /admin/users` |
| A13 | Detalle de usuario | `/admin/users/:id` | Bloquear o desbloquear (el rol no se cambia desde el panel) | `/admin/users/{id}/status` |
| A14 | 🆕 Mensajes de contacto | `/admin/messages` | Bandeja de mensajes, "Ver su cuenta" o "Sin cuenta" 🆕 y marcarlos como atendidos | `GET /admin/contact-messages?status=&subject=`, `PUT …/{id}/status`; cuenta del remitente en `userId` |
| A15 | 🆕 Boletín | `/admin/newsletter` | Suscriptores y bajas | `GET /admin/newsletter-subscriptions?status=&q=`, `…/summary`, `…/export` (CSV) |
| A16 | Auditoría | `/admin/audit-log` | Registro de cambios con filtros y nombre legible del recurso 🆕 | `GET /admin/audit-entries` (`resource.label`, también en reseñas) |

## Decisiones

| Tema | Decisión |
|---|---|
| Valoraciones (estrellas) | **Solo en la ficha de producto** (T9). Las tarjetas del catálogo y del inicio no las muestran |
| Política de devoluciones | **Sin definir.** La página de ayuda de devoluciones (T30) y la solicitud de devolución (T23, A7) se diseñan con texto provisional y se revisan cuando exista la política |
| Número de pedido | La API no tiene número correlativo: se muestra `#` y los 8 primeros caracteres del id en mayúsculas (`#3F2A9C1B`), igual que la auditoría |
| Rutas | **En inglés y en kebab-case** (`/best-sellers`, `/account/orders/:id`). Los textos visibles siguen en español |
| Panel de administración | **Dentro del mismo frontend**, bajo `/admin`. Solo accesible con rol `ADMIN`; el menú de cuenta muestra el enlace al panel |
