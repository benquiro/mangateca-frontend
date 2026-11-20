Objective: E11 · Datos, direcciones, deseos y reseñas (T24–T28), matching `10-mi-cuenta.html` (profile, addresses, wishlist, reviews and their dialogs).
Branch: `feat/account-data-wishlist-reviews` · Delivery: local merge to main (no push) · Runner: `npx vitest run`.

## Specs

Plan criteria (`docs/plan-de-entregas.md` E11), verbatim:

- S1 (criterion 1): "`PATCH /users/me` nunca envía `email`, y \"Guardar cambios\" se activa solo si algo cambió."
- S2 (criterion 2): "Cambiar la contraseña cierra la sesión con el aviso de la guía."
- S3 (criterion 3): "Las direcciones respetan el máximo de 10 (`address-limit-reached`) y los campos obligatorios de la guía."
- S4 (criterion 4): "La lista de deseos muestra la oferta igual que el catálogo."
- S5 (criterion 5): "La reseña acepta de 1 a 5 estrellas, título opcional de hasta 100 caracteres y comentario de hasta 2.000; una reseña oculta muestra su motivo y no se puede editar."

Screen rules: the verbatim source is the guide row named in each spec (`docs/design/guia-de-diseno.md`). Implement every string in that row exactly as written.

- S6 `/account/profile` (T24): row "Datos personales" (line 397). It has three cards: Tus datos, Contraseña and Correos. After a password change, go to login with "Cambiaste tu contraseña. Inicia sesión de nuevo con la contraseña nueva."
- S7 Profile errors: row "Errores en datos personales" (398), plus `invalid-current-password` and `same-password` from `docs/errores-frontend.md` "Acceso y cuenta" (58–71).
- S8 Restock email switch: "Avisarme cuando vuelva un producto de mi lista de deseos" (`/users/me/restock-email-preference`).
- S9 `/account/addresses` (T25): row "Direcciones" (399). Cards are in two columns, default first. Actions are "Editar", "Eliminar" and "Usar como predeterminada"; the last one appears only on non-default cards.
- S10 Address dialog: row "Agregar o editar dirección" (400). The first address is forced to be the default; on the default address the checkbox is checked and locked. Toasts: "Dirección guardada." and "Dirección actualizada."
- S11 Delete address: row "Eliminar dirección" (401). Limit: row 402 ("Puedes guardar hasta 10 direcciones. Elimina una para agregar otra."). Empty state: row 403. `address-not-found` shows a toast and reloads the list.
- S12 `/account/wishlist` (T26): row "Lista de deseos" (404) and empty state (411). Sold out is `available: false` with a price. Withdrawn is no `price` ("Ya no está a la venta"). Stock is never shown.
- S13 Remove from the list: row 405. The item disappears at once. Toast "Quitaste X." with "Deshacer" for 5 seconds.
- S14 `/account/reviews` (T28): row "Mis reseñas" (406). Empty states: row 410.
- S15 Review dialog: row "Escribir o editar reseña" (407). Errors are `review-*` from `errores-frontend.md` (98–108).
- S16 Hidden review: row 408. Only "Borrar" is offered.
- S17 Delete review: row 409. Focus goes to "Volver". Toast "Borramos tu reseña." The product goes back to pending.
- S19 Overview and order links: guide row "Resumen" (385) and "Productos" (392). Deferred from E10 to E11 (`plan-de-entregas.md:280`).
- S18 Definition of done (plan, points 1–10): lint, build and tests; one test per criterion and per error code; loading, empty and error states; fidelity at 1280px and 375px; interface review; end to end against the local backend.

## Tasks

| ID | Specs | Route | Status | Commit |
|---|---|---|---|---|
| T1 `/account/profile`: `ProfileForm`, password card with the login notice, restock email switch | S1, S2, S6–S8 | inline | done | `7b95d11` |
| T2 `/account/addresses`: `AddressCard` variant `manage`, `AddressForm` `lockDefault`, add/edit/delete dialogs, limit and empty state | S3, S9–S11 | inline | done | `b741646` |
| T3 `/account/wishlist`: grid with offer price, sold out and withdrawn, add to cart, remove with undo | S4, S12–S13 | inline | done | `848a0f3` |
| T4 `/account/reviews`: pending and mine, `StarRatingInput`, `ReviewDialog`, hidden review, delete dialog | S5, S14–S17 | inline | done | `38e5bb7` |
| T6 Overview block "¿Qué te parecieron?" and "Escribir reseña" on delivered order lines, both to `/account/reviews?write={productId}` | S19 | inline | done | `7dec401` |
| T5 Docs, interface review, end to end against the local backend | S18 | inline | done | `59766f5` |

