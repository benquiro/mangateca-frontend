# Admin structure and Dashboard (E13 / A1)

Objective: implement E13 of `docs/plan-de-entregas.md`: role-protected `/admin`, sidebar with counters and the Panel (A1). Branch `feat/admin-dashboard`; delivery: one commit per task, local merge to main, no push. Test runner: Vitest (`npx vitest run`), plus `npm run lint` and `npm run build`.

## Specs
- S1 — Acceptance 1 (`docs/plan-de-entregas.md`, E13): "Un cliente o un visitante que entra en `/admin` no ve el panel; el paquete de administración no se descarga en la tienda." A customer sees the 403 text "No tienes permiso para hacer esto." (`docs/errores-frontend.md`: "En `/admin`, página de error"); a visitor goes to `/login?redirect=/admin`.
- S2 — Acceptance 2: "Los contadores de Pedidos, Devoluciones y Mensajes salen de los endpoints indicados." Pedidos = `pending-orders.paidCount`; Devoluciones and Mensajes = `page.totalElements` of `GET /admin/return-requests?status=PENDING` and `GET /admin/contact-messages?status=PENDING` (assumption from the guide, "Supuestos por confirmar").
- S3 — Acceptance 3: "El gráfico de ventas cambia con el periodo elegido; un periodo inválido muestra el error de `invalid-report-period`." Text: "Revisa las fechas: \"Desde\" no puede ser posterior a \"Hasta\"."
- S4 — Guide, "Administración: estructura común" and "Panel" (`docs/design/guia-de-diseno.md:548-575`) and `16-admin-panel.html` rule layout, texts and effects.
- S5 — Definition of done of the plan (lint, build, tests, states, fidelity at 1280/375, accessibility, tokens).

## Tasks
| Task | Specs | What | Route | Status | Commit |
|---|---|---|---|---|---|
| T1 Guard | S1, S5 | `RequireAdmin` + lazy `/admin` branch outside `StoreLayout` | inline (Risk: item 2) | done: RED 3 failing, GREEN 3 passing; suite 752, lint, build ok | `feat(admin): protect /admin by role…` |
| T2 Layout | S2, S4, S5 | `AdminLayout`, `AdminSidebar` with counters | inline | done: RED 5 failing, GREEN 5 passing; suite 757, lint, build ok. Below `lg` the sidebar stacks on top (guide updated) | `feat(admin): add the admin layout…` |
| T3 Stats | S4, S5 | `StatCard` (+ tokens `--trend-up`, `--trend-down`, `--chart`); `StatGroup` deferred to A4/E15 (no use in A1) | inline | done: RED (import missing), GREEN 5 passing; suite 762, lint, build ok | `feat(admin): add StatCard…` |
| T4 Period | S3, S4, S5 | Panel period control, figures, previous-period variation | inline | done: RED (7 page tests + periods import missing), GREEN; suite 774, lint, build ok. Decision: figures show no change when the previous period is 0 or still loading | `feat(admin): add the Panel period…` |
| T5 Chart | S3, S4, S5 | `SalesChart` with "Ver como tabla" | inline | done: RED 6 failing, GREEN; suite 780, lint, build ok. Decision: drawn with CSS like the prototype, not Recharts (jsdom cannot measure; `recharts` left unused, noted in `arquitectura-frontend.md`) | `feat(admin): add the Panel sales chart…` |
| T6 Cards | S4, S5 | Pending orders, low stock, best sellers | inline | done: RED 5 failing, GREEN; suite 785 x3 runs, lint, build ok. Decisions: orders late when waiting > 24 h (guide wording; prototype only flags 2 days); only PAID rows listed; no covers (API has no `coverUrl`, noted in `backend-pendiente.md`) | `feat(admin): add the Panel cards…` |
| T7 Verify | S1–S5 | Bundle split check, side-by-side, backend flow, full suite | parent | done (see Log L3). Not done: `interface-review` skill not installed; independent verifier for T1 (Risk item 2) not run | `fix(admin): …` |

Route declaration: no Writer trigger holds (tasks depend on each other, none is an independent parallel unit), so everything runs inline.

## Log
- L1 (2026-11-19, user): "hace el plan de implementacion la siguiente entrega"
- L2 (2026-11-19, user): "ejecuta el plan de implementacion"
- L3 (2026-11-19, T7): `npm run build`: admin code only in lazy chunks (`DashboardPage`, `AdminLayout`), none in the entry chunk or its preloads. Against the local backend as `admin@mangateca.example`: Panel loads real figures, counters (7/2/4), chart and cards; sales report answers 200 for 7 days (DAY) and 12 months (MONTH); `from` after `to` gives 400 `invalid-report-period`; `cliente@` gets 403 on `/admin/reports/pending-orders`. Side-by-side at 1280 px matches the prototype except the cover thumbnails (API has no `coverUrl`) and three menu icons (fixed). At 375 px no horizontal overflow; pending-orders and best-sellers tables tightened (second 375 px capture checked for overflow only, not re-inspected by eye). Seed order ids all start `5eed0000`, so every `#` reference in pending orders reads the same (seed data, not a code defect).
