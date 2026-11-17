# Catálogo de errores del frontend

Qué hace el frontend con cada error de la API: el texto que ve el usuario, dónde aparece y qué acción se ofrece. Fuente: contrato 1.3.2 y las excepciones del backend (48 códigos `urn:mangateca:problem:*` en `mangateca-backend/src/main/java`), revisado el 17 de noviembre de 2026. La integración técnica está en `docs/arquitectura-frontend.md`.

> **Convenciones**
> - **✓** el texto ya está aprobado en `docs/design/guia-de-diseno.md`. Los demás son nuevos y siguen sus reglas de "Textos": español neutro, breve, sin exclamaciones ni "¡Ups!", y diciendo qué hacer.
> - El `detail` del backend **nunca** se muestra tal cual: el texto sale de este catálogo. Solo los mensajes por campo (`errors[].message`) se usan como último recurso.

## Cómo llega un error

Todas las respuestas de error son `application/problem+json`:

| Campo | Contenido | Uso en el frontend |
|---|---|---|
| `type` | `urn:mangateca:problem:<código>` o `about:blank` (errores genéricos) | Clave de este catálogo (se usa el `<código>`) |
| `status` | Código HTTP | Respaldo cuando `type` es `about:blank` o desconocido |
| `detail` | Texto del backend en español | Solo para los registros, no se muestra |
| `errors[]` | `{ field, message }`, solo en los 400 de validación | Error bajo cada campo del formulario |
| `requestId` | Identificador de la petición (también en la cabecera `X-Request-Id`) | Se registra y se muestra como "Código de referencia" en el error genérico |
| Propiedades extra | `lines` en `cart-not-purchasable` | Marcar las líneas del carrito |

El cliente generado no tipa los códigos (el contrato no los enumera): la unión `ProblemType` y los textos viven en `src/shared/api/errors.ts` y se mantienen a mano con este documento.

## Dónde se muestra cada error

| Ubicación | Cuándo | Ejemplo |
|---|---|---|
| **Campo** | El error es de un dato concreto del formulario | ISBN repetido bajo el campo ISBN |
| **Aviso del formulario** | El error afecta al envío entero; lo escrito se conserva | Aviso rojo sobre el formulario de contacto |
| **Aviso flotante** (`sonner`) | Acciones rápidas fuera de un formulario | Añadir al carrito, guardar en la lista de deseos |
| **Estado de la pantalla** | Cambia lo que la pantalla puede mostrar | Pago rechazado, plazo vencido, carrito con líneas no disponibles |
| **Página** | No se puede mostrar el recurso | 404 y error genérico (`15-mensajes.html`) |
| **Silencioso** | El usuario no puede hacer nada y el frontend lo resuelve | Carrito de visitante caducado, renovación del token |

## Errores genéricos (por estado HTTP)

Se aplican cuando el `type` es `about:blank` o no está en el catálogo.

