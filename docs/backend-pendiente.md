# Funcionalidades de backend pendientes

Comparado con `mangateca-backend/docs/api/openapi.json` (contrato publicado **1.3.2**, 140 operaciones) el 17 de noviembre de 2026. **El backend manda:** donde el backend ya decidió un nombre o un comportamiento, el frontend se adaptó (`docs/paginas-frontend.md`, `docs/design/guia-de-diseno.md` y los prototipos). Este documento solo recoge lo que **falta** en la API para que el diseño funcione sin consultas extra ni recortes.

## Ya resuelto en la API (el frontend se adaptó)

### Antes de 1.3.0

| Funcionalidad | Cómo quedó en la API |
|---|---|
| Orden y filtros del catálogo | `sort=bestSelling` y `sort=rating`; filtros `publishedFrom`/`publishedTo` (fecha de publicación), `available` (no `inStock`) y `onSale` |
| Disponibilidad, oferta y valoración en el listado | `available`, `offer` y `rating` (`average`, `count`) en `ProductSummaryResponse` |
| Recuentos | `GET /product-facets` (no `productCount` en cada listado) |
| Sugerencias, relacionados, autor y editorial | `GET /search-suggestions`, `GET /products/{id}/related`, `GET /authors/{id}`, `GET /publishers/{id}` (con `biography`, `imageUrl` y `publishedTitleCount`) |
| Ofertas | Recurso aparte: `/admin/products/{id}/offers` con `salePrice`, `previousPrice`, `startsAt` y `endsAt` (obligatoria y exclusiva); sin solapes (409) |
| Colecciones | `GET /collections`, `GET /collections/{slug}` y CRUD en `/admin/collections`, con `position` (orden en el inicio) y `status` `DRAFT`/`PUBLISHED` (mostrar u ocultar) |
| Carrito sin sesión | `/guest-carts` y fusión con `POST /carts/me/merges` |
| Galería | `images` en `ProductDetailResponse` y `PUT /admin/products/{id}/images` |
| Boletín | Doble confirmación: `POST /newsletter-subscriptions` (202), `/newsletter-subscription-confirmations` y `/newsletter-unsubscriptions` (siempre 204, sin correo enmascarado ni re-suscripción con el mismo enlace) |
| Devoluciones | `POST /orders/{orderId}/return-requests`; motivos `DAMAGED`, `WRONG_ITEM`, `NOT_AS_DESCRIBED` y `CHANGED_MIND`; estados `PENDING`, `ACCEPTED`, `REJECTED`, `REFUNDED` y `REFUND_FAILED`; recepción con reembolso en `PUT /admin/return-requests/{id}/receipt` |
| Contacto | `POST /contact-messages` y su bandeja en `/admin/contact-messages` |

### En 1.3.0 y 1.3.1 (los 18 puntos de `docs/requisitos-backend.md`)

