# Feature: backend-1-4-0 (adopt contract 1.4.0 in the frontend)
Objective: use everything the backend delivered in 1.4.0 (`docs/backend-pendiente.md`, section "En 1.4.0") where the frontend had a workaround or a cut. The backend rules: no new product behavior beyond what each row says.
Branch: `feat/backend-1.4.0` from `main` | Delivery: `ask-on-risk`, work-unit commits ~400 lines | Forecast: ~1500 lines | Runner: `npm run test` (Vitest + Testing Library + MSW), `npx tsc -b`, `npm run lint`

## Specs

Quoted from `docs/backend-pendiente.md` ("En 1.4.0"); each is a frontend adoption, not a new requirement.

### Catalog and product page (B1)
- **F1** — "`ProductSummaryResponse`: `lowStock` (siempre), `stockQuantity` (solo con stock bajo, nulo en otro caso), `publicationDate` y `addedAt`". Cards show "Novedad", "Últimas unidades" and "Sale el …" (`ProductBadge` kinds already exist).
- **F2** — "`available`, `lowStock` y `stockQuantity` en `ProductDetailResponse`". The purchase box stops calling `GET /stock-availabilities`; shows "Quedan N unidades" when low; the quantity stops at the stock when it is known.
- **F3** — "`ProductDetailResponse.authors[].role` (`STORY`, `ART`, `STORY_AND_ART`; nulo si no está definido)". Product page shows the role next to each author.
- **F4** — "`ProductDetailResponse.series` pasa a `{ id, name, volumeCount }`". "Volumen N de M" uses `series.volumeCount`.
- **F5** — "`GET /products/{id}/reviews?rating=1..5`". Rating-distribution rows become buttons that filter the reviews.
- **F6** — "`authorRoles` (id de autor → rol) en `POST`/`PUT /admin/products` y lo devuelve el detalle administrativo". Admin product form edits the role of each author.

### Cart, orders, series (B2)
- **F7** — "`authors` y `publisher` en `CartItemResponse`". Cart lines show them.
- **F8** — "`paymentDeadline` en `OrderSummaryResponse`". Pending order row shows "Págalo antes de las HH:MM".
- **F9** — "`productId` en `NextVolumeResponse`". The series grid draws the "Próximamente" card linking to that product.
- **F10** — "`GET /authors?q=` y `GET /publishers?q=`" and the multi-value filters of `GET /products` and `GET /product-facets` (listing groups become true multi-select).

### Admin: covers, reviews, returns (B3)
- **F11** — "`coverUrl` en `LowStockProductItem`, `BestSellerItem`, `StockLevelItemResponse`, `ReturnRequestLineResponse` y `AdminReviewResponse`".
- **F12** — "`hiddenByEmail` en `AdminReviewResponse`" ("por {correo}" on a hidden review) and "`RETURN_ACCEPTED`, `RETURN_REJECTED` y `RETURN_REFUNDED`" emails (dialogs may now say the customer is notified).

### Admin: classifications and collections (B4)
- **F13** — "`biography` (autores), `description` (editoriales) e `imageUrl` en `AdminClassificationResponse`": list shows avatar and text.
- **F14** — "`PUT /admin/collections/{id}/position`" replaces the one-PUT-per-collection reorder; "`productCount` y `coverUrls` (hasta 2) en `AdminCollectionResponse`; `coverUrl` en `AdminCollectionProductResponse`"; 409 `collection-without-products` on publishing an empty one.

### Admin: users, messages, audit (B5)
- **F15** — "`GET /admin/users/summary` → `{ totalAccounts, adminCount }`" replaces the two size=1 calls; "`orderCount` y `reviewCount` en `AdminUserDetailResponse`" and "`GET /admin/reviews?userId=`".
- **F16** — "`messageExcerpt`" in the message row; "`PUT /admin/contact-messages/{id}/status` acepta `PENDING`": "Marcar como sin atender".
- **F17** — "`resourceType` sin `resourceId`" in the audit filter.

### Closure (B6)
- **F18** — Update the docs that still say the API lacks these (`docs/*.md`), and `backend-pendiente.md` reference version.

## Tasks

| ID | Specs | Work | Route | Status | Commit |
|---|---|---|---|---|---|
| B0 | — | Regenerate clients, adapt list filters | inline | done | f62fbf2 |
| B1 | F1–F6 | Catalog badges, product page stock/role/series/reviews, admin authorRoles | inline | done | da9d01b |
| B2 | F7–F10 | Cart authors, order deadline, next-volume card, `q` and multi filters | inline | done | e717546 |
| B3 | F11, F12 | Admin covers, hiddenByEmail, return email texts | inline | pending | |
| B4 | F13, F14 | Classification columns, collection reorder/counts/covers | inline | pending | |
| B5 | F15–F17 | Users summary and counts, message excerpt/reopen, audit filter | inline | pending | |
| B6 | F18 | Docs | inline | pending | |

## Log

- **L1** (2026-11-21, user): "backend listo, ahora verifica el frontend y ajusta lo pendiente en lo que se esperaba del backend"
- **L2** (2026-11-21): Baseline with regenerated clients: `tsc -b` clean, 1163 tests green. Uncommitted B0 work committed on a new branch (user had not answered "¿Lo commiteo en su repo?"; the new request implies working on the frontend).