| Estado | Qué significa | Qué hace el frontend | Texto |
|---|---|---|---|
| 400 con `errors[]` | Validación por campo | Error bajo cada campo; el foco va al primero. Se usa el texto de Zod del campo; si el campo no tiene uno, el `message` del backend con mayúscula inicial y punto | Los de cada formulario |
| 400 sin `errors[]` | Petición mal formada | Error del frontend: aviso genérico de guardado y registro con `requestId` | "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo." ✓ |
| 401 | Token de acceso ausente, caducado o inválido (incluido el carrito del cliente) | Una renovación (`POST /auth/refresh`) y se repite la petición una vez. Si falla, `/login?redirect=<ruta>&reason=expired` con el aviso de sesión caducada | Aviso de sesión caducada (`09-acceso.html?state=expired`) ✓ |
| 403 | Rol sin permiso | En `/admin`, página de error. En la tienda, aviso flotante | "No tienes permiso para hacer esto." |
| 404 al cargar una página | El recurso no existe o no está publicado | Página 404 | Texto de la página 404 ✓ |
| 404 en una acción | El recurso desapareció mientras tanto | Aviso flotante y recarga de la lista | "Esto ya no existe. Actualizamos la lista." |
| 409 desconocido | Conflicto de estado | Aviso con "Recargar" | "Los datos cambiaron mientras trabajabas. Recarga para ver la versión actual." |
| 405, 415, 422 desconocido | Error del frontend | Aviso genérico y registro con `requestId` | "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo." ✓ |
| 429 | Límite de peticiones; trae `Retry-After` en segundos | Sin reintento automático. Se calcula la espera en minutos (redondeada hacia arriba) | "Hiciste muchos intentos seguidos. Espera N minutos e inténtalo de nuevo." |
| 500, 502, 504 | Error del servidor | Al cargar: página de error genérico. Al guardar: aviso; lo escrito se conserva | "No pudimos cargar esta página. Inténtalo otra vez en unos minutos; si sigue pasando, escríbenos." ✓ / "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo." ✓ |
| 503 | Servicio no disponible | Igual que 500 | Los mismos |
| Sin respuesta | `fetch` falla (sin conexión) | Igual que 500; TanStack Query reintenta las lecturas, nunca las escrituras | Los mismos |

**Error genérico:** bajo el texto, en gris y pequeño, "Código de referencia: `<requestId>`" para que el cliente lo incluya si escribe a soporte.

## Catálogo por código

### Acceso y cuenta

| Código | Estado | Dónde ocurre | Qué hace el frontend | Texto |
|---|---|---|---|---|
| `invalid-credentials` | 401 | `POST /auth/login` | Aviso del formulario; la contraseña se vacía. **No** intenta renovar el token | "El correo o la contraseña no son correctos. Revísalos e inténtalo otra vez, o crea una contraseña nueva." ✓ |
| `account-locked` | 429 | `POST /auth/login` tras 5 intentos fallidos | **El mismo texto** que `invalid-credentials`: la guía pide no revelar el bloqueo | El de `invalid-credentials` ✓ |
| `invalid-refresh-token` | 401 | `POST /auth/refresh` | Silencioso al arrancar (visitante). Durante la navegación: `/login?redirect=` con el aviso de sesión caducada | Aviso de sesión caducada ✓ |
| `email-already-in-use` | 409 | `POST /auth/register` | Error en el campo correo, con enlaces | "Ya hay una cuenta con este correo. Inicia sesión o recupera tu contraseña." ✓ |
| `invalid-recovery-token` | 400 | `POST /auth/password-resets` | Estado de la pantalla con "Pedir un enlace nuevo" y "Volver a iniciar sesión" | "Este enlace ya no sirve. Los enlaces para cambiar la contraseña vencen a los 30 minutos y se pueden usar una sola vez. Pide uno nuevo y úsalo desde el último correo que te llegue." ✓ |
| `invalid-current-password` | 400 | `PUT /users/me/password` | Error en el campo contraseña actual | "La contraseña actual no es correcta." |
| `same-password` | 400 | `PUT /users/me/password` | Error en el campo contraseña nueva (`errors[]` lo trae) | "Usa una contraseña distinta de la actual." |
| `address-limit-reached` | 409 | `POST /users/me/addresses` | Aviso del formulario | "Ya tienes 10 direcciones, el máximo. Elimina una para añadir otra." |
| `address-not-found` | 404 | `/users/me/addresses/{id}`, `PUT /users/me/default-address` | Aviso flotante y recarga de la lista | "Esa dirección ya no existe. Actualizamos la lista." |

### Carrito