| # | Funcionalidad | Cómo quedó en la API |
|---|---|---|
| 1 | Datos de la serie | `SeriesResponse`: `type`, `genres`, `authors`, `publisher`, `volumeCount`, `coverUrl` y `nextVolume` (`volumeNumber`, `publicationDate`). `type`, `publisher`, `coverUrl` y `nextVolume` pueden venir `null` |
| 2 | Filtros de series | `GET /series?type=&genreId=&authorId=&publisherId=&q=` |
| 3 | Tomos de la serie | `GET /series/{id}/volumes?available=true&sort=volumeNumber,asc\|desc` (por defecto ascendente) |
| 4 | Título de la reseña | `title` opcional en las tres respuestas y las dos peticiones de reseña |
| 5 | Motivo, pedido y producto en contacto | `subject` enum de seis valores; `orderId` (UUID, **solo con sesión** y de un pedido del usuario; sin sesión se ignora) y `productId` (debe existir; si no, 400). Filtro `subject` en `GET /admin/contact-messages` |
| 6 | Antispam | Campo trampa `website` (si viene relleno, el envío se descarta en silencio) y **5 envíos por hora por IP** (429) |
| 7 | Lista de productos (admin) | `stockQuantity`, `publisher` y `offer` en `AdminProductSummaryResponse`; `sort=stock` y `sort=status` |
| 8 | Producto (admin) | `images` y `offer` en `AdminProductDetailResponse` |
| 9 | Inventario | `lastMovementAt` en `StockLevelItemResponse` y en el informe de stock bajo; `totalUnits`, `lowStockCount` y `outOfStockCount` en `LowStockReportResponse` |
| 10 | Lista de pedidos (admin) | `customerName` y `cancellationReason` en `AdminOrderSummaryResponse` |
| 11 | Pedido (admin) | `customerName` y `customerOrderCount` en `AdminOrderDetailResponse` |
| 12 | Devoluciones | `customer` (`id`, `name`, `email`; `null` en la vista del cliente), `deliveredAt` y `decidedBy` (correo del administrador) en `ReturnRequestResponse`; `RETURN_STATUS` en la auditoría |
| 13 | Auditoría | `resource.label`: título del producto, nombre de la cuenta o número de pedido (`#` y los 8 primeros caracteres del id en mayúsculas); en reseñas, ver punto 22 |
| 14 | Clasificaciones y series (admin) | `q` y `productCount` en `/admin/genres`, `/admin/authors`, `/admin/publishers` y `/admin/series`; `AdminSeriesResponse` con los datos del punto 1 |
| 15 | Estado de la suscripción | `status` (`PENDING`, `ACTIVE`, `UNSUBSCRIBED`), `createdAt`, `confirmedAt` y `unsubscribedAt` |
| 16 | Filtros del boletín | `status` y `q` en `GET /admin/newsletter-subscriptions` |
| 17 | Resumen del boletín | `GET /admin/newsletter-subscriptions/summary` → `activeCount`, `signupsLast30Days`, `unsubscribesLast30Days` |
| 18 | Exportación | `GET /admin/newsletter-subscriptions/export` (`text/csv`) |

### En 1.3.2 (puntos 19 a 22 de `docs/requisitos-backend.md`)

| # | Funcionalidad | Cómo queda en la API |
|---|---|---|
| 19 | Portada en las líneas de pedido | `coverUrl` en `OrderLineResponse` (detalle de pedido en Mi cuenta y en administración); es la portada actual del producto y llega `null` si el producto ya no existe |
| 20 | Cuenta del remitente en contacto | `userId` (`null` sin sesión) en `ContactMessageResponse` y `ContactMessageSummaryResponse` |
| 21 | Oferta en la lista de deseos | `offer` en `WishlistItemResponse` (`null` sin oferta vigente o si el producto no está publicado) |
| 22 | Etiqueta de las reseñas en la auditoría | `resource.label` también para `REVIEW` ("Reseña de" + título del producto) |

## Pendiente

Nada.

## Descartado

| Funcionalidad | Decisión |
|---|---|
| Cupones de descuento | No habrá cupones |
| Preventa | No habrá preventa: los próximos lanzamientos se muestran con "Avisarme", sin "Reservar" |
| Número de pedido correlativo | El backend no lo tiene; el frontend usa el mismo formato que la auditoría: `#` y los 8 primeros caracteres del id en mayúsculas (`#3F2A9C1B`) |
| Cambiar el correo de la cuenta | `PATCH /users/me` responde 400 si llega `email`: el correo se muestra como texto |

## Se resuelve en el frontend, sin backend

| Funcionalidad | Cómo |
|---|---|
| Vistos recientemente | Almacenamiento local del navegador |
| Páginas informativas | Contenido estático |
| Novedades | `sort=createdAt,desc` (fecha de primera publicación) |
| Contadores de Devoluciones y Mensajes | `page.totalElements` de `GET /admin/return-requests?status=PENDING` y `GET /admin/contact-messages?status=PENDING` |
