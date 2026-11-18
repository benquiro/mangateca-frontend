Objective: E9 · Checkout and payment (T19–T20), matching `07-compra.html` and `08-pago.html`.
Branch: `feat/checkout-and-payment` · Delivery: local merge to main (no push) · Runner: `npx vitest run`.

## Specs

- S1 (plan E9, criterion 1): "`/checkout` sin sesión lleva a iniciar sesión y vuelve después."
- S2 (criterion 2): "El pedido se crea con el `expectedTotal` que vio el cliente; `order-total-changed` y `cart-not-purchasable` devuelven al paso correspondiente con los avisos de la guía." Texts: "Algunos precios cambiaron desde que abriste el carrito. Revisa el nuevo total antes de continuar." · "Revisa los productos marcados para poder continuar." · per line `INSUFFICIENT_STOCK` "No tenemos stock para esa cantidad. Prueba con menos unidades.", `OUT_OF_STOCK` "Agotado. Quítalo para continuar o pide que te avisemos cuando vuelva.", `UNAVAILABLE` "Este producto ya no está a la venta. Quítalo para continuar." `cart-empty` goes back to the empty cart.
- S3 (criterion 3): "Cada intento de pago lleva una `Idempotency-Key` nueva; repetir el mismo envío reutiliza la suya."
- S4 (criterion 4): "Tras el 202, se consulta el pedido hasta `PAID`, un intento `DECLINED` o la expiración, y se muestra la pantalla de resultado correspondiente."
- S5 (criterion 5): "La cuenta atrás usa `paymentDeadline` y cambia a ámbar con menos de 5 minutos." Card: "Tienes 29:41 para pagar" / "Si el plazo termina, cancelamos el pedido y los productos vuelven a la tienda."
- S6 (criterion 6): "Cada tarjeta de prueba produce el resultado de su fila en \"Tarjetas de prueba\", con una prueba por fila." (`4111…` any → `tok_`+uuid approved; `…0002` → `tok_declined` DECLINED; `…0003` → `tok_timeout` 503 `payment-gateway-unavailable`; `…0004` → `tok_pending` never notified until deadline; `…0005` → `tok_duplicate_webhook` approved.)
- S7 (criterion 7): "Los datos de la tarjeta (número, nombre, vencimiento y código) no se envían al backend, no se guardan en ningún almacenamiento y no aparecen en los registros: solo sale el `paymentToken`."
- S8 (criterion 8): "Mientras se procesa, el pedido se consulta cada 2 segundos hasta `PAID`, un intento `DECLINED` nuevo o la expiración (`paymentDeadline`)."
- S9 (criterion 9): "Con `cliente@mangateca.example` (carrito de 3 productos) se completa una compra contra el backend local con `4111 1111 1111 1111`, y se ve el rechazo con `4000 0000 0000 0002`."
- S10 (guide, checkout header/footer): CheckoutLayout — logo left, steps "Carrito · Envío · Pago" centred (`aria-current="step"`, done steps ✓ in `--accent`); done steps are links ("Volver al carrito", "Volver a envío y revisión"); when the order is paid or expired no step is a link; one-line footer "© 2026 Mangateca" + "Envíos y entregas", "Devoluciones", "Términos", "Contacto"; no free-shipping strip.
- S11 (guide, "Volver con un pedido pendiente"): the pending order is kept; banner "Tienes un pedido pendiente de pago" with number and live countdown, "Tus productos siguen apartados". On cart: banner carries "Continuar al pago" over the empty cart. On `/checkout`: address and lines read-only ("Es la dirección del pedido #…"), no "Editar carrito", summary button goes to payment with "Quedan mm:ss para pagar este pedido".
- S12 (guide, "Envío y revisión"): `/checkout` two columns (summary `22rem` sticky); saved addresses as choice cards (2 cols, default first with "Predeterminada", "Editar"); last card "Agregar una dirección nueva" opens the form and focuses "Destinatario"; no saved addresses → form shown directly; fields Destinatario, Teléfono ("Para coordinar la entrega."), Región (16, code sent), Comuna (enabled after region), "Calle y número", "Depto., oficina o referencia (opcional)", "Código postal (opcional)", checkboxes "Guardar en mis direcciones" (checked) and "Usar como dirección predeterminada"; errors "Ingresa el nombre de quien recibe.", "Ingresa un teléfono, por ejemplo +56 9 1234 5678.", "Elige una región.", "Elige una comuna.", "Ingresa la calle y el número." under the field, focus first error; "Tu pedido" card "Despacho a todo Chile · El número de seguimiento aparecerá en tu pedido cuando lo enviemos" + lines + "Editar carrito"; summary Productos/Envío/Total, button "Continuar al pago" → "Creando tu pedido…" with spinner and disabled, note "Guardamos tus productos durante 30 minutos para que completes el pago."
- S13 (guide, "Pago"): `/checkout/:orderId/payment` — title "Pago", "Pedido #…"; card "Tarjeta de crédito o débito" with brand logos (Visa, Mastercard, American Express SVG symbols) and detected brand inside the number field; number grouped 4 by 4 (4-6-5 Amex), name uppercase, `MM/AA`, code with hint "3 dígitos al reverso (4 al frente en American Express)."; button "Pagar $48.950" with lock, 48px; field errors "Revisa el número de la tarjeta.", "Ingresa el nombre como aparece en la tarjeta.", "Revisa la fecha: mes y año, por ejemplo 08/29.", "Ingresa el código de seguridad."; "Tu pedido" aside with `× N` lines, "Envío a", totals.
- S14 (guide, results): Processing "Estamos confirmando tu pago" / "Suele tardar unos segundos. No cierres ni recargues esta ventana."; Declined red notice "No se pudo procesar el pago" "Tu banco rechazó el cobro. Revisa los datos o prueba con otra tarjeta; no se hizo ningún cargo." (form stays, focus back to number); Paid "Gracias por tu compra" with green ✓ (pop), "Ver mi pedido", "Seguir comprando"; Expired "El plazo para pagar terminó" "Cancelamos el pedido #… y no se hizo ningún cargo. Los productos volvieron a la tienda: si aún los quieres, agrégalos de nuevo al carrito." buttons "Volver a la tienda", "Ver mis pedidos"; focus moves to the title.
- S15 (errors): `payment-gateway-unavailable` "No pudimos conectar con el medio de pago y no se hizo ningún cargo. Inténtalo otra vez en unos minutos."; `payment-in-progress` / `idempotency-key-in-progress` → "Estamos confirmando tu pago"; `order-status-conflict` reloads the order and shows the real state; `idempotency-key-reused` / `invalid-idempotency-key` → generic "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo."