| Código | Estado | Dónde ocurre | Qué hace el frontend | Texto |
|---|---|---|---|---|
| `cart-full` | 409 | Añadir producto (carrito de cliente o de visitante) | Aviso flotante | "Tu carrito ya tiene 50 productos distintos, el máximo. Quita alguno para añadir otro." |
| `cart-insufficient-stock` | 409 | Añadir o cambiar la cantidad | En el carrito, bajo la línea; en la ficha, aviso flotante | "No tenemos stock para esa cantidad. Prueba con menos unidades." ✓ |
| `product-out-of-stock` | 409 | Añadir producto | Aviso flotante con "Avisarme"; la ficha se recarga | "Este producto se agotó. Si quieres, te avisamos cuando vuelva." |
| 400 en `quantity` | 400 | Cantidad fuera de 1–10 | No debería llegar: el selector solo ofrece de 1 a 10 | "Elige entre 1 y 10 unidades." |
| 400 en el carrito de visitante | 400 | Cabecera `Guest-Cart-Token` mal formada | Silencioso: se trata como el 404 siguiente | — |
| 404 en el carrito de visitante | 404 | `/guest-carts/current…` o `POST /carts/me/merges` | Silencioso: la credencial caducó o ya se fusionó. Se borra y se sigue sin carrito de visitante | — |

### Compra y pago

| Código | Estado | Dónde ocurre | Qué hace el frontend | Texto |
|---|---|---|---|---|
| `cart-empty` | 409 | `POST /orders` | Vuelve al carrito vacío | — (la pantalla del carrito vacío ya lo explica) |
| `cart-not-purchasable` | 409 | `POST /orders` | Vuelve al carrito y marca cada línea de `lines[]` según su `status`. Encima, el aviso general | "Revisa los productos marcados para poder continuar." ✓ y por línea: `INSUFFICIENT_STOCK` "No tenemos stock para esa cantidad. Prueba con menos unidades." ✓, `OUT_OF_STOCK` "Agotado. Quítalo para continuar o pide que te avisemos cuando vuelva." ✓, `UNAVAILABLE` "Este producto ya no está a la venta. Quítalo para continuar." ✓ |
| `order-total-changed` | 409 | `POST /orders` (`expectedTotal` distinto) | Recarga el carrito y muestra el aviso sobre el resumen | "Algunos precios cambiaron desde que abriste el carrito. Revisa el nuevo total antes de continuar." ✓ |
| `order-status-conflict` | 409 | Pagar o cancelar un pedido que ya no está pendiente de pago, o cuyo plazo venció | Recarga el pedido y muestra su estado real: si expiró, la pantalla "El plazo para pagar terminó" ✓; si ya está pagado, la confirmación ✓; al cancelar, aviso | Al cancelar: "Este pedido ya no se puede cancelar." |
| `payment-in-progress` | 409 | `POST /orders/{id}/payments` con otro pago en curso | Pasa al estado "Estamos confirmando tu pago" y sigue consultando el pedido | "Estamos confirmando tu pago" ✓ |
| `idempotency-key-in-progress` | 409 | El mismo envío repetido mientras se procesa | Igual que `payment-in-progress` | "Estamos confirmando tu pago" ✓ |
| `payment-gateway-unavailable` | 503 | `POST /orders/{id}/payments` | Aviso en el formulario de pago; el plazo sigue corriendo | "No pudimos conectar con el medio de pago y no se hizo ningún cargo. Inténtalo otra vez en unos minutos." |
| Pago rechazado | — | No es un error HTTP: el pedido trae un intento `DECLINED` | Estado de pago rechazado con "Reintentar" | "No se pudo procesar el pago. Tu banco rechazó el cobro. Revisa los datos o prueba con otra tarjeta; no se hizo ningún cargo." ✓ |
| `idempotency-key-reused` | 422 | Misma clave con otro pedido o medio de pago | Error del frontend (cada intento nuevo debe llevar clave nueva). Aviso genérico y registro | "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo." ✓ |
| `invalid-idempotency-key` | 400 | Falta la cabecera o no es válida | Error del frontend. Igual que el anterior | El mismo ✓ |

### Reseñas, lista de deseos y boletín

