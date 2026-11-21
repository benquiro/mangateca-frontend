# E20 · Mensajes, boletín y auditoría (A14–A16)
Objective: build `/admin/messages` (A14), `/admin/newsletter` (A15) and `/admin/audit-log` (A16) (`docs/plan-de-entregas.md` E20, `docs/design/29-admin-mensajes.html`, `30-admin-boletin.html`, `31-admin-auditoria.html`, guide `docs/design/guia-de-diseno.md:755-792`). Branch: `feat/admin-messages-newsletter-audit`, cut from `main` (E19 merged in `47dd4f8`). Delivery: `ask-on-risk`; forecast ~1,100 authored changed lines. Test runner: Vitest + Testing Library + MSW (`npm run test`).

## Specs
- S1 — Acceptance 1 (`docs/plan-de-entregas.md`, E20): "Los mensajes muestran "Ver su cuenta" o "Sin cuenta" según `userId`, y el enlace al pedido o al producto si lo tienen."
  - "Ver su cuenta" links to `/admin/users/{userId}` (A13); `userId: null` shows "Sin cuenta" as text. One test each.
  - `orderId` links to `/admin/orders/{orderId}` (A6) with the `#XXXXXXXX` label already used by orders; `productId` links to `/admin/products/{productId}` (A3). Neither: no link. One test each, in the row and in the dialog.
- S2 — Acceptance 2: ""Exportar activos (CSV)" descarga el archivo de `/export`."
  - The button fetches `GET /admin/newsletter-subscriptions/export` with the session token and saves the body as a `.csv` file (Blob + object URL + `<a download>`). Disabled when there are no subscribers (guide `:775`). Load error shows `toUserMessage` near the button.
  - Gap found: `httpClient` parses every body with `safeJson` (`src/shared/api/http-client.ts:116-126`), so a CSV body comes back `undefined`. The fetcher must return the raw text for non-JSON responses without changing JSON responses (pin test on an existing JSON endpoint).
- S3 — Acceptance 3: "La auditoría muestra `resource.label` y filtra por tipo de cambio, autor, recurso y fechas."
  - "Sobre" shows `resource.label` linked to the product, order, review or account; when `label` is null, the fallback is the resource type plus the short id (assumption).
  - Filters in the URL, mapped to `GET /admin/audit-entries`: "Tipo de cambio" ("Todos los cambios", grouped Productos, Pedidos, Reseñas, Cuentas) → `changeType`; "Administrador" ("Todos los administradores", from `GET /admin/users?role=ADMIN`) → `actorId`; "Desde"/"Hasta" → `from`/`to`; "Limpiar filtros".
  - "recurso" (Log L4 revised by L7): the API requires `resourceType` and `resourceId` together (`AuditEntryFilter`: one without the other is 400), so the group-heading options cannot be built. What is built: `?resourceType=&resourceId=` in the URL (both or neither) filters to one resource's history and shows a removable tag ("Solo un producto" / "Solo un pedido" / "Solo una reseña" / "Solo una cuenta"); "Limpiar filtros" clears it. No control in the toolbar.
  - 400 `invalid-audit-filter` shows "Revisa los filtros: la combinación no es válida." (`errors.ts:85`).
- S4 — A14 Mensajes (guide `:755-766`, prototype 29):
  - Header "Mensajes" with "N sin atender" or "Todo atendido" (same number as the sidebar counter, `useAdminCounters` `messages`).
  - Segmented filter "Sin atender (N)" (default), "Atendidos", "Todos" → `?status=` (absent = pending, `HANDLED`, `ALL`); changing it returns to page 1; 20 per page.
  - List newest first: green dot and bold name when pending; name, email, subject (short labels of the six contact subjects, reused from `features/support`), order/product link (S1), day and time on the right. The message excerpt is not in `ContactMessageSummaryResponse`: omitted and logged in `backend-pendiente.md` (assumption).
  - The whole row opens a dialog (`useGetContactMessage`): subject and order/product as title, date, sender with "Ver su cuenta" / "Sin cuenta", full message, "Responder por correo" (`mailto:`), "Marcar como atendido" (`PUT …/{id}/status`). "Marcar como sin atender" is NOT built: the API only accepts `HANDLED` (400 otherwise; backend `ContactMessageStatusRequest`), see Log L5; afterwards refetch the list, the detail and the sidebar counter.
  - Empty: "No hay mensajes por atender" and "Los nuevos mensajes del formulario de contacto aparecerán aquí." Loading, error with "Reintentar".
