Objective: E12 · Contacto, ayuda y boletín (T29–T32), matching `13-contacto.html`, `14-ayuda.html` and `15-mensajes.html`.
Branch: `feat/contact-help-newsletter` · Delivery: local merge to main (no push) · Runner: `npx vitest run`.

## Specs

Plan criteria (`docs/plan-de-entregas.md` E12), verbatim:

- S1 (criterion 1): "Sin sesión no hay campo de pedido; con sesión, el selector lista los pedidos del usuario y `/contact?order=<id>` lo deja elegido."
- S2 (criterion 2): "El campo trampa `website` está oculto para personas y para el teclado."
- S3 (criterion 3): "El 429 muestra \"Enviaste varios mensajes seguidos. Inténtalo de nuevo en una hora.\" sin borrar lo escrito."
- S4 (criterion 4): "Confirmación y baja leen el `token` del enlace y muestran el estado de la guía. La baja responde siempre 204; solo la confirmación puede devolver `newsletter-link-invalid`."
- S5 (criterion 5): "La etiqueta \"Texto provisional\" del prototipo **no** se implementa."

Screen rules: the verbatim source is the guide (`docs/design/guia-de-diseno.md`): "Contacto" (477–515), "Ayuda" (517–531), "Boletín (baja y confirmación) y errores" (533–542). Implement every string exactly as written.

- S6 `/contact` (T29): subject list with the six topics; order field only with the three order topics; `?order=<id>` needs a session; sent state "Recibimos tu mensaje".
- S7 Contact errors: `errores-frontend.md` "Contacto" (120–127): 400 `orderId`, 400 `productId`, 429, 5xx. The form keeps what was typed.
- S8 `/help/:topic` (T30): `shipping` (default), `returns`, `faq`, `terms`, `privacy` (`#cookies`); unknown topic is the 404.
- S9 `/newsletter/unsubscribe` and `/newsletter/confirm` (T31, T32): states in guide rows 539–542. Decision: the invalid-link screen uses the guide text ("Este enlace ya no sirve"), not `errores-frontend.md:107`.
- S10 Definition of done (plan, points 1–10).

## Tasks

| ID | Specs | Route | Status | Commit |
|---|---|---|---|---|
| T1 Share the contact form pieces (schemas, trap field, send error) between the dialog and the page | S2, S3 | inline | done | `6961f0a` |
| T2 `/contact` page: subject, order field, `?order=`, sent state, errors | S1–S3, S6, S7 | inline | done | `6961f0a` |
| T3 `/help/:topic`: five static topics, side nav, FAQ accordion, `#cookies`, closing link | S5, S8 | inline | done | `e1131e4` |
| T4 Newsletter: unsubscribe and confirm screens | S4, S9 | inline | done | `3d5da4d` |
| T5 Docs, links, fidelity, interface review, end to end against the local backend | S10 | inline | done | `PENDING` |

## Log

L1 (2026-11-19): "Usa el que veas mejor, empieza con la implementacion" (after the E12 plan; the open question was the invalid-link text).

L2 (2026-11-19): T1–T4 done and verified (lint, build, 748 tests). Decision: invalid-link text follows the guide; `errores-frontend.md` and `errors.ts` aligned. T5 pending: side-by-side captures at 1280/375, `interface-review`, end to end (backend was not running).

L3 (2026-11-19): T5 done. Captures at 1280/375 compared and fixed; e2e against the local backend OK (found and fixed the lost `?order=` selection, `c40a3d8`). `interface-review` skill is not installed here. Lint, build and 749 tests pass.