| Código | Estado | Dónde ocurre | Qué hace el frontend | Texto |
|---|---|---|---|---|
| `review-product-not-received` | 409 | `POST /users/me/reviews` | Aviso en el diálogo de la reseña | "Solo puedes reseñar productos que ya recibiste." |
| `review-already-exists` | 409 | `POST /users/me/reviews` | Aviso con enlace a Mis reseñas | "Ya reseñaste este producto. Puedes editar tu reseña en Mis reseñas." |
| `review-product-unavailable` | 409 | Crear o editar una reseña de un producto ya no publicado | Aviso en el diálogo | "Este producto ya no se puede reseñar." |
| `review-status-conflict` | 409 | Cliente: editar una reseña oculta. Administración: ocultar o mostrar con un estado que ya cambió | Cliente: aviso en el diálogo. Administración: aviso y recarga de la lista | Cliente: "Una reseña oculta no se puede editar. Si quieres, bórrala y escribe una nueva." ✓. Administración: el de 409 desconocido |
| `wishlist-full` | 409 | `PUT /users/me/wishlist-items/{id}` | Aviso flotante; el corazón vuelve a vacío | "Tu lista de deseos está llena (máximo 100 productos). Quita alguno para guardar otro." |
| `newsletter-link-invalid` | 404 | Confirmar el alta (la baja responde siempre 204) | Estado de la página del boletín | "Este enlace no es válido o ya venció." |

### Devoluciones

| Código | Estado | Dónde ocurre | Qué hace el frontend | Texto |
|---|---|---|---|---|
| `order-not-delivered` | 409 | `POST /orders/{orderId}/return-requests` con el pedido sin entregar | No debería pasar: el botón solo aparece en pedidos entregados. Aviso y recarga del pedido | "Solo puedes pedir una devolución cuando el pedido está entregado." |
| `return-window-closed` | 409 | La entrega fue hace más de 10 días | Aviso; el botón "Solicitar devolución" desaparece | "El plazo para pedir una devolución terminó: son 10 días desde la entrega." |
| `return-units-unavailable` | 409 | Alguna unidad ya está en otra solicitud pendiente, aceptada o reembolsada | Aviso en el formulario y recarga de las cantidades disponibles | "Algunas unidades ya están en otra solicitud de devolución. Revisa las cantidades." |
| 400 en `lines` | 400 | Línea que no es del pedido o cantidad mayor que la comprada | No debería pasar: el selector limita la cantidad. Aviso genérico | "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo." ✓ |
| `return-request-state` | 409 | Administración: aceptar, rechazar o registrar la recepción de una solicitud que ya cambió | Aviso y recarga de la lista | "Esta solicitud cambió de estado. Actualizamos los datos." |
| `refund-failed` | 502 | Administración: registrar la recepción con reembolso (`PUT …/receipt`) | Aviso en la tarjeta; la solicitud pasa a "Reembolso fallido" y se puede reintentar | "La pasarela no pudo hacer el reembolso. La solicitud quedó con reembolso fallido; puedes reintentarlo." |

### Contacto

| Código | Estado | Dónde ocurre | Qué hace el frontend | Texto |
|---|---|---|---|---|
| 400 en `orderId` | 400 | El pedido no es del usuario | Error en el selector de pedido (no debería pasar: la lista solo trae sus pedidos) | "Elige uno de tus pedidos." |
| 400 en `productId` | 400 | El producto no existe | Aviso del formulario | "Ese producto ya no está en la tienda. Escríbenos sin indicarlo." |
| 429 | 429 | Más de 5 envíos por hora desde la misma IP | Aviso del formulario; lo escrito se conserva | "Enviaste varios mensajes seguidos. Inténtalo de nuevo en una hora." ✓ |
| 5xx o sin respuesta | — | Fallo del envío | Aviso del formulario | "No pudimos enviar tu mensaje. Lo que escribiste sigue aquí: inténtalo otra vez en unos minutos." ✓ |

### Administración