## Tasks

| ID | Specs | Route | Status | Commit |
|---|---|---|---|---|
| T1 Shared pieces: regions and communes, schemas, countdown, Stepper, CheckoutLayout, RequireAuth, order and address components | S1, S10 | inline | done | feat(checkout) shared pieces |
| T2 `/checkout`: address choice and form, review, order creation and its errors, pending order view | S1, S2, S11, S12 | inline | done | feat(checkout) pages |
| T3 `/checkout/:orderId/payment`: card form, tokenizer, countdown, polling, declined, processing, paid, expired | S3–S8, S13–S15 | inline | done | feat(checkout) pages |
| T4 Cart: pending order banner with "Continuar al pago" | S11 | inline | done | feat(checkout) pages |
| T5 End-to-end against the local backend and docs | S9 | inline | done | docs are local (`docs/` is not versioned) |

Route evidence: the units share the new components and the order data model, so there is no parallel-writer reason; the parent worked inline after one read-only mapping of the code.

## Log

- L1 (2026-11-18, user): "implementa la siguiente entraga"
- L2: next delivery in `docs/plan-de-entregas.md` is E9 (E7/E8 merged; correction plan done).
- L3: code map by one explorer; decisions in `docs/design/guia-de-diseno.md` ("Decisiones de la implementación (E9)").
- L4: 595/595 tests (68 new), eslint, tsc and build clean. Against the local backend with `cliente@mangateca.example`: `/checkout` → login → back, order created, `4000…0002` shows the declined notice with the focus on the number, `4111…1111` ends in "Gracias por tu compra"; nothing in localStorage or sessionStorage.
- L5: interface review found: "Editar" inside the radio label (moved out), clock icon on a cancelled order (now Ban), paid address colour. Not verified: focus ring by keyboard in a real browser, screen reader announcements, reduced motion.