Route evidence: one read-only explorer mapped the guide, the prototype and the code. The four pages share account layout, toasts and dialogs, and each unit is about 100–300 lines written in sequence, so there is no reason for parallel writers and the parent works inline.

## Log

- L1 (2026-11-19, user): "puedes proseguir con la siguiente entrega (funcionalidad), antes de empezar lee la documentación @mangateca-backend/docs/"
- L2: E10 is merged (`0335265`, 0 open tasks in `my-orders.md`), so the next delivery is E11. Backend docs read: seed accounts, reviews (R, S, hidden review of `cliente@`), wishlist (D, U, X, E, Q, offer of `cliente03@`), contract 1.3.2. `seed-data.md:344` cites `GET /api/v1/wishlist`; the contract path is `/api/v1/users/me/wishlist-items` (stale backend doc, not blocking).
- L3: Map (explorer). T27 `/account/restock-alerts` is struck out in `paginas-frontend.md`; its preference lives in Datos personales. Gaps:
  - `MyReviewResponse` has no `coverUrl`, but the guide wants a cover per row.
  - There is no `ConfirmDialog`, `useConfirm` or `useUndoableRemove`; the confirm pattern to reuse is `CancelOrderDialog`.
  - `LoginNotice` only handles `reason=expired` and checkout.
  - The session `user` comes from `/auth/me` and is not refreshed after `PATCH /users/me`.
- L4 (T1): RED 8/8 (no route), then GREEN 8/8. Shared changes: `SessionValue.updateUser` (the side menu shows the new name), `Switch.description`, `isPhone` exported from `schemas.ts`, `LoginNotice` `reason=password-changed`. The password change navigates to `/login?reason=password-changed` first and then calls `signOut()` (otherwise `RequireAuth` would redirect with `?redirect=`). The `TokenResponse` returned by `PUT /users/me/password` is ignored, because the guide sends the customer to sign in. The previous behavior is covered by existing tests (expired notice in `auth.test.tsx`, `Switch` in `controls.test.tsx`, checkout phone error). Lint, tsc and 683/683 pass. Pending for T5: fidelity at 1280 and 375 and the end to end run.
- L5 (T1 review): native review assessed `high_risk` (auth hot path `LoginPage.tsx`). The user granted it, with the risk and reliability lenses. Approved and acknowledged (lineage `review-b67f4cdb3975182b`, authority burned). The reviewed boundary is now `7b95d11`.
- L6 (T2): RED 9/9, then GREEN 9/9. Shared changes:
  - `toAddressRequest` and `toAddressFormValues` move to `shared/domain/address` (the checkout now imports them).
  - New `ConfirmDialog` in `shared/components`; `CancelOrderDialog` uses it.
  - `AddressForm` gains `bare`, `showDefaultOption` and `lockDefault`.
  - `AddressCard` gains the `manage` variant.

  The list uses the same request as the checkout (`size: 20`), and every change invalidates the list prefix. Toasts: "Dirección predeterminada actualizada." and "Dirección eliminada." (from the prototype; the guide gives no text for these). Required-field messages are the shared checkout ones ("Ingresa…"), because the guide asks for "los mismos campos que en la compra". Existing tests still pin the previous behavior (checkout payload and save options, cancel dialog focus). Lint, tsc and 692/692 pass.