- S5 — A15 Boletín (guide `:768-779`, prototype 30):
  - Header "Boletín", "Suscripciones desde el inicio y el pie de la tienda." and "Exportar activos (CSV)" on the right (S2).
  - Summary card with `activeCount`, `signupsLast30Days`, `unsubscribesLast30Days` (`…/summary`).
  - Segmented "Activos" (default), "Bajas", "Todos" → `?status=`; "Buscar por correo" → `?q=` with the 300 ms debounce of the other lists.
  - Table newest first, 20 per page, `TablePagination`: Correo, Estado ("Suscrito" green / "Dado de baja" grey), Suscrito el, Baja el. No row actions.
  - Empty: "Aún no hay suscriptores" and "Las personas que se suscriban desde la tienda aparecerán aquí.", export disabled. Loading, error with "Reintentar".
- S6 — (void, Log L9) Shared: one `SegmentedControl` (none exists yet; wrong: `ToggleGroup` exists and is used) used by A14 and A15, guide tokens only, keyboard as a toggle buttons with `aria-pressed`, as the prototype (Log L5).
- S7 — A16 Auditoría (guide `:781-792`, prototype 31):
  - Header "Auditoría" and "Cambios hechos por administradores en productos, pedidos, reseñas y cuentas."
  - Table newest first, 50 per page: Fecha (day and time), Cambio, Sobre (S3), Antes → después (previous struck through in grey; "Inicial:" on the first price), Administrador (`actor.email`). Under the change, in grey, `reason` and `note` of stock adjustments, or `refundReference` of a cancellation.
  - Note "El registro es de solo lectura: nadie puede editarlo ni borrarlo."
  - Empty: "Ningún cambio coincide", "Prueba con otras fechas o quita algún filtro." and "Limpiar filtros". Loading, error with "Reintentar".
- S8 — Navigation: lazy routes `messages`, `newsletter`, `audit-log` under `/admin` in `src/app/routes.tsx`; the sidebar entries already exist (`AdminSidebar.tsx:61-65`).
- S9 — Definition of done of the plan (lint, build, tests, states, fidelity at 1280/375/320, accessibility, tokens, `better-interface` review) and the backend flow with `admin@mangateca.example`: messages filter and mark/unmark, links; newsletter filters, search and a real CSV download; audit filters and labels (including a review label). Docs: `componentes.md` (`SegmentedControl`), `plan-de-entregas.md` E20 "Hecho", `backend-pendiente.md` (message excerpt in the summary).

## Tasks
| Task | Specs | What | Route | Status | Commit |
|---|---|---|---|---|---|
| T1 Messages | S1, S4, S6, S8 | Route `messages`; `features/admin/messages/MessagesPage.tsx`, `MessageDialog.tsx`; shared `SegmentedControl`; tests (links, "Ver su cuenta"/"Sin cuenta", filter, mark refetch, empty, error) | inline | done | see L5 |
| T2 Newsletter | S2, S5, S8 | Text bodies in `httpClient` (RED + JSON pin test); route `newsletter`; `features/admin/newsletter/NewsletterPage.tsx`; tests (summary, filters, search, export download and disabled, empty, error) | inline | done | see L6 |
| T3 Audit log | S3, S7, S8 | Route `audit-log`; `features/admin/audit/AuditLogPage.tsx`; tests (label and fallback, before → after, reason/note/refund, each filter in the request, `invalid-audit-filter`, empty, error) | inline | done | see L8 |
| T4 Verify | S1–S9 | Suite, lint, build; side by side at 1280/375/320; backend flow of S9; `better-interface`; docs of S9 | parent | partial | suite 1152, lint, tsc, build and docs done; backend flow, side by side and `better-interface` pending |

