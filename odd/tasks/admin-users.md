# E19 · Usuarios (A12–A13)
Objective: build `/admin/users` (A12) and `/admin/users/:id` (A13) (`docs/plan-de-entregas.md` E19, `docs/design/27-admin-usuarios.html`, `28-admin-usuario.html`, guide `docs/design/guia-de-diseno.md:731-753`, errors `docs/errores-frontend.md:147-149`). Branch: `feat/admin-users`, cut from `main` (E18 merged in `69d5a11`). Delivery: `ask-on-risk`; forecast ~700 authored changed lines. Test runner: Vitest + Testing Library + MSW (`npm run test`).

## Specs
- S1 — Acceptance 1 (`docs/plan-de-entregas.md`, E19): "Bloquear o desbloquear pide confirmación; `last-admin` y `self-administration` muestran su aviso."
  - Block (`ConfirmDialog`, destructive, cancel "Volver"): "¿Bloquear la cuenta de {name}?", "No podrá iniciar sesión ni comprar, y se cerrarán sus sesiones. Sus pedidos en curso siguen su curso.", button "Bloquear"; `PUT /admin/users/{id}/status {status: BLOCKED}`; toast "Cuenta bloqueada".
  - Unblock (`ConfirmDialog`, primary): "¿Desbloquear la cuenta de {name}?", "Podrá volver a iniciar sesión y comprar.", button "Desbloquear"; `{status: ENABLED}`; toast "Cuenta desbloqueada".
  - 409 `last-admin`: inside the dialog "No se puede: es el último administrador habilitado." and the confirm button disabled (`errores-frontend.md:147`, text already in `errors.ts:81`).
  - 409 `self-administration`: inside the dialog "No puedes bloquear tu propia cuenta ni cambiar tu rol." (`errors.ts:82`). One test per code.
- S2 — Acceptance 2: "El rol no se cambia desde el panel." The role is only shown (A13 "Cuenta"); `useAdminChangeUserRole` is never used. A test asserts the detail has no role control.
- S3 — A12 list (prototype `27:461-515`, guide `:731-739`):
  - Header "Usuarios", subtitle "{N} cuentas · {M} administradores" (`totalElements` of two `size=1` calls: no filter and `role=ADMIN`; assumption: no summary endpoint). No create button.
  - `SearchInput` `w-80`, label "Buscar usuarios", placeholder "Buscar por nombre o correo", ≤100 chars (API 400 above), debounce 300 ms (as E16–E18), `?q=`.
  - Selects "Rol" (Todos los roles, Clientes, Administradores) → `?role=CUSTOMER|ADMIN`; "Estado" (Todos los estados, Habilitados, Bloqueados) → `?status=ENABLED|BLOCKED`; unknown values are ignored. "Limpiar filtros" only when a filter is set. Changing a filter goes back to page 1.
  - `DataTable`, 20 per page, `TablePagination`, `?page=`; API order (newest first). Columns "Usuario" (initials avatar, name, email below; own account with "(tú)" from `useSession().user.id`), "Rol" ("Cliente" muted / "Administrador" bold; admin avatar `bg-foreground text-background`), "Estado", "Alta" (`formatDate`), sr-only "Abrir". The whole row links to `/admin/users/{id}` (row-link pattern of E14/E16).
  - Status pill: "Bloqueado" (red, `BLOCKED`), "Bloqueo temporal" (amber, `temporarilyLocked`, title "Demasiados intentos fallidos de inicio de sesión"), "Habilitado" (green). One `UserStatusPill` shared by A12 and A13, with guide tokens only (no loose `oklch`).
  - No results: "Ningún usuario coincide", "Prueba con otro nombre o correo, o quita algún filtro." with "Limpiar filtros". Footnote "Las cuentas nuevas aparecen primero. El bloqueo se cambia desde la ficha de cada usuario."
  - States: loading rows, error with "Reintentar"; 400 on `q`/`role`/`status`/`page` falls back to the error state.
