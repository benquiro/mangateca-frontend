# Requisitos del frontend para el backend

Lo que la API necesita para que el frontend funcione sin recortes y sin consultas N+1 (una petición extra por cada fila de una lista). Los nombres son propuestas: si el backend decide otros, el frontend se adapta.

## Estado

Los 22 puntos están **entregados**: del 1 al 18 en los contratos 1.3.0 y 1.3.1, y del 19 al 22 en el contrato **1.3.2** (17 de noviembre de 2026). El detalle de cómo quedó cada uno está en `docs/backend-pendiente.md`. No queda nada pendiente para el backend.

## Entregados en 1.3.2

Detectados al cruzar el contrato 1.3.1 con los prototipos. Son 4 cambios en respuestas que ya existían; ningún endpoint nuevo.

| # | Prioridad | Endpoint o esquema | Qué añadir | Para qué |
|---|---|---|---|---|
| 19 | P2 | `OrderLineResponse` (en `OrderDetailResponse` y `AdminOrderDetailResponse`) | `coverUrl` del producto (puede ser `null`) | Portada en las líneas del detalle de pedido del cliente y del detalle de pedido en administración, sin una petición por línea |
| 20 | P2 | `ContactMessageResponse` y `ContactMessageSummaryResponse` | `userId`: la cuenta que envió el mensaje con sesión iniciada, o `null` si se envió sin sesión | "Ver su cuenta" (A13) o "Sin cuenta" en el mensaje de contacto |
| 21 | P3 | `WishlistItemResponse` | `offer` (`salePrice`, `previousPrice`, `endsAt`; `null` sin oferta vigente), igual que en `ProductSummaryResponse` | Que la lista de deseos muestre el mismo precio que el catálogo |
| 22 | P3 | `AdminAuditEntryResponse.resource.label` | Etiqueta también para `REVIEW`, por ejemplo con el título del producto reseñado | "Reseña de Chainsaw Man 16" en la auditoría |