## Log
- L1 (2026-11-21): "hace el plan de implmenetacion para la entrega"
- L2: E20 is the next delivery in `docs/plan-de-entregas.md` (status "Lista"). Generated hooks exist: `useListContactMessages`, `useGetContactMessage`, `useUpdateContactMessageStatus`, `useListNewsletterSubscriptions`, `useGetNewsletterSummary`, `exportActiveNewsletterSubscriptions`, `useAdminListAuditEntries`. `ContactMessageSummaryResponse` has no `message` field. The export hook types its body as `string`, but `httpClient` returns `undefined` for non-JSON bodies. No `SegmentedControl` exists. No source written yet.
- L3: Open decision for the user: how acceptance 3's "recurso" filter appears, since prototype 31 only has type, administrator and dates. Recommended: group headings of "Tipo de cambio" send `resourceType` (no new control), and `?resourceType=&resourceId=` is honored from the URL.
- L4 (2026-11-21): "toma la decisionr recomendada" — the L3 recommendation is adopted; S3 rewritten.
- L5 (2026-11-21): T1 done, 10 tests green, eslint and tsc clean. The API only allows `PENDING → HANDLED`, so the dialog has no "Marcar como sin atender" (prototype 29 has it); to add to `backend-pendiente.md` at T4. `SegmentedControl` uses `aria-pressed` buttons like the prototype, not radios.
- L6 (2026-11-21): T2 done: `httpClient` returns the text of `text/*` answers (RED test first; JSON and empty-body pin test; the backend's only non-JSON endpoint is the CSV export), `NewsletterPage` with 9 tests. The list API has a third status, `PENDING` (not confirmed): only "Todos" shows it, with a "Sin confirmar" pill (not in the guide). Without `status` the API returns everyone. Full suite: 1135 green, plus 1 flaky failure in `orderDetail.test.tsx` that passes alone (21/21).
- L7 (2026-11-21): found while reading the backend for T3: `resourceType` alone is a 400, so the L4 option of group headings sending `resourceType` is not possible. Kept the URL half and a tag; the user must be told. Also: `from` is inclusive and `to` exclusive (ISO-8601 with zone), `from >= to` is 400; values come raw from the API (`9990 CLP`, enum names, `CARRIER guía`), so the page translates them; `RETURN_STATUS` has no entry in the prototype and goes under Pedidos.
- L8 (2026-11-21): T3 done: `AuditLogPage` + `auditValue.ts` (translations of the raw values) + 16 tests; shared `recentDay` extracted from `MessagesPage`. eslint, tsc clean; full suite 1152 green (the flaky `orderDetail` test passed this time).
- L9 (2026-11-21): mistake found in T4: `ToggleGroup` (`shared/ui/toggle-group.tsx`, variant `segmented`, optional `count`) already existed, so the `SegmentedControl` of T1 was a duplicate (the plan said none existed after a grep for "Segmented" only). Replaced in `MessagesPage` and `NewsletterPage`, `SegmentedControl` deleted; the pending count now reads "Sin atender 2" (the component's format) instead of the prototype's "Sin atender (2)". S6 is void.
- L10 (2026-11-21): T4 partial. Done: full suite, eslint, tsc, `npm run build`, docs (`docs/` is gitignored: edited on disk only). Pending: the backend flow of S9 (the API is not running; only the postgres, redis, mailpit, prometheus and grafana containers are up and the user stopped an earlier attempt to start it, so it waits for their go-ahead), side by side at 1280/375/320, `better-interface`. Two tests of other features (`orderDetail`, `userList`) failed once each in a full run and passed alone and in two reruns of `src/features/admin`.
- Risk: item 3 for T2 (`httpClient` is shared by every endpoint; covered by a JSON pin test). T1 and T3: none.