| Código | Estado | Dónde ocurre | Qué hace el frontend | Texto |
|---|---|---|---|---|
| `stale-version` | 409 | Guardar, publicar, retirar o eliminar un producto | Aviso rojo con "Recargar"; lo escrito se conserva hasta recargar | "Otra persona cambió este producto mientras lo editabas…" ✓ |
| `stale-stock-version` | 409 | Ajuste de stock | Aviso con "Recargar" en el diálogo del ajuste | "El stock cambió mientras hacías el ajuste. Recarga para ver la cantidad actual." |
| `insufficient-stock` | 409 | Ajuste de stock negativo | Error en el campo cantidad | "Con este ajuste el stock quedaría bajo cero." |
| `isbn-already-in-use` | 409 | Crear o editar un producto | Error en el campo ISBN | "Ya hay un producto con este ISBN." |
| `volume-already-in-use` | 409 | Crear o editar un producto con serie | Error en el campo volumen | "Ese número de volumen ya existe en la serie." |
| `product-not-deletable` | 409 | Eliminar un producto que no es borrador | Aviso en el diálogo | "Solo se pueden eliminar borradores. Retíralo de la tienda en su lugar." |
| `offer-overlap` | 409 | Crear o editar una oferta | Error en las fechas de la oferta | "Ya hay una oferta en esas fechas. Cambia el periodo o edita la existente." |
| `status-transition-not-allowed` | 409 | Cambios de estado de productos, colecciones, pedidos o devoluciones | Aviso y recarga del recurso | "Este cambio de estado ya no es posible. Actualizamos los datos." |
| `classification-name-already-in-use` | 409 | Crear o renombrar género, autor, editorial o serie | Error en el campo nombre, con la palabra de cada tipo | "Ya existe un género con ese nombre." ✓, "Ya existe una serie con ese nombre." ✓; autor y editorial con el mismo patrón |
| `classification-in-use` | 409 | Eliminar una clasificación o serie | Aviso en el diálogo (el botón ya debería estar desactivado) | "Hay productos que lo usan, así que no se puede eliminar." |
| `collection-slug-taken` | 409 | Crear o editar una colección | Error en el campo dirección | "Ya existe una colección con esa dirección." ✓ |
| `last-admin` | 409 | Bloquear o cambiar el rol del último administrador | Aviso en el modal y botón desactivado | "No se puede: es el último administrador habilitado." ✓ |
| `self-administration` | 409 | Bloquear la propia cuenta o cambiarse el rol | Aviso en el modal | "No puedes bloquear tu propia cuenta ni cambiar tu rol." |
| `user-not-found` | 404 | Detalle de usuario | Página 404 del panel | Texto de la página 404 ✓ |
| `invalid-report-period` | 400 | Informes del Panel (`from`, `to`, `groupBy`) | Error en los filtros de fecha | "Revisa las fechas: \"Desde\" no puede ser posterior a \"Hasta\"." |
| `invalid-audit-filter` | 400 | Filtros de la auditoría | Error en los filtros | "Revisa los filtros: la combinación no es válida." |

## Reglas de implementación

1. **Un solo traductor:** `toUserMessage(error)` en `src/shared/api/errors.ts` busca primero el código (`type`), después el estado y, por último, el texto genérico. Las pantallas no comparan textos del backend.
2. **Los formularios** reciben `errors[]` y los códigos con campo (tabla anterior) y llaman a `setError` de React Hook Form en ese campo.
3. **Nunca reintentar escrituras** automáticamente. Las lecturas: TanStack Query reintenta solo los errores de red y los 5xx, como mucho 2 veces.
4. **Lo escrito no se pierde** ante ningún error de envío.
5. **Registro:** todo error inesperado (estados 5xx, 405, 415, 422 o 400 sin campos) se registra en consola con `type`, `status` y `requestId`.
6. **Pruebas:** cada código con texto propio tiene una prueba con MSW que devuelve ese `ProblemDetail` y comprueba el texto y su ubicación.
7. **Mantenimiento:** si el backend añade un código, se añade aquí y en `errors.ts`. Mientras no esté, cae en el texto genérico de su estado. Hay dos formas de declararlos en el backend; para listarlos todos: `grep -rhoE 'urn:mangateca:problem:[a-z-]+|super\(HttpStatus\.[A-Z_]+, "[a-z-]+"' src/main/java | sort -u`.