- L7 (T2 assess): `medium`, `under_budget`; stays pending in the slice.
- L8 (T3): RED 5/5, then GREEN 5/5.
  - Price: `price` is already the sale price (contract), so `PriceTag` gets `price` and `offer.previousPrice` exactly as the catalog card does.
  - Withdrawn is `price` absent ("Ya no está a la venta", no price). Sold out is `available: false` with a price, and keeps the catalog's grey struck-through `PriceTag`. The prototype greys the price without striking it through; the shared component wins (`componentes.md`).
  - Removing updates the cache at once and calls DELETE. On success it shows the toast "Quitaste X." with "Deshacer" (PUT, then reload); on failure it reloads and shows the error.
  - Test setup: a pointer-capture polyfill, because sonner calls `setPointerCapture` when a toast button is pressed.

  Lint, tsc and 697/697 pass, exit 0.
- L9 (T3 assess): `medium`, `under_budget`.
- L10 (T4): RED 12/12, then GREEN 12/12.
  - New in `shared/domain/review`: `RATING_LABELS`, `StarRatingInput` and `ReviewDialog`.
  - `Dialog` and `FormDialog` gain a `media` slot (the cover beside the title), and `FormDialog` gains `busyLabel` (default "Enviando…").
  - An empty title or comment is left out of the request. On `PUT` the contract says that clears it, so clearing a field on an edit removes it.
  - `MyReviewResponse` has no `coverUrl`, so the row shows the frame without a cover. This is a backend gap to add to `backend-pendiente.md` (T5).
  - The "Tus reseñas" row is a feature component, not a `ReviewItem` slot, because its layout differs (cover, product link, no author).
  - `?write=` is derived at render time, not set in an effect (lint `set-state-in-effect`).

  Lint, tsc and 709/709 pass.
- L11 (T4 assess): `medium`, `under_budget`.
- L12 (T6): RED 2 (the two positive tests); the two negative tests pin the previous behavior. Then GREEN.
  - The overview asks for `reviewable-products` with `size: 5`.
  - `signedIn()` in `test/render.tsx` now answers an empty `reviewable-products` by default, as it does for `/orders`.
  - "Escribir reseña" links carry `aria-label="Escribir reseña de {title}"`.

  Lint, tsc and 713/713 pass.
- L13 (T5, end to end): local API (`./mvnw spring-boot:run` over the running containers) plus Vite, driven by a DevTools-protocol script in the session scratchpad.
  - Passed:
    - profile save, with the side menu showing the new name;
    - restock switch with its toast;
    - addresses: default first, change of default, required-field errors;
    - hidden review reason, writing a review, then deleting it (focus on "Volver") so it goes back to pending;
    - the overview block;
    - wishlist: sold out, withdrawn, removal and undo;
    - password: `invalid-current-password`, the notice on login, sign in with the new password, and the change back.
  - Every account was left in its seed state (name, preference, default, review, otaku@ password, lectora@ list order).
  - Found and fixed:
    - "Deshacer" on a withdrawn product: the API answers 404, so the product was lost. Now no "Deshacer" is offered for it (new test). The lost seed row was restored by SQL in the local DB.
    - Review covers overflowed their column (`ProductCover` defaults to `w-20`). They now use `size="thumb"`.
  - Offer on cliente03@: the seed product is sold out today, so `PriceTag` (as in the catalog) hides the offer; the unit test covers the offer.
  - Headless Chrome stalls after several viewport changes in one tab (tool issue; nothing thrown by the page). The run was split in two browsers.
  - Not verified: keyboard focus ring and screen reader in a real browser. The `interface-review` skill is not installed in this session, so the review was done by hand against the guide's "Accesibilidad mínima" list (native radios, checkboxes and dialogs, labels, focus on "Volver").
- L14 (2026-11-19, user): "soluciona los problemas que encontraste". The user chose "Borrado diferido" for the wishlist undo.
  - Wishlist: the DELETE now waits `MESSAGE_DURATION_MS` (5 s). "Deshacer" cancels it, keeps the position and also works for withdrawn products; leaving the page sends the pending removals. Tests use fake timers. If the tab closes within the 5 s, the product stays on the list (accepted cost).
  - Review cover: the backend adds `coverUrl` to `MyReviewResponse` (branch `fix/my-review-cover`), with `MyReviewsIT` RED/GREEN and the contract regenerated. The frontend contract copy gets only that property (textual insert), Orval is regenerated, and the row and edit dialog show the cover.
  - Backend `seed-data.md:344` now says `/api/v1/users/me/wishlist-items`.
  - Frontend 716/716, lint and tsc clean.
