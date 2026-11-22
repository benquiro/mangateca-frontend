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
| B3 | F11, F12 | Admin covers, hiddenByEmail, return email texts | inline | done | b6d30a6 |
| B4 | F13, F14 | Classification columns, collection reorder/counts/covers | inline | done | b4d79c5 |
| B5 | F15–F17 | Users summary and counts, message excerpt/reopen, audit filter | inline | done | 7d865b3 |
| B6 | F18 | Docs | inline | done (`docs/` is git-ignored: edited locally, no commit) | — |

## Log

- **L1** (2026-11-21, user): "backend listo, ahora verifica el frontend y ajusta lo pendiente en lo que se esperaba del backend"
- **L2** (2026-11-21): Baseline with regenerated clients: `tsc -b` clean, 1163 tests green. Uncommitted B0 work committed on a new branch (user had not answered "¿Lo commiteo en su repo?"; the new request implies working on the frontend).
- **L3** (2026-11-21): B1 and B2 done and committed (da9d01b, e717546 plus a lint fix). Decisions: card badge priority sold-out > upcoming > sale > last-units > new, "Novedad" = first published within 30 days (`cardBadge`, `NEW_FOR_DAYS`); the purchase box no longer calls `GET /stock-availabilities` (it reads `available`, `lowStock`, `stockQuantity` from the detail; `unitsLeft` caps the quantity); multi-value filters live in the URL as repeated params and are sent as lists (the generated client joins them with commas, which the API accepts); "Buscar autor" asks `GET /authors?q=` and `namedAuthors` keeps the names of the chosen ones; the announced volume card is hidden by "Solo disponibles" and sits last (ascending) or first (descending); `OrderRow` shows "Págalo antes de las HH:MM" for any `PENDING_PAYMENT` order without reading the clock (the server cancels late ones). `tsc -b`, `eslint src` and 1184 tests green.
- **L4** (2026-11-21, user): "terminemos lo que estas haciendo y dejemos para despues lo demás. pero deja documentado lo que ya resolviste y lo que queda pendiente". B3–B6 postponed; nothing of them was started.

- **L5** (2026-11-21, user): "puedes proseguir con el plan que quedo pendiente". B3–B6 done. Decisions: `ProductCover thumb` in the low-stock and best-seller cards, inventory, return lines and review rows (reviews hide it on narrow screens); hidden reviews read "Oculta el … por {correo}"; return dialogs now say the customer is notified by email. Collections move with one `PUT …/position`: going up takes the neighbour's position, going down the neighbour's + 1 (positions are unique and the API makes room); the row reads `productCount` and `coverUrls` from the list (no per-row detail call) and the dialog shows each product's cover; new error text for `collection-without-products` (documented in `docs/errores-frontend.md`, 49 codes). Classification rows show avatar (image or initials) and `biography`/`description` under the name; the edit dialog still reads the public profile on purpose (fresher than the list). Users header uses `GET /admin/users/summary`; user detail shows `orderCount`/`reviewCount` and "Ver sus reseñas" (`/admin/reviews?userId=`, cleared by "Limpiar filtros"). Messages show `messageExcerpt` and a handled one can be reopened ("Marcar como sin atender"). Audit accepts `resourceType` alone (a lone `resourceId` is dropped). `tsc -b`, `eslint src` and 1190 tests green. Risk: none.

## Verification against the real backend (2026-11-21)

Local backend 1.4.0 (seed data; the dev database had to be recreated with `make down` because V15 failed on stale test data). API checks: collections list carries `productCount` and `coverUrls`; `PUT …/position` with neighbour+1 (down) and neighbour (up) gives the right order, leaving gaps in positions (harmless); publishing an empty collection answers 409 `urn:mangateca:problem:collection-without-products`; `GET /admin/users/summary`, `orderCount`/`reviewCount` and `GET /admin/reviews?userId=` answer as the UI expects. Browser: product page shows "Quedan 4 unidades" and "Volumen 2 de 2"; the catalog shows Novedad, Próximamente, Agotado and Últimas unidades; the admin collections screen moves a row with one `PUT …/position` per click and the order is right. `ProductCard` label tests added (`50e03fb`).

## Still open

Nothing from the plan. Not exercised in the browser: covers in admin lists, classification avatars, message reopen, audit by type alone (covered by tests and, for the API shape, by the checks above).