- S4 — A13 detail (prototype `28:458-490`, guide `:741-750`):
  - `BackLink` "Usuarios" (keeps the list's query string if the app already does so for orders), large initials, name `h1` with "(tú)", email and `UserStatusPill`.
  - Own account: notice "Es tu cuenta: no puedes bloquearte. Pídeselo a otro administrador." and the block control unavailable (`aria-disabled`, focusable, as decided in E18).
  - Card "Acceso" by state:
    - `BLOCKED`: "La cuenta está bloqueada: no puede iniciar sesión ni comprar." + "Desbloquear cuenta" (S1).
    - `temporarilyLocked`: "Demasiados intentos fallidos de inicio de sesión. Se levanta solo al pasar el plazo, o puedes quitarlo ahora." + "Quitar bloqueo temporal" (no confirmation, `{status: ENABLED}`, toast "Bloqueo temporal quitado") + "Bloquear cuenta" (S1).
    - Enabled: "Puede iniciar sesión y comprar. Al bloquearla, se cierran todas sus sesiones." + "Bloquear cuenta" in red (S1).
  - Right column `20rem`: card "Cuenta" (`dl`: "Alta", "Última modificación" with `formatDateTime`, "Rol"); card "Actividad" with "Ver sus pedidos" → `/admin/orders?customer={email}` (no count: the API has none, guide `:752-753`).
  - States: loading, error with "Reintentar", 404 `user-not-found` → `NotFoundPage` (as `OrderDetailPage.tsx:89`).
  - After any status change: refetch the detail, the users list prefix and the header counts; focus moves to the `h1` when the source button disappears (E16 rule).
- S5 — Navigation: lazy routes `users` and `users/:userId` under `/admin` in `src/app/routes.tsx`; the sidebar entry already exists (`AdminSidebar.tsx:58`). The `initials` helper in `AdminSidebar.tsx:71` moves to a shared spot and is reused (no third copy; `EntityPage.tsx:52` may adopt it only if its output is identical).
- S6 — Link from orders (pending from E16): in `OrderDetailPage.tsx:208`, the customer name links to `/admin/users/{customerId}` when `customerId` is present; otherwise it stays text. Existing "Ver sus pedidos (N)" keeps its behavior (pin test).
- S7 — Definition of done of the plan (lint, build, tests, states, fidelity at 1280/375/320, accessibility, tokens, `better-interface` review) and the backend flow with `admin@mangateca.example`: list and filters (`cliente01…15@example.com` give 2 pages), `bloqueado@example.com` as blocked, block and unblock a `clienteNN@`, self account disabled, 404 with an unknown id. `last-admin` is checked only with MSW: the actor must be an enabled admin other than the target, so blocking another admin always leaves one enabled (see Log). Docs: `componentes.md` (`UserStatusPill`, shared `initials`), `plan-de-entregas.md` E19 "Hecho", `backend-pendiente.md` (no users summary, no order/review counts in `AdminUserDetailResponse`).

## Tasks
| Task | Specs | What | Route | Status | Commit |
|---|---|---|---|---|---|
| T1 Users list | S3, S5 | Lazy route `users`; `features/admin/users/UsersPage.tsx`, `UserStatusPill.tsx`, `test-data.ts`; shared `initials`; tests (filters in URL, "(tú)", pills, empty, error, header counts) | inline | done | bbeb8cc |
| T2 User detail and status | S1, S2, S4 | Lazy route `users/:userId`; `UserDetailPage.tsx`, `UserStatusDialog` (or `ConfirmDialog` directly); tests per state, per code, self account, no role control, 404 | inline | done | 20df181 |
| T3 Order → user link | S6 | Link in `OrderDetailPage.tsx`; RED test + pin test | inline | done | c5a1989 |
| T4 Verify | S1–S7 | Suite, lint, build; side by side at 1280/375/320; backend flow of S7; `better-interface`; docs of S7 | parent | done | ea2177c (both `better-interface` findings fixed; side by side, backend flow and review done) |

## Log
- L1 (2026-11-20): "hace el plan de implementacion de la entrega"
- L2: E19 is the next delivery in `docs/plan-de-entregas.md` (status "Lista"). Generated hooks exist: `useAdminListUsers`, `useAdminGetUser`, `useAdminChangeUserStatus` (`src/shared/api/generated/endpoints/admin-users/`). Error texts for `last-admin`, `self-administration` and `user-not-found` are already in `errors.ts:81-83`. No source written yet.
- L3: `PUT /admin/users/{id}/status` checks, in order: self (409 `self-administration`) → actor still an enabled admin (403) → 404 → last enabled admin (409 `last-admin`). An enabled actor blocking someone else always leaves itself enabled, so `last-admin` is not reachable through this endpoint in normal use (only via a race); the UI still handles it (acceptance 1) and it is tested with MSW.
- L4 (2026-11-20): T1–T3 done (bbeb8cc, 20df181, c5a1989). Verified against the local backend with Chrome: list, filters, 400/404, own account, block and unblock of `cliente15@example.com` (restored; the login of that account gave 401 while blocked, 200 after). `last-admin` and the temporary lock only with MSW (seed has neither). `docs/` is gitignored in this repo: `plan-de-entregas.md`, `componentes.md` and `backend-pendiente.md` were edited on disk only.
- L5 (2026-11-20): side by side with prototypes 27/28 at 1280 done (matches). `better-interface`: MEDIUM `UserDetailPage.tsx:131-141` focus falls to `<body>` after lifting a temporary lock (reproduced with a throwaway test, deleted); LOW search 40px next to selects 36px (`shared/ui/input.tsx:36`, shared by every admin list). Contrast min 5.38:1; keyboard tab order, focus ring and Escape OK. Not fixed: review is read-only. Pending: the user decides whether to fix them.
- L6 (2026-11-20): both findings fixed in ea2177c: focus effect keyed on `status:temporarilyLocked` (RED test first), search `h-9` in `UsersPage` (measured 36/36/36 in the browser). Suite 1115 green. `ProductsPage` has the same 40px vs 36px mismatch; not touched.
- L7 (2026-11-20): merged into `main` with `--no-ff` as 47dd4f8 (`feat: merge the admin users (E19)`); lint and 1115 tests green on the merge result.
