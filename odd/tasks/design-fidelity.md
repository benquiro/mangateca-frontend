# Design fidelity fixes (E2–E7)

Objective: apply the corrections of `docs/plan-correccion-diseno.md` so the implemented store screens match their prototypes. Branch `fix/design-fidelity`; delivery: one commit per unit, local merge to main, no push. Test runner: Vitest (`npx vitest run`), plus `npm run lint` and `npm run build`.

## Specs

- S1 — Apply every finding of `docs/plan-correccion-diseno.md` ("Hallazgos") assigned to a unit; IDs are the acceptance list. H1 (stale dev server) is environmental; H13 resolves to "no texture" by D3; P12 and C11 are optional.
- S2 — D1 (user): "d1: igual al prototip" → `Alert` and `InlineNotice` use the prototype tones and the alert triangle, as tokens.
- S3 — D2 (user): "d2: definelo tu, la pagina es first-web" → product page below `lg`: purchase box right after title/author/rating, before synopsis, not sticky; cart line below `sm`: quantity selector and line total under the title in the same column. Written in the guide ("Ficha y carrito en móvil").
- S4 — D3 (user): "d3: no, solo es una forma de visualizar, debe ser la portada del libro solamente." → covers show only the book image; no halftone or spine highlight.
- S5 — Every effect follows `docs/fidelidad-al-diseno.md` ("Mapa de clases del prototipo"); existing tests stay green; behavioral changes get tests.

## Tasks

| ID | Specs | Findings | Route | Status | Commit |
|---|---|---|---|---|---|
| T1 Base | S1, S2, S5 | K1, C7, H9, C2 (PriceFilter, AppliedFilterTag), C3, C4, C5, K5, P13, L10, L6, L12, P14, L2, L11, K8, K9, K10, C8, C6, C10, C11, L8, L15, L13, L14, P17, L9 | delegated (parallel, disjoint surface) | done | 17fe6fc |
| T2 Header | S1, S5 | L1, L3, L4, P4, K6, L5, L7 | delegated (parallel) | done | 43b3db8 |
| T3 Product | S1, S3, S5 | P1, P2, P3, C1, P5, P6, P7, P8, P9, P10, P11, P15, P16, C2 (WishlistHeart) | delegated (parallel) | done | 5c80a7a |
| T4 Home | S1, S4, S5 | H2, H3, H4, H5, H6, H7, H8, H10, H11, H12, H13 | delegated (parallel) | done | ad21946 |
| T5 Cart | S1, S3, S5 | K2, K3, C9, K4, K7, K11 | delegated (parallel) | done | 99ed939 |
| T6 Verify | S1–S5 | Visual side-by-side at 1280/375, full suite, lint, build | parent + verifier | done (2026-11-21): suite, lint, build and side-by-side at 1280 pass; 375 has no prototype reference | |

Route evidence: five independent units with disjoint edit surfaces, each several files; launched together (Writer trigger a). Parent context already holds the full review (context backstop, trigger b).

## Log

- L1 (2026-11-18, user): "d1: igual al prototip / d2: definelo tu, la pagina es first-web / d3: no, solo es una forma de visualizar, debe ser la portada del libro solamente. / Aplica las correciones pertinentes"
- L2: baseline on main ed3b6a5: 29 files, 482 tests passing; lint clean. Separate dev server on :5174 for visual checks (the user's :5173 serves stale CSS).
- L3 (2026-11-21): reconciliation. Branch merged in 1e1c06a on 2026-11-18; T1–T5 commits recorded above. Spot check of about 50 of the 67 findings against the code: all applied. Full suite 1163 tests passing, `npm run lint` clean. Not verified: about 17 fine CSS values, the 1280/375 side-by-side, `npm run build`.
- L4 (2026-11-21): side-by-side at 1280 (Playwright, full-page captures, app vs `docs/design/*.html`): home, catalog, product (a series volume), cart (two lines) and login. Same structure and positions; heights equal on home (4414/4415) and catalog (3676/3676); differences are data only (prototype uses sample covers and counts). Product with series shows volumes, ratings empty state, related and recently viewed. Cart lines show no author/publisher because `CartItemResponse` has none. Cart subtitle says "unidades" by user decision (guide). At 375 the prototype has no mobile layout (it overflows to 870 px), so there is nothing to compare against; the app has no horizontal overflow at 375 or 320 on home, catalog, product, login, register, forgot-password, cart and 404. Not covered: reviews list (no product has reviews in the dev data), checkout, account, hover and animation states. Full build passes.
- L5 (2026-11-21): closing checks. As customer (seed account) on the real backend: account, orders, wishlist, addresses, reviews, cart and checkout ("Envío y revisión", step 2 current) load at 1280 and 375 with no horizontal overflow and no console errors (one 401 from the anonymous session refresh). Flaky tests found by repeating the full suite (also under CPU load) and fixed: `orderDetail` header (sidebar and back link both named "Pedidos"; query scoped to `main`), `messages` and `dashboard` (assert before the rows arrived; now await them), and a global `asyncUtilTimeout` of 3000 ms in `src/test/setup.ts` for slow cold routes (`home`). Result: 12/12 full-suite runs green under load, lint clean. Not verifiable here: reviews list (no product has reviews), hover and animation states.
