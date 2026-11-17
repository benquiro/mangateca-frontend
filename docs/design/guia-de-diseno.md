# Guía de diseño de Mangateca

Mangateca es una librería online especializada en **manga, cómics y libros**. Su interfaz es **moderna, minimalista y centrada en las portadas**: fondo neutro, un único color de marca y mucho espacio. Esta guía recoge las decisiones validadas y sirve de referencia para cualquier pantalla nueva.

> **Referencia viva:** los prototipos de `docs/design/` (inicio, catálogo, ficha de producto, carrito, envío y pago) son la implementación de referencia de esta guía. Ante una duda, manda lo que se ve allí; las decisiones de cada página están en [Estructura de las páginas](#estructura-de-las-páginas).

## Ruta rápida

1. Usa los **tokens de shadcn/ui** de la sección [Color](#color) (nunca colores sueltos).
2. Usa **Manrope** y la [escala tipográfica](#tipografía).
3. Interfaz con esquinas **suaves** (`--radius: 0.625rem`) y portadas con esquinas **rectas**.
4. Da profundidad con **sombras**; deja los bordes para separadores y campos de formulario.
5. Revisa la pantalla con la skill `interface-review` antes de darla por terminada.

## Decisiones de un vistazo

| Tema | Decisión |
|---|---|
| Producto | Manga, cómics y libros (`MANGA`, `COMIC`, `LIBRO` en el backend) |
| Mercado | Chile. Precios en CLP sin decimales; envío con tarifa plana y gratis desde $50.000 |
| Alcance funcional | Contrato de la API **1.3.2** (`mangateca-backend/docs/api/openapi.json`). **Sin cupones ni preventa** |
| Mapa de páginas | `docs/paginas-frontend.md` |
| Tono visual | Librería especializada, moderna y minimalista |
| Referencias | Amazon Books (sobriedad y carruseles, **sin** su exceso de información) · Facebook (base limpia y simple) |
| Dispositivo | Escritorio primero; después se adapta a móvil |
| Tema | Solo claro. El modo oscuro queda fuera por ahora |
| Logo | `docs/favicon.svg` es definitivo |
| Color de marca | `#4EBA9D` |
| Tipografía | Manrope en toda la interfaz |
| Forma | Interfaz suave (`0.625rem`) · portadas rectas (`0`) |
| Sistema de componentes | shadcn/ui sobre Tailwind CSS v4 |
| Carruseles | Obligatorios para presentar productos |

---

## Marca

- **Logo:** burbuja de diálogo manga con un libro dentro (`docs/favicon.svg`). Se usa a `36px` en la cabecera y el pie, acompañado del nombre **Mangateca** en Manrope ExtraBold (`800`), `20px`, `tracking-tight`.
- **Color del logo:** unificar con la marca. El favicon usa `#4FB59B` y la marca es `#4EBA9D`; el SVG debe pasar a `#4EBA9D`.
- **Colores secundarios del logo** (`#F2A93B`, `#E85D5D`, `#FFC94A`): solo dentro del logo, nunca en la interfaz.

## Color

Un solo color de marca sobre neutros con un leve matiz verde (tono `170`). Los nombres siguen el contrato de shadcn/ui (`globals.css`).

### Tokens

| Token | Valor | Uso |
|---|---|---|
| `--background` | `oklch(0.985 0.002 170)` | Fondo de página |
| `--foreground` | `oklch(0.18 0.01 170)` | Texto principal |
| `--card` | `oklch(1 0 0)` | Tarjetas, cabecera, pie |
| `--primary` | `#4EBA9D` | Botón principal, selección, contador del carrito |
| `--primary-foreground` | `oklch(0.24 0.04 170)` | Texto **sobre** el verde |
| `--brand-ink` | `oklch(0.45 0.08 170)` | Texto en color de marca (enlaces, etiquetas) |
| `--muted` | `oklch(0.955 0.006 170)` | Superficies discretas |
| `--muted-foreground` | `oklch(0.47 0.01 170)` | Autor, descripciones, texto secundario |
| `--accent` | `oklch(0.95 0.02 170)` | Hover de botones fantasma, fondos de icono |
| `--destructive` | `oklch(0.55 0.2 27)` | Agotado, errores |
| `--warning` | `oklch(0.5 0.13 60)` | Últimas unidades |
| `--star` | `oklch(0.76 0.15 75)` | Estrellas de valoración y barras de distribución (solo en la ficha de producto) |
| `--border` | `oklch(0.91 0.006 170)` | Separadores |
| `--input` | `oklch(0.88 0.006 170)` | Borde de campos |
| `--ring` | `oklch(0.45 0.08 170)` | Anillo de foco por teclado |

### Reglas

| Regla | Motivo |
|---|---|
| El texto sobre `#4EBA9D` es **oscuro** (`--primary-foreground`), nunca blanco | El blanco sobre este verde no alcanza el contraste mínimo |
| El texto verde usa `--brand-ink`, no `--primary` | `#4EBA9D` es demasiado claro para leerse sobre fondo blanco |
| El verde se reserva para **una** acción principal por bloque y para estados seleccionados | Si todo es verde, nada destaca |
| Los estados nunca se comunican solo con color | "Agotado" y "Últimas unidades" llevan siempre texto |
| Bloques oscuros de impacto (coleccionismo, boletín): `oklch(0.2 0.01 170)` | Dan ritmo a la página sin introducir colores nuevos |

## Tipografía

**Manrope** (Google Fonts, pesos `400`–`800`) en toda la interfaz.

| Rol | Tamaño | Peso | Interlineado | Notas |
|---|---|---|---|---|
| Titular principal (`h1`) | `48px` (`text-5xl`) | `800` | `1.05` | `tracking-tight`, `text-balance` |
| Titular de bloque oscuro | `30px` (`text-3xl`) | `800` | `1.25` | |
| Título de sección (`h2`) | `24px` (`text-2xl`) | `700` | por defecto | `tracking-tight` |
| Antetítulo | `12px` (`text-xs`) | `700` | — | Mayúsculas, `tracking 0.08em`, color `--brand-ink` |
| Texto de párrafo | `16px` | `400` | `1.625` | Máximo ~65 caracteres por línea, `text-pretty` |
| Título de producto | `14px` | `600` | — | Una línea con puntos suspensivos y el título completo en `title` |
| Autor y datos secundarios | `13px` | `400` | — | `--muted-foreground` |
| Precio | `16px` | `700` | — | `tabular-nums`, formato `$8.990` (CLP, punto de miles, sin decimales) |
| Precio anterior (oferta) | `12px` | `400` | — | Tachado, `--muted-foreground`, junto al precio rebajado |
| Botones | `14px` | `600` | — | Frases en minúscula ("Ver novedades") |

Reglas: pesos de `400` o más por debajo de `18px`; los números que cambian (precio, contador) usan `tabular-nums`.

## Forma

| Elemento | Radio |
|---|---|
| Base (`--radius`) | `0.625rem` (10px), el valor por defecto de shadcn/ui |
| Botones, campos, filtros | `rounded-md` (8px) |
| Tarjetas y mosaicos | `rounded-xl` (14px) |
| Bloques grandes (principal, promociones, boletín) | `rounded-2xl` (18px) |
| Etiquetas sobre portadas | `rounded-sm` (6px) |
| **Portadas de libros** | **`0`, siempre rectas** |

> **Por qué las portadas son rectas:** muestran la portada en su formato original, sin recortar información. El resto de la interfaz es suave.

Con elementos anidados y cercanos, el radio exterior es igual al radio interior más el relleno.

## Profundidad: sombras y bordes

| Usa sombra | Usa borde |
|---|---|
| Tarjetas, mosaicos, bloques | Separador bajo la cabecera y sobre el pie |
| Botones secundarios | Campos de formulario (buscador, correo) |
| Paneles flotantes (desplegable, aviso) | |

| Token | Valor |
|---|---|
| `--shadow-border` (reposo) | 3 capas: anillo de 1px + elevación + ambiente, negro al 4–6 % |
| `--shadow-border-hover` | Igual, al 6–8 % |
| `--shadow-lift` (portada elevada, paneles) | Anillo + sombra larga al 18 % |

Las portadas llevan un contorno interior de 1px: negro puro al 10 %. Nunca un gris tintado.

## Maquetación

| Elemento | Valor |
|---|---|
| Ancho máximo | `max-w-7xl` (1280px), margen lateral de `24px` |
| Separación entre secciones | `80px` (`mt-20`) |
| Cabecera de sección → contenido | `16–24px` |
| Separación entre portadas del carrusel | `24px` |
| Ancho de tarjeta de producto | `184px` |
| Cuadrículas de mosaicos | 3 columnas, `20px` de separación |

Agrupa con espacio, no con líneas: la separación entre grupos es al menos el doble que dentro de un grupo.

## Estructura de las páginas

Cada prototipo de `docs/design/` es la referencia visual de su página. Esta sección recoge las decisiones que el HTML no explica por sí solo. Las rutas y los endpoints están en `docs/paginas-frontend.md`.

### Inicio (`03-inicio.html`, ruta `/`)

1. Franja superior: "Envío gratis en compras desde $50.000 · Despachos a todo Chile" (fondo `--foreground`).
2. Cabecera: logo · buscador con sugerencias · Manga · Cómics · Libros · Explorar ▾ · Ofertas · deseos · cuenta · carrito.
3. Bloque principal con 3 destacados (puntos y flechas, **sin** reproducción automática).
4. Comprar por tipo: Manga, Cómics y Libros.
5. Novedades de la semana (carrusel con filtro Todo / Manga / Cómics / Libros).
6. Los 10 más vendidos.
7. Promociones: ediciones de coleccionista y avisos de reposición. Los avisos llegan por correo: "Elegir mis correos" lleva a Datos personales (`/account/profile`), donde está su preferencia.
8. Encuentra tu género.
9. Ediciones de coleccionista (carrusel).
10. Próximos lanzamientos, siempre con "Avisarme" (no hay preventa).
11. Boletín y pie de página. Al suscribirse, el formulario se sustituye por "Revisa tu correo. Te enviamos un enlace para confirmar la suscripción; vence en 7 días." (`POST /newsletter-subscriptions` responde siempre 202, sea el correo nuevo o no).

### Catálogo (`04-catalogo.html`, rutas `/catalog` y listados T2–T8)

Dos columnas: filtros a la izquierda (`16rem`) y resultados a la derecha. Ruta de navegación, `h1` "Catálogo" y un subtítulo de una línea.

| Bloque | Decisión | Motivo |
|---|---|---|
| Filtros | Se aplican al momento, sin botón "Aplicar". El precio espera `500ms` después de la última tecla | Respuesta inmediata sin una petición por cada tecla |
| Interruptores arriba | "Solo disponibles" (`available`) y "En oferta" (`onSale`) | Son los filtros más usados y son de sí o no |
| Grupos plegables | Tipo, Género, Precio y Fecha de publicación abiertos; Autor, Editorial y Serie plegados | Lo más usado a la vista; lo largo, a un clic |
| Listas largas | Máximo 6 opciones y "Ver N más". Autor y Serie llevan buscador | Evita columnas interminables |
| Precio | Campos mín. y máx. con `$` dentro y formato CLP, y tres atajos: "Hasta $10.000", "$10.000 – $20.000" y "Más de $20.000" | Los atajos cubren el uso habitual |
| Fecha de publicación | Opciones únicas: cualquier fecha, último mes, últimos 3 meses y este año | Se traduce a `publishedFrom`/`publishedTo` |
| **Sin recuentos** | Las opciones muestran solo la etiqueta y no se muestra el número total de títulos | Decisión del usuario: son detalles innecesarios |
| Ordenar por | Arriba a la derecha: relevancia, novedades, más vendidos, mejor valorados, título A–Z, precio ascendente y descendente, fecha de publicación | |
| Filtros aplicados | Etiquetas con ✕ sobre la cuadrícula y "Quitar filtros" en la columna | Se ven y se deshacen sin volver a la columna |
| Resultados | Cuadrícula de 4 columnas con la misma tarjeta del inicio, 24 por página | Una sola tarjeta en toda la tienda |
| Carga | Los resultados bajan a opacidad `0.4` mientras llegan los nuevos | Sin saltos ni esqueletos para cambios cortos |
| Paginación | Centrada, sin texto "Mostrando…". Al cambiar de página se vuelve arriba | |
| Sin resultados | "No hay títulos con estos filtros", una sugerencia y "Quitar filtros" | |
| Accesibilidad | El número de resultados existe solo para lectores de pantalla (`aria-live`) | Anuncia el cambio sin mostrar el total |

Recomendación para la implementación: guardar filtros, orden y página en la URL para poder compartirla y volver atrás.

### Ficha de producto (`05-producto.html`, ruta `/products/:id`)

Tres columnas: galería (`21rem`), información y recuadro de compra (`19rem`). Debajo, a `80px`: volúmenes de la serie, valoraciones, "También te puede gustar" y "Vistos recientemente".

| Bloque | Decisión | Motivo |
|---|---|---|
| Ruta de navegación | Inicio › Tipo › Serie › Producto | |
| Galería | Imagen grande con `--shadow-lift` y miniaturas (`44px`) **debajo**, alineadas a la izquierda. Al cambiar de imagen hay un fundido de `250ms` | Decisión del usuario: las miniaturas a un lado no se veían bien |
| **Sin zoom** | La imagen no se amplía al pasar el ratón | Decisión del usuario: resultaba molesto |
| Miniatura activa | Contorno de `2px` en `--foreground` **por dentro** (`outline-offset: -2px`) | Por fuera sobresalía del borde de la portada |
| Imágenes | Portada, contraportada e interior, desde `images[]`. El nombre de la imagen se anuncia solo a lectores de pantalla | |
| Encabezado | Enlace "Serie · Volumen N de M", `h1` de `36px`, autores con su papel ("guion", "dibujo") enlazados y estrellas con la media y el número de valoraciones, que llevan a las reseñas | |
| Sinopsis | Cortada a 4 líneas con "Leer más" / "Leer menos" | |
| Detalles | Tabla de 2 columnas: editorial, tipo, géneros, idioma, páginas, publicación, ISBN y serie. Editorial, géneros y serie son enlaces | |
| Recuadro de compra | Fijo al hacer scroll (`sticky`). Precio, disponibilidad, "Despacho a todo Chile" con "Envío gratis desde $50.000" (sin fecha estimada: la API no la tiene), cantidad, "Añadir al carrito" y "Guardar en lista de deseos". El precio solo aparece aquí | Como Amazon, sin repetir datos |
| Volúmenes de la serie | Carrusel que empieza mostrando el volumen actual, marcado con un contorno de `2px` | |
| Valoraciones | Media grande, estrellas, distribución por estrellas (al pulsar una fila se filtran las reseñas) e invitación "¿Ya lo leíste?" con "Escribir una reseña" | |
| Reseñas | Estrellas, título (si lo tiene; es opcional 🆕), nombre, fecha y "Compra verificada". Orden: más recientes, mejor y peor valoradas. "Ver más reseñas" carga 4 más | Sin votos de "útil": exceso de información |
| Estrellas | **Solo en la ficha**, nunca en tarjetas. Color `--star` y relleno parcial para medias como 4,8 | |

Estados del recuadro de compra:

| Estado | Cómo se ve |
|---|---|
| Disponible | Punto verde y "Disponible" |
| Pocas unidades (≤ 5) | Punto ámbar y "Quedan N unidades" |
| En oferta | Precio en rojo, precio anterior tachado y etiqueta "−N %" |
| Agotado | Precio en gris, punto rojo y "Agotado", texto "Te escribiremos cuando vuelva a estar disponible" y botón "Avisarme" |
| Próximo lanzamiento | Punto verde, "Próximo lanzamiento · fecha" y botón "Avisarme" |

La cantidad máxima es el menor entre el stock y 10.

### Carrito (`06-carrito.html`, ruta `/cart`)

Dos columnas: productos a la izquierda y resumen a la derecha (`22rem`, fijo al hacer scroll). Debajo, "También te puede gustar".

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | `h1` "Carrito" y el número de unidades | |
| Envío gratis | Tarjeta con "Te faltan $N para el envío gratis" y barra de progreso en `--primary`. Al llegar: "Tu pedido tiene envío gratis". **No se muestra si no hay productos disponibles** (total de productos en `0`) | Usa `missingForFreeShipping`. Decisión del usuario: sin productos no aporta nada |
| Línea | Portada pequeña, título enlazado, autor · editorial, selector de cantidad y total de la línea. **Sin enlaces "Mover a la lista de deseos" ni "Quitar"** | Decisión del usuario: eran innecesarios |
| Quitar con el selector | Con 1 unidad, el botón `−` se convierte en una papelera y quita el producto del carrito. Con más unidades resta una | Decisión del usuario: se quita desde el propio selector |
| Líneas agotadas o retiradas | En lugar del selector, solo la papelera para quitarlas | Es la única forma de desbloquear la compra |
| **Sin precio por unidad** | La línea muestra solo el total, aunque haya varias unidades | Decisión del usuario |
| Quitar | La línea se sustituye por "Quitaste X del carrito" con "Deshacer", sin confirmación. **Si era el último producto, no hay "Deshacer"**: se pasa directamente al carrito vacío | Más rápido que un diálogo y se puede revertir. Decisión del usuario para el último producto |
| Foco tras quitar | Pasa a "Deshacer" o, si el carrito queda vacío, al primer botón del estado vacío | No se pierde el foco del teclado |
| Resumen | Productos, envío ("Gratis" en verde o `$3.990`) y total. "Finalizar compra" y "Pago seguro con tarjeta en el siguiente paso". Enlace "Seguir comprando" debajo | |
| Totales | Solo cuentan las líneas disponibles | Igual que la API |
| Añadir desde el carrusel | Entra directamente en el carrito y actualiza los totales | |

Estados de las líneas (`CartItemResponse.status`):

| Estado | Texto | Acciones |
|---|---|---|
| Disponible | — | Selector de cantidad (papelera con 1 unidad) |
| Stock insuficiente | "No tenemos stock para esa cantidad. Prueba con menos unidades." (ámbar) | Selector de cantidad |
| Agotado | "Agotado. Quítalo para continuar o pide que te avisemos cuando vuelva." (rojo), portada atenuada y precio tachado | "Avisarme" y papelera |
| Retirado | "Este producto ya no está a la venta. Quítalo para continuar." (rojo), sin precio | Solo papelera |

Si alguna línea no está disponible, "Finalizar compra" se desactiva y el resumen muestra "Revisa los productos marcados para poder continuar."

Carrito vacío (decisión del usuario: ilustración y frase representativa):

- Ilustración SVG en línea, de unos `176px` de alto: estantería vacía con un solo libro apoyado en `--primary`, una burbuja de diálogo (la del logo) con puntos suspensivos y dos destellos. Solo usa tokens (`--border`, `--muted`, `--card`, `--primary`, `--brand-ink`) y es decorativa (`aria-hidden`).
- Fondo de la tarjeta: trama de puntos en `--accent` que se desvanece hacia los bordes (como la trama de las portadas).
- Textos: "Tu carrito está vacío" y la frase "Toda gran colección empieza con un primer tomo."
- Botones "Ver novedades" (principal) y "Mi lista de deseos".
- No se muestran la barra de envío gratis, el resumen ni el número de productos; el contador de la cabecera se oculta.

### Cabecera y pie de la compra (`07-compra.html` y `08-pago.html`)

| Decisión | Motivo |
|---|---|
| Cabecera reducida: logo a la izquierda y pasos de la compra centrados. Sin buscador, navegación, deseos, carrito ni "Compra segura" | Nada saca al cliente de la compra (patrón habitual de *checkout*). Decisión del usuario: sin "Compra segura" |
| Pasos: Carrito · Envío · Pago. El paso actual va en `--foreground` con `aria-current="step"`; los terminados, con ✓ en `--accent` | Indica cuánto falta |
| Volver atrás desde los pasos | Los pasos terminados son enlaces a su página: en Envío, "Carrito" lleva a `/cart`; en Pago, "Carrito" lleva a `/cart` y "Envío" a `/checkout`. Subrayado en hover y `aria-label` ("Volver al carrito", "Volver a envío y revisión"). El paso actual y los siguientes no son enlaces. Cuando el pedido está pagado o expirado, ningún paso es enlace | Decisión del usuario: volver a la sección anterior tocando el paso |
| Volver con un pedido pendiente | **Se mantiene el pedido** y se puede retomar. Aparece un aviso "Tienes un pedido pendiente de pago" con el número y el tiempo que queda (cuenta atrás en vivo), y "Tus productos siguen apartados". En Carrito: el aviso lleva "Continuar al pago" sobre el carrito vacío. En Envío: la dirección y las líneas del pedido se muestran sin poder cambiarse ("Es la dirección del pedido #…"), sin "Editar carrito", y el botón del resumen lleva al pago con la nota "Quedan mm:ss para pagar este pedido" | Decisión del usuario: mantener el pedido. Crear el pedido vació el carrito y fijó la dirección; cancelarlo no devuelve los productos al carrito |
| Sin franja de envío gratis | Ya no aporta en la compra |
| Pie reducido de una línea: © y enlaces a envíos, devoluciones, términos y contacto. Queda pegado abajo aunque haya poco contenido | |

### Envío y revisión (`07-compra.html`, ruta `/checkout`)

Dos columnas: dirección y pedido a la izquierda, resumen a la derecha (`22rem`, fijo al hacer scroll). Requiere sesión iniciada.

| Bloque | Decisión | Motivo |
|---|---|---|
| Dirección de envío | Las direcciones guardadas son tarjetas de elección (opción única) en 2 columnas, con destinatario, calle y complemento, comuna y región, teléfono y "Editar". La predeterminada va primero, marcada y con la etiqueta "Predeterminada" | Elegir con un clic, sin escribir |
| Dirección nueva | Última tarjeta, a todo el ancho: "+ Agregar una dirección nueva". Al elegirla aparece el formulario debajo y el foco pasa a "Destinatario" | |
| Sin direcciones guardadas | No hay tarjetas: se muestra el formulario directamente | No hay nada que elegir |
| Formulario | Destinatario, teléfono ("Para coordinar la entrega"), región, comuna (se activa al elegir región), calle y número, depto./referencia (opcional) y código postal (opcional). Casillas "Guardar en mis direcciones" (marcada) y "Usar como dirección predeterminada" | Campos de `AddressRequest` y `ShippingAddress` |
| Región | Las 16 regiones con su nombre completo; se envía el código (`RM`, `BI`…) | |
| Errores | Al continuar se validan los obligatorios. El mensaje va bajo el campo en rojo, el borde pasa a `--destructive` y el foco va al primer error | |
| Tu pedido | Tarjeta con "Despacho a todo Chile · El número de seguimiento aparecerá en tu pedido cuando lo enviemos" (sin fecha estimada) y las líneas (portada pequeña, título, unidades y total). "Editar carrito" vuelve al carrito | Revisar antes de pagar, sin poder editar aquí |
| Resumen | Productos, envío y total. "Continuar al pago" y la nota "Guardamos tus productos durante 30 minutos para que completes el pago." | Crear el pedido descuenta el stock durante el plazo |
| Continuar | El botón pasa a "Creando tu pedido…" con un indicador giratorio y se desactiva. Envía `expectedTotal` con el total que ve el cliente | Evita pedidos duplicados |
| Precio cambiado | Si la API responde que el total cambió, aviso ámbar en el resumen: "Algunos precios cambiaron desde que abriste el carrito. Revisa el nuevo total antes de continuar." Las líneas afectadas muestran el precio anterior tachado | El cliente nunca paga algo distinto de lo que vio |

### Pago (`08-pago.html`, ruta `/checkout/:orderId/payment`)

Dos columnas: pago a la izquierda y "Tu pedido" a la derecha (líneas con `× N`, dirección de envío y totales). Título "Pago" con el número de pedido.

| Bloque | Decisión | Motivo |
|---|---|---|
| Cuenta atrás | Tarjeta "Tienes 29:41 para pagar" y "Si el plazo termina, cancelamos el pedido y los productos vuelven a la tienda." Se calcula con `paymentDeadline`. Con menos de 5 minutos pasa a ámbar | El plazo es real y conviene que se vea |
| Marcas de tarjeta | Logotipos oficiales a color (Visa 2021, Mastercard 2019 y American Express 2018), cada uno en una tarjeta blanca de `44×28px` con `--shadow-border`; la de American Express con su fondo azul `#016fd0`. Van como `<symbol>` SVG en línea, con `aria-label` con el nombre de la marca. La marca detectada aparece también dentro del campo del número | Decisión del usuario: logotipos oficiales, no texto |
| Formulario de tarjeta | "Tarjeta de crédito o débito". Número (se agrupa de 4 en 4, o 4-6-5 en Amex, y muestra la marca detectada), nombre como aparece en la tarjeta (en mayúsculas), vencimiento `MM/AA` y código de seguridad con ayuda | Menos errores al escribir |
| Botón | "Pagar $48.950" con candado, alto de `48px`, sin texto debajo | El importe exacto en el botón da confianza. Decisión del usuario: sin la nota sobre los datos de la tarjeta |
| Errores | Por campo, igual que en la dirección: número incompleto, nombre vacío, fecha pasada o mal escrita y código vacío | |
| Procesando | El formulario se sustituye por un indicador giratorio, "Estamos confirmando tu pago" y "Suele tardar unos segundos. No cierres ni recargues esta ventana." Se consulta `GET /orders/{id}` hasta que cambia | El cobro es asíncrono (llega por webhook) |
| Rechazado | Aviso rojo sobre el formulario: "No se pudo procesar el pago. Tu banco rechazó el cobro. Revisa los datos o prueba con otra tarjeta; no se hizo ningún cargo." El formulario sigue disponible y el foco vuelve al número | Se puede reintentar mientras no venza el plazo |
| Pagado | Pantalla centrada: círculo verde con ✓ (aparece con una escala breve), "Gracias por tu compra", número de pedido, aviso de correo y de despacho, tarjeta con plazo, total pagado y dirección, y botones "Ver mi pedido" y "Seguir comprando". Los tres pasos quedan con ✓ | |
| Expirado | Pantalla centrada: reloj en gris, "El plazo para pagar terminó", "Cancelamos el pedido #… y no se hizo ningún cargo. Los productos volvieron a la tienda: si aún los quieres, agrégalos de nuevo al carrito." Botones "Volver a la tienda" y "Ver mis pedidos" | Al crear el pedido el carrito quedó vacío, así que no se puede "volver al carrito" |
| Foco | En los resultados, el foco pasa al título para que los lectores de pantalla lo anuncien | |

Tarjetas de prueba: mientras el backend use la pasarela simulada (que imita a Mercado Pago), el resultado del pago depende de los últimos 4 dígitos del número: `0002` rechazado, `0003` pasarela no disponible, `0004` sin respuesta hasta que vence el plazo, `0005` aprobado con notificación doble y cualquier otro aprobado. Detalle en `docs/arquitectura-frontend.md`, "Pago con la pasarela simulada". Decisión del usuario.

Supuestos por confirmar: las marcas aceptadas (Visa, Mastercard y American Express) dependen de la pasarela real, que aún no está elegida.

### Acceso (`09-acceso.html`, rutas `/login`, `/register`, `/forgot-password` y `/reset-password?token=`)

Un solo prototipo con las cuatro pantallas (`?view=`). Cabecera solo con el logo (enlaza a la tienda) y pie de una línea con Términos, Privacidad, Ayuda y Contacto.

| Bloque | Decisión | Motivo |
|---|---|---|
| Maquetación | Una caja blanca centrada en la página (`28rem` de ancho máximo, relleno de `40px`, `rounded-2xl`, `--shadow-border`) con todo el contenido de la pantalla dentro, incluidos los enlaces "Crea tu cuenta" o "Inicia sesión" y las pantallas de resultado. Sin panel lateral | Decisión del usuario: página minimalista (se quitó el panel de marca) y una caja central que le da forma |
| Cambio entre entrar y registrarse | Por defecto se muestra iniciar sesión. El registro es un enlace bajo el botón: "¿Primera vez en Mangateca? Crea tu cuenta"; en el registro, "¿Ya tienes cuenta? Inicia sesión" | Decisión del usuario: sin control segmentado entre las dos pantallas |
| Iniciar sesión | Título "Iniciar sesión", sin subtítulo; correo, contraseña con "¿La olvidaste?" junto a la etiqueta y botón "Iniciar sesión" → "Entrando…". Debajo: "¿Primera vez en Mangateca? Crea tu cuenta" | Decisión del usuario: títulos de acceso estándar, sin texto que no aporta |
| Error al entrar | Aviso rojo sobre el formulario: "El correo o la contraseña no son correctos. Revísalos e inténtalo otra vez, o crea una contraseña nueva." Se vacía la contraseña y el foco vuelve a ella. El mismo mensaje sirve para cuenta bloqueada o deshabilitada | El backend responde igual en todos los casos para no revelar si el correo existe (spec 002, FR-009 y FR-010) |
| Vuelta a la compra | Con `/login?redirect=/checkout`, aviso verde: "Inicia sesión para finalizar tu compra. Los productos de tu carrito se suman a tu cuenta." Al entrar se vuelve a la página de origen | El carrito de visitante se fusiona con el de la cuenta (`docs/paginas-frontend.md`, T14) |
| Crear cuenta | Título "Crear cuenta", sin subtítulo; nombre (ayuda: "Así te saludaremos en la tienda y en los correos."), correo y contraseña. Botón "Crear cuenta" → "Creando tu cuenta…" y aceptación de Términos y Política de privacidad en una línea debajo. Al terminar inicia sesión y vuelve a la tienda | Spec 002, FR-001; tras registrarse se llama a `/auth/login` |
| Regla de la contraseña | Una sola regla visible bajo el campo: "Entre 8 y 64 caracteres. Puedes usar una frase que recuerdes." Su marca se pone verde al llegar a 8. Sin reglas de mayúsculas, números ni símbolos y sin medidor de fuerza | Spec 002, FR-003: no hay reglas de composición |
| Mostrar contraseña | Botón con ojo dentro del campo (`aria-pressed`, "Mostrar contraseña" / "Ocultar contraseña"). Sin campo "Repetir contraseña" | Mostrarla evita los errores que el campo repetido intenta cubrir, con un campo menos |
| Correo ya registrado | Error bajo el correo: "Ya hay una cuenta con este correo. Inicia sesión o recupera tu contraseña." con los dos enlaces | Es el único caso en que el backend dice que el correo existe (spec 002, FR-020) |
| Recuperar contraseña | Enlace "← Volver a iniciar sesión", "Recupera tu contraseña", correo y "Enviar enlace" | |
| Enlace enviado | Pantalla centrada con sobre: "Revisa tu correo. Si [correo] tiene una cuenta en Mangateca, te llegará un enlace para crear una contraseña nueva. Vence en 30 minutos." Botón "Volver a iniciar sesión" y "¿No llegó? Revisa la carpeta de spam o pídelo de nuevo." | Respuesta neutra: no revela si la cuenta existe (spec 012, FR-002); el enlace dura 30 minutos (FR-004) |
| Nueva contraseña | "Crea una contraseña nueva" con el correo de la cuenta, un solo campo con la misma regla y "Guardar contraseña" | Spec 012, FR-011 |
| Contraseña cambiada | ✓ verde, "Tu contraseña cambió. Ya puedes entrar con tu contraseña nueva. Por seguridad, cerramos la sesión en todos tus dispositivos." y botón "Iniciar sesión". No entra sola | Spec 012, FR-014 y FR-015 |
| Enlace no válido | Icono de enlace roto en gris, "Este enlace ya no sirve. Los enlaces para cambiar la contraseña vencen a los 30 minutos y se pueden usar una sola vez. Pide uno nuevo y úsalo desde el último correo que te llegue." Botones "Pedir un enlace nuevo" y "Volver a iniciar sesión" | Un único mensaje para vencido, usado o invalidado (spec 012, FR-005 y FR-010) |
| Errores de campo | Bajo cada campo y en rojo, como en la compra: "Escribe tu nombre.", "Escribe un correo válido, por ejemplo nombre@correo.cl.", "Escribe tu contraseña." y "Usa al menos 8 caracteres." El foco va al primer campo con error | |
| Autocompletado | `autocomplete` `email`, `current-password` y `new-password`; en la nueva contraseña, un campo oculto `username` con el correo | Los gestores de contraseñas guardan y rellenan bien |
| Transición | Al cambiar de pantalla el contenido aparece con un fundido y desplazamiento de `8px` (300 ms); en los resultados el foco pasa al título | |

### Mi cuenta (`10-mi-cuenta.html`, rutas `/account`, `/account/orders`, `/account/orders/:id`, `/account/profile`, `/account/addresses`, `/account/wishlist` y `/account/reviews`)

Un prototipo con siete pantallas (`?view=`). Lleva la cabecera y el pie completos de la tienda: el cliente sigue comprando desde aquí.

| Bloque | Decisión | Motivo |
|---|---|---|
| Maquetación | Menú lateral de `14rem`, fijo al hacer scroll, y contenido a la derecha | Patrón conocido para las secciones de una cuenta |
| Menú lateral | Nombre y correo arriba; enlaces con icono: Resumen, Mis pedidos, Datos personales, Direcciones, Lista de deseos, Mis reseñas. Sin "Avisos de reposición": decisión del usuario, esos avisos llegan por correo o notificación, no como sección de la cuenta. Debajo de una línea, "Cerrar sesión". El activo va en blanco con `--shadow-border` | |
| Resumen | "Hola, Camila" y tres bloques: **Último pedido** (número, estado, fecha, productos y total, con "Pagar $…" si está pendiente o "Ver detalle" si no, y "Ver todos"); **¿Qué te parecieron?** (productos de pedidos entregados sin reseña, con "Escribir reseña", que abre el formulario en Mis reseñas, y el enlace "Mis reseñas"; el bloque no aparece si no queda nada por reseñar) | Lo que el cliente suele venir a hacer: pagar, seguir un pedido y reseñar. Decisión del usuario: sin bloque de productos repuestos |
| Mis pedidos | Filtros en píldoras: Todos, Pendientes de pago, Pagados, Enviados, Entregados y Cancelados (la activa en negro). Lista en una tarjeta, una fila por pedido: "Pedido #…", fecha y número de productos, estado, total y flecha; toda la fila es un enlace. El pendiente añade "Págalo antes de las 18:52" en ámbar | `GET /orders?status=`; el resumen no trae líneas, así que la fila no lleva portadas |
| Estados del pedido | Etiquetas redondeadas: Pendiente de pago (ámbar), Pagado (`--accent`), Enviado (azul suave), Entregado (`--primary`) y Cancelado (gris) | Se distinguen de un vistazo sin depender solo del color: siempre llevan texto |
| Sin pedidos | Filtro sin resultados: "No tienes pedidos con este estado." Sin ningún pedido: "Aún no tienes pedidos", "Cuando compres algo, lo verás aquí." y "Ver novedades", sin filtros | |
| Detalle | "← Mis pedidos", "Pedido #…" con su estado y "Realizado el …". Dos columnas: a la izquierda avisos, seguimiento, envío y productos; a la derecha totales (con "Pagado con tarjeta el …"), "Envío a" con la dirección en cuatro líneas, acciones y "¿Necesitas ayuda con este pedido?" | |
| Seguimiento | Tres pasos (Pagado, Enviado, Entregado) con su fecha, unidos por una línea que se vuelve verde al avanzar. Si aún no se entrega, el último paso muestra el plazo estimado. No aparece en pendientes ni cancelados | Fechas de `statusHistory` |
| Envío | Tarjeta con el transportista, el número de seguimiento con botón para copiarlo y "Seguir envío ↗" (abre la web del transportista en otra pestaña) | `shipment.carrierName`, `trackingNumber` y `trackingUrl` (spec 029) |
| Productos | Portada, título (enlace a la ficha), "2 × $8.990" y subtotal. En pedidos entregados, "Escribir reseña" bajo cada producto (abre el formulario en Mis reseñas) | |
| Pendiente de pago | Aviso ámbar: "Tienes 23:10 para pagar. Si el plazo termina, cancelamos el pedido." con "Pagar $48.950" (lleva al pago). Abajo a la derecha, "Cancelar pedido" como botón discreto | Pagar es lo principal; cancelar queda disponible pero sin competir |
| Cancelar pedido | Diálogo: "¿Cancelar el pedido #3B74B152?", "Los productos vuelven a la tienda y no se hace ningún cargo. No se puede deshacer." Botones "Volver" (con el foco) y "Cancelar pedido" en rojo. Al confirmar, el pedido pasa a cancelado | El cliente solo puede cancelar pedidos pendientes de pago (`PUT /orders/{id}/status`) |
| Cancelado | Aviso gris según el motivo: "Se canceló el … porque terminó el plazo para pagar.", "Cancelaste este pedido …" o "Cancelamos este pedido el …". Debajo: "No se hizo ningún cargo y los productos volvieron a la tienda." o, si hubo reembolso, "Te devolvimos $… a tu tarjeta el … Puede tardar unos días en verse en tu estado de cuenta." | `cancellationReason` (`EXPIRED`, `CUSTOMER`, `ADMIN`) y `refund` |
| Entregado | Botón "Solicitar devolución" bajo la dirección mientras queden unidades por devolver y no hayan pasado 10 días desde la entrega. Abre el modal de devolución (abajo). Prototipo: `?view=order&id=10455&return=open` | `POST /orders/{orderId}/return-requests` |
| Datos personales | Tres tarjetas, de `42rem` de ancho máximo. **Tus datos:** nombre y teléfono (opcional) editables; el correo se muestra como texto con "El correo de la cuenta no se puede cambiar." "Guardar cambios" está desactivado hasta que algo cambia y, al guardar, muestra "Cambios guardados". **Contraseña:** actual y nueva (con ojo y la regla "Entre 8 y 64 caracteres."), botón "Cambiar contraseña" y la nota "Al cambiarla, cerraremos tu sesión en todos tus dispositivos, también en este." Al terminar lleva a iniciar sesión con el aviso "Cambiaste tu contraseña. Inicia sesión de nuevo con la contraseña nueva." **Correos:** interruptor "Avisarme cuando vuelva un producto de mi lista de deseos" | Spec 009: el correo no se edita (FR-004), teléfono `+` y 8 a 15 dígitos (FR-003), la nueva distinta de la actual (FR-017) y cambiarla cierra todas las sesiones (FR-018). La preferencia es `restock-email-preference` |
| Errores en datos personales | "Escribe tu nombre.", "Usa el formato +56 9 1234 5678.", "Escribe tu contraseña actual.", "Usa al menos 8 caracteres.", "La contraseña nueva debe ser distinta de la actual." y "La contraseña actual no es correcta." | |
| Direcciones | "Direcciones" con "+ Agregar dirección" a la derecha. Tarjetas en dos columnas, la predeterminada primero con su etiqueta: destinatario, calle, comuna y región, teléfono y las acciones "Editar", "Eliminar" y "Usar como predeterminada" (esta última solo en las demás) | Spec 009, FR-009 a FR-012 |
| Agregar o editar dirección | Diálogo con los mismos campos que en la compra (destinatario, teléfono, región, comuna, calle y número, depto. y código postal) y "Usar como dirección predeterminada". La primera dirección es predeterminada por fuerza; en la predeterminada la casilla queda marcada y bloqueada. Botones "Cancelar" y "Guardar dirección"; aviso "Dirección guardada." o "Dirección actualizada." | |
| Eliminar dirección | Diálogo "¿Eliminar esta dirección?" con la calle y la comuna, "Los pedidos que ya hiciste no cambian." y, si es la predeterminada, "La dirección más reciente pasará a ser la predeterminada." Botones "Volver" y "Eliminar" en rojo | Spec 009, FR-011 y FR-014 |
| Límite de direcciones | Con 10 direcciones, "Agregar dirección" se desactiva y debajo aparece "Puedes guardar hasta 10 direcciones. Elimina una para agregar otra." | Spec 009, FR-008 |
| Sin direcciones | "Aún no tienes direcciones", "Guárdalas aquí para elegirlas rápido al comprar." y "Agregar dirección" | |
| Lista de deseos | "Lista de deseos" con el número de productos al lado. Cuadrícula de 5 columnas: portada con una ✕ para quitar (siempre visible), título, precio (en oferta, el rebajado y el anterior tachado, como en el catálogo) y "Añadir al carrito". Agotado: portada atenuada, precio en gris, "Agotado" y "Te avisaremos cuando vuelva". Retirado: "Ya no está a la venta" | Spec 024: solo se dice si está disponible, nunca el stock (FR-007) |
| Quitar de la lista | Desaparece al momento y sale un aviso abajo a la derecha "Quitaste Dandadan 9." con "Deshacer" durante 5 segundos | Igual que en el carrito |
| Mis reseñas | Columna de `48rem` de ancho máximo con dos bloques. **Pendientes de reseñar** ("Productos que ya recibiste."): una tarjeta con una fila por producto: portada, título, "Recibido el …" y "Escribir reseña"; desaparece si no queda ninguno. **Tus reseñas** con el número al lado: una fila por reseña, de la más reciente a la más antigua: portada, título (enlace a la ficha), estrellas, fecha, "Editada el …" si se editó, título si lo tiene, comentario y las acciones "Editar" y "Borrar" como enlaces | `GET /users/me/reviewable-products` (FR-023) y `GET /users/me/reviews` (FR-010). Las estrellas se ven aquí porque son la propia reseña del cliente, no una tarjeta de catálogo |
| Escribir o editar reseña | Diálogo con la portada y el título del producto. **Calificación**: cinco estrellas grandes (radios; vacías con contorno gris, llenas en `--star`) con el texto al lado: "Muy malo", "Malo", "Normal", "Bueno" o "Excelente" ("Elige de 1 a 5" sin elegir); al pasar el cursor se previsualiza. **Título (opcional)**, de hasta 100 caracteres, con el ejemplo "Resúmelo en una frase". **Comentario (opcional)** con contador "0 / 2000" y el ejemplo "¿Qué te gustó? ¿Lo recomendarías?". Nota: "Se publica al instante en la ficha del producto, con tu nombre." Botones "Cancelar" y "Publicar reseña" ("Guardar cambios" al editar), con "Publicando…" o "Guardando…" mientras se envía. Sin estrellas: "Elige de 1 a 5 estrellas." Al terminar: aviso "Publicamos tu reseña de Saga 11." o "Guardamos los cambios de tu reseña.", y el producto pasa de Pendientes a Tus reseñas | Spec 023: calificación 1 a 5 obligatoria y comentario opcional de hasta 2000 caracteres (FR-005); se publica de inmediato (FR-006); editar guarda la fecha de edición (FR-008). El título es opcional (`title`, hasta 100 caracteres; API 1.3.1) |
| Reseña oculta | Etiqueta gris "Oculta", portada atenuada y debajo del comentario un aviso gris: "Ocultamos esta reseña y no se muestra en la tienda. Motivo: …" y "Una reseña oculta no se puede editar. Si quieres, bórrala y escribe una nueva." Solo ofrece "Borrar" | Spec 023: el autor ve el motivo (FR-010), no puede editarla (FR-008) y sí borrarla (FR-009) |
| Borrar reseña | Diálogo "¿Borrar tu reseña de Frieren 10?", "Se borra para siempre. Si quieres, podrás escribir una nueva más adelante." Botones "Volver" (con el foco) y "Borrar reseña" en rojo. Aviso "Borramos tu reseña." y el producto vuelve a Pendientes de reseñar | Borrado definitivo (FR-009): por eso confirma con diálogo en vez de "Deshacer" |
| Sin reseñas | Sin pendientes ni reseñas: "Aún no tienes reseñas", "Cuando recibas un pedido, podrás contar aquí qué te pareció." y "Ver mis pedidos". Con pendientes pero sin reseñas: "Aún no escribiste ninguna reseña." | |
| Lista vacía | "Tu lista de deseos está vacía", "Toca el corazón de un producto para guardarlo aquí." y "Explorar el catálogo" | |
| Solicitar devolución | Modal (decisión del usuario: igual que el de contacto, sin salir del pedido), de `34rem`. Título "Solicitar devolución" y debajo "Pedido #… · Puedes pedirla hasta el **16 de nov.**, 10 días después de la entrega." **¿Qué quieres devolver?**: lista con una casilla por producto (portada pequeña y título); con más de una unidad, un selector "N de N" que se activa al marcar la casilla y empieza en el total; con una, "1 unidad". Solo aparecen las unidades que no están ya en otra solicitud. **Motivo**: cuatro opciones en dos columnas: "Llegó dañado", "No es lo que pedí", "No es como se describía" y "Cambié de opinión". **Comentario (opcional)** de 3 líneas, contador "0 / 1.000" y el ejemplo "Cuéntanos qué pasó. Si llegó dañado, describe el daño." Botones "Cancelar" y "Enviar solicitud" → "Enviando…" | `POST /orders/{orderId}/return-requests` con `lines` (`orderLineId`, `quantity`), `reason` (`DAMAGED`, `WRONG_ITEM`, `NOT_AS_DESCRIBED`, `CHANGED_MIND`) y `comment` (hasta 1.000 caracteres) |
| Errores de la devolución | Bajo la lista: "Elige al menos un producto."; bajo el motivo: "Elige un motivo." El foco va al primer grupo con error. Los errores de la API, con los textos de `docs/errores-frontend.md`, "Devoluciones" | |
| Cerrar sin perder lo elegido | Con algo marcado o escrito, "Cancelar" y `Esc` no cierran: la fila de botones cambia a "¿Descartar tu solicitud?" con "Seguir escribiendo" y "Descartar" en rojo, como el modal de contacto | |
| Devolución enviada | El modal se cierra, aviso "Enviamos tu solicitud de devolución." y aparece en el pedido, sobre el seguimiento, la tarjeta "Devolución solicitada" (recibe el foco) con la etiqueta ámbar "En revisión", "Enviada … · motivo", los productos con `× N` y "La revisamos y aquí verás si la aceptamos y cuándo te devolvemos el dinero." El botón "Solicitar devolución" desaparece cuando ya no quedan unidades por devolver | `returnRequests` de `OrderDetailResponse` |
| Estados de la devolución | Etiqueta según `status`: `PENDING` "En revisión" (ámbar), `ACCEPTED` "Aceptada" (verde), `REJECTED` "Rechazada" (gris, con el comentario del administrador debajo), `REFUNDED` "Reembolsada" (verde, con importe y fecha) y `REFUND_FAILED` "Reembolso en proceso" (ámbar: el cliente no ve el fallo, el administrador lo reintenta). El prototipo solo muestra "En revisión" | `ReturnRequestResponse` |

Supuestos por confirmar:
- La portada de cada línea de pedido sale de `OrderLineResponse.coverUrl` (API 1.3.2; `null` si el producto ya no existe: se muestra el recuadro sin portada).
- La lista de deseos muestra el precio de oferta y el anterior tachado, como el catálogo, con `WishlistItemResponse.offer` (API 1.3.2).
- Los avisos de reposición se envían por correo (spec 012, FR-030; la spec 024 también los guarda como lista dentro de la tienda, que no usamos); el enlace "Avisos de reposición" se quitó también del pie de todas las páginas. La preferencia de recibirlos está en Datos personales → Correos.
- Sin fecha estimada de entrega: `ShipmentResponse` solo trae transportista, número y enlace de seguimiento y fecha de envío. El paso "Entregado" del seguimiento queda sin fecha hasta la entrega; tampoco hay plazo en la ficha ni en la compra.

### Series (`11-series.html`, rutas `/series` y `/series/:id`)

Un prototipo con dos pantallas (`?view=`), con la cabecera y el pie completos. El pie de la tienda suma el enlace "Series" en "Tienda"; la cabecera no cambia para no recargarla.

| Bloque | Decisión | Motivo |
|---|---|---|
| Índice: encabezado | Ruta "Inicio › Series", "Series" y "Sagas y colecciones de manga, cómics y libros, tomo a tomo." | Igual que el catálogo |
| Índice: filtro | Píldoras Todas, Manga, Cómics y Libros (la activa en negro) y, a la derecha, "24 series" | Mismo componente que los filtros de Mis pedidos |
| Índice alfabético | Barra con las letras de la A a la Z (con Ñ), fija arriba al hacer scroll. Las letras sin series quedan en gris y no se pueden pulsar. Cada letra lleva a su grupo | Encontrar una serie rápido en una lista larga |
| Índice: grupos | Letra grande con una línea debajo y la cuadrícula de 6 columnas de esa letra. Las series que empiezan con número o símbolo van en "#". Los acentos no cuentan (Astérix va en la A) | |
| Tarjeta de serie | Portada del tomo 1 con dos portadas más oscuras detrás, como una pila; al pasar el cursor, la pila se abre un poco. Debajo, el nombre y "Manga · 41 tomos" ("volúmenes" en cómics y "libros" en libros). Sin editorial sobre la portada | Se distingue de un vistazo de la tarjeta de un producto. Las portadas de atrás se oscurecen con `color-mix`, sin filtros CSS |
| Ficha: encabezado | Ruta "Inicio › Series › Berserk". Pila de portadas a la izquierda; a la derecha, "MANGA · SEINEN", el nombre (`h1` de `36px`), "De Kentaro Miura · Edición de Panini" (enlaces a autor y editorial) y la descripción en tres líneas con "Leer más" | Mismo orden que la ficha de producto |
| Ficha: datos | "Publicados: 41 tomos" y, si hay uno anunciado, "Próximo: Tomo 42, el 12 de dic." | Lo que un coleccionista quiere saber primero |
| Ficha: acciones | "Empezar por el tomo 1" (botón principal) y el enlace "Ver el último tomo" | Lectores nuevos y lectores al día |
| Ficha: tomos | "Tomos" con el interruptor "Solo disponibles" y el orden "Del primero al último" o "Del último al primero". Cuadrícula de 6 columnas con la tarjeta del catálogo, sin el autor (ya está arriba). Se cargan 18 y "Ver 18 tomos más" suma los siguientes; el foco pasa al primero nuevo | `GET /series/{id}/volumes`, paginado |
| Tomo agotado | Etiqueta "Agotado", precio tachado y "Avisarme" | Igual que en el catálogo |
| Próximo tomo | Etiqueta "Próximamente", "Sale el 12 de dic." en verde y "Avisarme"; al pulsarlo cambia a "Te avisaremos". "Solo disponibles" lo oculta | Sin preventa (decisión del usuario) |
| Sin tomos disponibles | "No hay tomos disponibles en este momento." | |

Supuestos por confirmar:
- `SeriesResponse` trae tipo, géneros, autores, editorial, número de tomos, portada del primero y próximo lanzamiento; `type`, `publisher`, `coverUrl` y `nextVolume` pueden venir `null` (sin tipo, sin editorial, recuadro sin portada y sin "Próximo tomo"). Filtros `type`, `genreId`, `authorId`, `publisherId` y `q` en `GET /series`; tomos con `available` y `sort=volumeNumber,asc|desc` (API 1.3.1).
- El próximo tomo sale de `nextVolume` (`volumeNumber` y `publicationDate`); si viene `null`, no se muestra.

### Autor y editorial (`12-autor-editorial.html`, rutas `/authors/:id` y `/publishers/:id`)

Un prototipo con dos pantallas (`?view=author` y `?view=publisher`) que comparten la misma plantilla. Las enlazan los autores y la editorial de la ficha de producto y de la ficha de serie.

| Bloque | Decisión | Motivo |
|---|---|---|
| Ruta | "Inicio › Neil Gaiman" | No hay índice de autores ni de editoriales |
| Encabezado | Imagen de `8rem` a la izquierda: la foto del autor en un círculo o el logo de la editorial en un cuadrado blanco con sombra. Sin imagen, las iniciales (en el autor, sobre `--accent`). A la derecha, "AUTOR" o "EDITORIAL", el nombre (`h1` de `36px`) y la biografía o descripción en tres líneas, con "Leer más" solo si el texto se corta | Misma jerarquía que la ficha de serie |
| Series | "Series" con hasta 6 tarjetas de serie (la pila de portadas del índice de series) y "Ver las 7" si hay más. No aparece si no tiene series | Lo primero que busca quien sigue a un autor o una editorial |
| Todos los títulos | Píldoras de tipo solo con los tipos que tiene (Gaiman: Todos, Cómics y Libros; no aparecen si hay uno solo), el número de títulos y "Ordenar por" con las opciones del catálogo salvo Relevancia. Cuadrícula de 6 columnas con la tarjeta del catálogo y paginación de 24 | Es la plantilla del catálogo con `authorId` o `publisherId`, sin la columna de filtros: aquí sobra |
| Tarjeta | Igual que en el catálogo. En la página de un autor no repite el nombre del autor | |
| Cambiar de página | Vuelve al título "Todos los títulos" y le pasa el foco | |

Supuestos por confirmar:
- `GET /authors/{id}` y `GET /publishers/{id}` traen `biography`, `imageUrl` y `publishedTitleCount`; sus series salen de `GET /series?authorId=` o `?publisherId=` (API 1.3.1).

### Contacto (`13-contacto.html`, ruta `/contact`)

Página de la tienda con la cabecera y el pie completos. Una sola columna centrada (`36rem`) con el título, una línea de introducción y el formulario dentro de una caja blanca (`rounded-2xl`, `--shadow-border`, relleno de `32px`). Sin datos de la empresa, mapa ni panel lateral. La enlaza "Contacto" en el pie de todos los prototipos.

| Bloque | Decisión | Motivo |
|---|---|---|
| Ruta | "Inicio › Contacto" | |
| Introducción | "Contacto" (`h1` de `32px`) y "Escríbenos y te responderemos por correo. Para envíos y devoluciones, quizá ya esté en Ayuda." con el enlace a Ayuda (T30) | Una sola línea que desvía las preguntas que ya tienen respuesta, sin una lista de preguntas frecuentes en la página |
| Nombre y correo | En dos columnas. Bajo el correo: "Aquí te llegará la respuesta." Con la sesión iniciada vienen rellenos con los datos de la cuenta y se pueden cambiar | La respuesta llega por correo; no hay bandeja de mensajes en la cuenta |
| Asunto | Lista con "Elige un tema": Un pedido que hice, Envíos y entregas, Devoluciones y cambios, Un producto o su disponibilidad, Mi cuenta y Otro tema | Una lista fija ordena los mensajes en la administración mejor que un asunto libre |
| N.º de pedido (opcional) | Solo aparece con los tres temas de pedido, desplegándose bajo el asunto (300 ms). Visitante: sin campo, solo la ayuda "Si es sobre un pedido, escribe su número en el mensaje. Está en el correo de confirmación de tu compra." (la API ignora `orderId` sin sesión). Con la sesión iniciada: lista de sus últimos pedidos ("Pedido #3B74B152 · 16 de nov.") con "Ninguno en particular" y la ayuda "Tus últimos pedidos. Si es otro, indícalo en el mensaje." | El número solo sirve cuando el mensaje es sobre un pedido; elegirlo de una lista evita errores de tecleo |
| Enlace con pedido | `/contact?order=<id>` (requiere sesión) abre la página con "Un pedido que hice" y ese pedido elegidos | Para enlaces desde los correos del pedido; dentro de la tienda se usa el modal (abajo) |
| Mensaje | Área de texto de 6 líneas, "Cuéntanos qué pasó o qué necesitas.", contador "0 / 2.000" junto a la etiqueta y máximo de 2.000 caracteres | Mismo patrón que el comentario de la reseña |
| Enviar | Botón principal a todo el ancho "Enviar mensaje" → "Enviando…" (desactivado). Debajo: "Usamos tus datos solo para responderte. Política de privacidad" | |
| Errores de campo | Bajo cada campo y en rojo: "Escribe tu nombre.", "Escribe un correo válido, por ejemplo nombre@correo.cl.", "Elige un tema." y "Escribe tu mensaje." El foco va al primer campo con error; el error se borra al escribir | Los mismos textos que en Acceso |
| Error al enviar | Aviso rojo sobre el formulario: "No pudimos enviar tu mensaje. Lo que escribiste sigue aquí: inténtalo otra vez en unos minutos." No se borra nada | |
| Mensaje enviado | La caja cambia a ✓ verde, "Recibimos tu mensaje" (recibe el foco), "Te responderemos a [correo]. Si no ves nuestra respuesta, revisa la carpeta de spam.", botón "Volver a la tienda" y enlace "Escribir otro mensaje". Sin plazo de respuesta | No hay un plazo de atención definido |
| Antispam | Campo trampa oculto (`website`) que una persona no ve ni alcanza con el teclado. Sin captcha | No añade pasos al formulario; el backend descarta los envíos que lo traen y limita los envíos por IP |
| Transición | El formulario, los avisos y la confirmación aparecen con un fundido y desplazamiento de `8px` (300 ms) | Igual que en Acceso |

#### Modal de contacto (`contact-modal.js`)

La página `/contact` sigue existiendo para los enlaces del pie, Ayuda y los correos. Donde el contexto ya se conoce, el mismo formulario se abre en un modal para que el cliente no deje la página. Decisión del usuario: modal para no perder la atención, manteniendo la página para los enlaces.

| Bloque | Decisión | Motivo |
|---|---|---|
| Dónde se abre | Detalle del pedido (`10-mi-cuenta.html`): "¿Necesitas ayuda con este pedido? Escríbenos" bajo la columna lateral. Ficha de producto (`05-producto.html`): "¿Tienes una pregunta sobre este producto?" bajo la caja de compra. Ambos son enlaces discretos en gris | Son los dos momentos con contexto; el tema y la referencia ya están claros |
| Encabezado | "Escríbenos" y "Sobre el pedido #6F1276B7" (icono de caja sobre `--accent`) o "Sobre Frieren 11" (portada pequeña) | El cliente ve sobre qué escribe |
| Campos | Sin asunto ni número de pedido: los fija el contexto (`ORDER` + `orderId` o `PRODUCT` + `productId`). Con la sesión iniciada solo el mensaje, con "Te responderemos a camila@ejemplo.cl." debajo; sin sesión, también nombre y correo. Mensaje de 5 líneas con contador de 2.000 | Un modal es para tareas cortas: solo lo que falta |
| Textos de ayuda | Pedido: "Cuéntanos qué pasó con tu pedido." Producto: "¿Qué quieres saber de este producto?" | |
| Botones | "Cancelar" y "Enviar mensaje" → "Enviando…", alineados a la derecha como los demás modales | |
| Cerrar sin perder lo escrito | Con texto en el mensaje, "Cancelar" y `Esc` no cierran: la fila de botones cambia a "¿Descartar tu mensaje?" con "Seguir escribiendo" (recibe el foco) y "Descartar" en rojo. Un clic fuera del modal no lo cierra | El riesgo de un formulario en modal es perder el texto por un cierre accidental |
| Errores | Los mismos textos que la página; el error de envío aparece como aviso rojo bajo el encabezado y no borra nada | |
| Enviado | El modal cambia a ✓ verde, "Recibimos tu mensaje", "Te responderemos a [correo]. Si no ves nuestra respuesta, revisa la carpeta de spam." y "Cerrar". Al cerrar, el foco vuelve al enlace que lo abrió | |
| Forma | `32rem` de ancho, `rounded-2xl`, `--shadow-lift`, fondo oscurecido y entrada con escala de `0.96` (200 ms), como los modales de Mi cuenta | |

Supuestos por confirmar:
- Plazo de respuesta: sin definir, por eso no se muestra.
- `POST /contact-messages` (API 1.3.1): `name`, `email`, `subject` (los seis temas), `message`, `orderId` y `productId` opcionales y el campo trampa `website`. `orderId` es el UUID del pedido y **solo cuenta con sesión** (sin sesión se ignora): por eso el visitante no tiene campo de pedido y escribe el número en el mensaje. `productId` inexistente → 400. Límite de 5 envíos por hora por IP: un 429 muestra el aviso "Enviaste varios mensajes seguidos. Inténtalo de nuevo en una hora."

### Ayuda (`14-ayuda.html`, rutas `/help/shipping`, `/help/returns`, `/help/faq`, `/help/terms` y `/help/privacy`)

Contenido estático con la cabecera y el pie de la tienda. Un prototipo con los cinco temas (`?topic=`). Los enlaces del pie (Envíos y entregas, Devoluciones, Privacidad, Cookies y Términos), los de Acceso y el de la página de contacto llevan a su tema.

| Bloque | Decisión | Motivo |
|---|---|---|
| Ruta | "Inicio › Ayuda › Envíos y entregas". "Ayuda" lleva a Envíos | No hay índice de ayuda: con cinco temas basta la navegación lateral |
| Navegación | Columna izquierda de `14rem`, fija al desplazar, con "Ayuda" y los cinco temas con icono: Envíos y entregas, Devoluciones, Preguntas frecuentes, Términos y condiciones, y Privacidad y cookies. El tema actual, en blanco con sombra (`aria-current`) | El mismo enlace lateral que Mi cuenta |
| Contenido | Columna de `42rem` como máximo: título (`h1` de `32px`), una línea de introducción y el texto en secciones con `h2` de `18px`, párrafos de `15px` con interlineado `1.7` en gris y lo importante en negrita negra. Los enlaces van subrayados | Ancho de lectura cómodo para texto largo |
| Envíos | Tres datos arriba en una tarjeta (Envío $3.990, Gratis desde $50.000, Cobertura Todo Chile) y luego Costo del envío, Cuándo llega, Seguir tu pedido (pasos numerados) y Cambiar la dirección. Sin fecha estimada (la API no la tiene): el plazo depende de la comuna y se sigue con el número de seguimiento | Las cifras que más se buscan, a la vista; los plazos dependen de la dirección |
| Devoluciones | Si llegó dañado o no es el que pediste, Cómo pedir una devolución (desde el detalle del pedido), Reembolsos y Cancelar antes del pago (30 minutos) | La política de devoluciones aún no está definida |
| Preguntas frecuentes | Grupos (Pedidos y pago, Envíos, Productos, Mi cuenta) con preguntas en acordeón dentro de una tarjeta blanca: la pregunta en negrita y una flecha que gira al abrir. Varias pueden estar abiertas a la vez | Se recorren las preguntas sin leer todas las respuestas |
| Términos y privacidad | Fecha "Actualizado el 16 de noviembre de 2026" bajo la introducción. Cookies es una sección de Privacidad (`/help/privacy#cookies`); un enlace con `#` lleva directo a su sección | |
| Texto provisional | En Devoluciones, Términos y Privacidad, una etiqueta ámbar "Texto provisional" junto al título. Solo existe en el prototipo | Esos textos los tiene que escribir o revisar el negocio (y un asesor legal en los términos y la privacidad) |
| Cierre | "¿No encontraste lo que buscabas? Escríbenos" bajo una línea, con enlace a la página de contacto | Ayuda es uno de los enlaces que van a la página y no al modal |

### Boletín (baja y confirmación) y errores (`15-mensajes.html`, rutas `/newsletter/unsubscribe?token=` y `/newsletter/confirm?token=`, la página 404 y el error genérico)

Un prototipo con una plantilla de mensaje (`?view=`), con la cabecera y el pie de la tienda para que se pueda seguir navegando o buscar. Columna centrada de `28rem` con un icono de `56px` en un círculo, título (`24px`), una o dos frases y los botones centrados. Sin caja alrededor.

| Pantalla | Decisión | Motivo |
|---|---|---|
| Baja del boletín | Sobre en `--accent`, "¿Darte de baja del boletín?" y "Dejaremos de enviarte el boletín. Seguirás recibiendo los correos de tus pedidos y los avisos que pediste con Avisarme." Botones "Darme de baja" → "Dándote de baja…" y "Seguir suscrito" (vuelve a la tienda) | El enlace del correo no da de baja por sí solo: los filtros de correo abren los enlaces y darían de baja sin querer. Sin correo: `POST /newsletter-unsubscriptions` no lo devuelve |
| Baja hecha | ✓ verde, "Te diste de baja", "Ya no te enviaremos el boletín. Puede llegarte alguno que ya estaba en camino.", "Volver a la tienda" y "¿Fue un error? Suscríbete otra vez" (lleva al formulario del inicio) | La API responde siempre 204, coincida o no el enlace, y borra el correo: no hay "enlace no válido" ni re-suscripción con el mismo enlace |
| Suscripción confirmada | `?view=confirm`. ✓ verde, "Suscripción confirmada" y "Te enviaremos las novedades cada viernes. Puedes darte de baja cuando quieras desde el enlace de cualquier boletín." con "Volver a la tienda" | Doble confirmación: `POST /newsletter-subscription-confirmations` con el token del enlace |
| Enlace de confirmación no válido | `?view=confirm&state=invalid`. Enlace roto en gris, "Este enlace ya no sirve" y "Puede que ya lo hayas usado, que tenga más de 7 días o que esté incompleto. Vuelve a suscribirte y te enviaremos uno nuevo." con "Suscribirme otra vez" y "Volver a la tienda" | La API responde el mismo 404 `newsletter-link-invalid` para enlaces desconocidos, usados o vencidos |
| 404 | Libro en `--accent`, "Error 404" en gris pequeño sobre el título "No encontramos esta página", "Puede que la dirección esté mal escrita o que la página ya no exista. Busca lo que querías arriba o sigue desde el inicio." Botones "Ir al inicio" y "Ver novedades". La respuesta HTTP es 404 | El buscador de la cabecera ya está a la vista: no se repite |
| Error genérico | Triángulo ámbar, "Algo salió mal", "No pudimos cargar esta página. Inténtalo otra vez en unos minutos; si sigue pasando, escríbenos." Botones "Reintentar" → "Reintentando…" e "Ir al inicio", y el enlace "Escríbenos". Se muestra en el lugar de la página que falló, sin cambiar la dirección | Reintentar recarga la misma dirección |
| Sesión caducada | No es una página: al caducar la sesión se lleva a `/login?redirect=<origen>` con el aviso verde "Tu sesión terminó. Por seguridad, la cerramos tras un tiempo sin actividad. Inicia sesión para seguir donde estabas." Al entrar vuelve a la página de origen (`09-acceso.html?state=expired`) | Una pantalla intermedia añadiría un paso antes de iniciar sesión; es el mismo patrón que la vuelta a la compra |
| Transición | El contenido aparece con un fundido y desplazamiento de `8px` y el icono con una escala de `0.6` a `1` (500 ms). Al cambiar de estado el foco pasa al título | Igual que los resultados de Acceso |

### Administración: estructura común (`16-admin-panel.html`, rutas bajo `/admin`)

Solo para el rol `ADMIN`, en el mismo frontend. Mismos tokens, tipografía y componentes que la tienda, con más densidad: textos de `13–14px`, filas de tabla bajas y tarjetas blancas con `--shadow-border` sobre el fondo gris.

| Bloque | Decisión | Motivo |
|---|---|---|
| Navegación | Columna izquierda de `15rem`, blanca, con borde derecho y fija en toda la altura. Arriba el logo, "Mangateca" y la etiqueta gris "Admin". Grupos en mayúsculas pequeñas: Panel; Catálogo (Productos, Inventario, Series, Clasificaciones, Colecciones); Ventas (Pedidos, Devoluciones); Clientes (Usuarios, Reseñas, Mensajes, Boletín); Sistema (Auditoría). La página actual, sobre `--muted` | Dieciséis páginas caben agrupadas por tarea sin menús desplegables |
| Contadores | Círculo negro con el número en Pedidos (pagados por enviar), Devoluciones (solicitudes pendientes) y Mensajes (sin atender) | Lo que espera una acción, a la vista desde cualquier página |
| Pie de la navegación | "Ver la tienda ↗" y la cuenta: iniciales sobre `--accent`, nombre, correo y botón para cerrar sesión | Sin cabecera superior: el título de cada página encabeza el contenido |
| Contenido | Relleno de `40px`, título `h1` de `28px` y, a su derecha, los controles de la página | |

### Panel (`16-admin-panel.html`, ruta `/admin`, A1)

| Bloque | Decisión | Motivo |
|---|---|---|
| Periodo | Control segmentado a la derecha del título: 7 días, 30 días (por defecto) y 12 meses. Cambia las cifras, el gráfico y los más vendidos; los pedidos por preparar y el stock bajo no dependen del periodo | `GET /admin/reports/sales` con `from`, `to` y `groupBy` `DAY` o `MONTH` |
| Cifras | Cuatro tarjetas: Ventas, Pedidos pagados, Ticket promedio y Unidades vendidas, con el número en `28px` y debajo la variación contra el periodo anterior ("↗ 14 % vs. 30 días anteriores"), con flecha y color: verde si sube, rojo si baja | La flecha y el texto no dependen solo del color. El periodo anterior es una segunda llamada a `sales` |
| Gráfico de ventas | Columnas por día o por mes en un solo color (`--chart: #2E9A7E`, contraste de 3:1 o más con el blanco, validado). Barras de `24px` como máximo con esquinas superiores de `4px`, líneas de guía de `1px` en `--border`, eje en pesos abreviados ("$225 mil", "$4,5 M") y fechas cada cinco días. Sin leyenda: el título dice qué se mide | Una serie se lee mejor en columnas que en línea con pocos puntos; `#4EBA9D` no llega a 3:1 sobre blanco |
| Al pasar el ratón | Tarjeta flotante con la fecha completa, las ventas en negrita y "pedidos · unidades"; las demás barras se aclaran | |
| Ver como tabla | Enlace a la derecha del título que cambia el gráfico por una tabla (día o mes, pedidos, unidades y ventas, del más reciente al más antiguo), y "Ver gráfico" para volver | Acceso a los datos sin depender del gráfico, también con lector de pantalla |
| Pedidos por preparar | Tarjeta con "8 pagados por enviar · 3 esperando pago", los pagados más antiguos primero (número, "Pagado hace 2 días", productos y total) y "Ver pedidos". Los que llevan más de un día esperando van en ámbar con un reloj | `GET /admin/reports/pending-orders` (`waitingSince`) |
| Stock bajo | Tarjeta con "2 agotados · 6 con 5 unidades o menos", portada pequeña, título y una píldora: "Agotado" en rojo o "3 unidades" en ámbar, y "Ver inventario" | `GET /admin/reports/low-stock-products` (`threshold`) |
| Más vendidos | Tabla de cinco filas: posición, portada y título, unidades y ventas, con "Ver productos" | `GET /admin/reports/best-sellers` con el periodo elegido |
| Miniaturas | Portada de `32px` de ancho, solo la imagen, sin texto encima; el título va al lado | Decisión del usuario: a ese tamaño el texto de la portada no se lee y repite el título |

Supuestos por confirmar:
- Los contadores de Devoluciones y Mensajes salen de `page.totalElements` de `GET /admin/return-requests?status=PENDING` y `GET /admin/contact-messages?status=PENDING`.

### Productos (`17-admin-productos.html`, ruta `/admin/products`, A2)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Productos" con el total ("1.248 productos"; con filtros, "21 resultados") y, a la derecha, el botón principal "+ Nuevo producto" (A3) | |
| Estado | Control segmentado sobre los filtros: Todos, Publicados, Borradores y Retirados | Es el filtro más usado; `status` de `GET /admin/products` (`PUBLISHED`, `DRAFT`, `UNPUBLISHED`) |
| Filtros | En una fila: búsqueda "Título, autor, serie o ISBN" (`20rem`, se aplica al dejar de escribir), Tipo, Editorial y la casilla "En oferta"; "Limpiar filtros" aparece cuando hay alguno. Sin selector "Ordenar por": el orden se elige en la cabecera | Los mismos criterios de la API (`q`, `type`, `publisherId`, `onSale`). Decisión del usuario: no repetir en otro control lo que ya hace la cabecera |
| Tabla | Tarjeta blanca con cabecera gris clara. Columnas: Producto (portada de `32px` sin texto, título y autores en gris), Tipo, Editorial, Precio, Stock y Estado. Toda la fila abre el producto (A3); al pasar el ratón se oscurece y aparece una flecha a la derecha | Tabla densa para recorrer muchos productos; la portada ayuda a reconocerlos |
| Ordenar desde la cabecera | Producto (título), Precio, Stock y Estado son botones en la cabecera. Primer clic: de menor a mayor (A–Z; en Estado, borradores, publicados y retirados); segundo: al revés; tercero: vuelve a "Más recientes", el orden por defecto cuando ninguna columna está activa. La columna activa pasa a texto negro y lleva `aria-sort`. Muestra un chevron ⌃ (menor a mayor, A–Z) o ⌄ (al revés); las columnas inactivas no muestran icono. Sin orden por fecha de publicación | Decisión del usuario: ordenar tocando la columna, con el mismo chevron en todas. Ordenar por stock deja los agotados arriba |
| Precio | En oferta, en rojo con el precio anterior tachado, como en la tienda | |
| Stock | Número alineado a la derecha; con 5 o menos en ámbar y con 0 "Agotado" en rojo | El mismo umbral que el Panel |
| Estado | Píldora: Publicado (verde, `--accent`), Borrador (gris) y Retirado (ámbar) | |
| Paginación | 25 por página. Abajo: "1–25 de 1.248", "Anterior", "Página 1 de 50" y "Siguiente". Al cambiar de página vuelve al principio de la tabla | |
| Sin resultados | Dentro de la tarjeta: "Ningún producto coincide", "Prueba con otras palabras o quita algún filtro." y "Limpiar filtros" | |
| Sin productos | Icono de libro, "Aún no hay productos", "Crea el primero. Queda como borrador hasta que lo publiques." y "+ Nuevo producto" | Un producto nuevo nace como borrador |

Supuestos por confirmar:
- `AdminProductSummaryResponse` trae `stockQuantity`, `publisher` y `offer`; el orden desde la cabecera usa `sort=stock` y `sort=status` (API 1.3.1).

### Producto (`18-admin-producto.html`, rutas `/admin/products/new` y `/admin/products/:id`, A3)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "← Productos", portada pequeña, título con su estado y "Creado el… · Publicado por primera vez el… · Modificado…". Acciones según el estado: Borrador → "Eliminar borrador" y "Publicar"; Publicado → "Ver en la tienda ↗" y "Retirar de la tienda"; Retirado → "Volver a publicar". Desactivadas mientras haya cambios sin guardar | Transiciones de la spec 004 (FR-014); solo un borrador se elimina (FR-020) |
| Pestañas | Datos y Stock (con la cantidad) | |
| Datos | Dos columnas. Izquierda: General (título, tipo, sinopsis), Autoría y clasificación (autores con buscador y etiquetas, editorial, serie opcional con n.º de volumen que aparece al elegirla, géneros como píldoras) y Detalles (idioma, páginas, fecha de publicación, ISBN opcional). Derecha: Imágenes (vista previa, URL de la portada y más imágenes) y Precio (precio normal, interruptor "En oferta" con precio de oferta y precio anterior en dos columnas, desde y hasta obligatorios, y vista previa de cómo se verá en la tienda) | Obligatorios según FR-006 y FR-007. La oferta se guarda aparte con `POST`/`PUT /admin/products/{id}/offers` (`salePrice`, `previousPrice` mayor que `salePrice`, `startsAt` y `endsAt` exclusiva); dos ofertas del mismo producto no pueden solaparse (409 `offer-overlap`) |
| Guardar | Barra oscura fija abajo que aparece al cambiar algo: "Cambios sin guardar" con "Descartar" y "Guardar cambios". En un producto nuevo está siempre: "Cancelar" y "Crear borrador". Avisa al salir con cambios | |
| Errores | Bajo cada campo y un aviso "Revisa los campos marcados." arriba; el foco va al primero. ISBN o volumen repetidos dicen con qué producto chocan | FR-009 |
| Versión | Si otra persona guardó antes: aviso rojo "Otra persona cambió este producto mientras lo editabas…" con "Recargar" | FR-011 |
| Retirar y eliminar | Diálogo de confirmación; eliminar usa botón rojo y avisa que se borran el stock y el historial | |
| Stock | Izquierda: cantidad grande con Disponible, Stock bajo o Agotado, y "Ajustar stock": motivo (Reposición suma, Corrección suma o resta, Pérdida resta), unidades con "Quedará en N unidades", nota opcional y "Aplicar ajuste". Derecha: historial (fecha, motivo con nota, cambio en verde o rojo, stock resultante y origen: correo del administrador o enlace al pedido) | Spec 005, FR-004 a FR-011 |

### Inventario (`19-admin-inventario.html`, ruta `/admin/inventory`, A4)

| Bloque | Decisión | Motivo |
|---|---|---|
| Cifras | Tres tarjetas: Agotados (rojo), Con stock bajo (ámbar, "5 unidades o menos") y Unidades en bodega | Lo que hay que reponer, de un vistazo |
| Filtros | Control segmentado "Todos / Solo stock bajo" y selector de estado | `GET /admin/stock-levels` con `lowStock` y `status` |
| Tabla | Producto (portada sin texto y título, enlaza a su pestaña Stock), Estado, Último movimiento y Unidades (número grande, con la píldora "Agotado" o "Stock bajo" delante). Orden fijo de menos a más unidades | La API ya ordena por cantidad ascendente |
| Ajustar | Botón "Ajustar" en cada fila que abre un modal con el mismo formulario de la pestaña Stock del producto: motivo (Reposición, Corrección, Pérdida), unidades y nota opcional | Reponer varios productos sin entrar en cada ficha |

Supuestos por confirmar:
- "Último movimiento" sale de `lastMovementAt` y "Unidades en bodega" de `totalUnits` en `GET /admin/reports/low-stock-products` (API 1.3.1).

### Pedidos (`20-admin-pedidos.html`, ruta `/admin/orders`, A5)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Pedidos" con el total ("3.412 pedidos"; con filtros, "N resultados"). Sin botón principal: los pedidos los crean los clientes | |
| Estado | Control segmentado: Todos, Por enviar (con el número de pagados), Esperando pago (con su número), Enviados, Entregados y Cancelados. "Ver pedidos" del Panel abre "Por enviar" (`?status=PAID`) | Lo que espera una acción, a un clic; `status` de `GET /admin/orders` |
| Filtros | Búsqueda "Correo del cliente" (se aplica al dejar de escribir; la API solo busca en el correo; llega rellena con `?customer=` desde el detalle de usuario) y fechas "Desde" y "Hasta"; "Limpiar filtros" aparece cuando hay alguno | `customer`, `from` y `to` de la API |
| Tabla | Pedido (número), Fecha (día y hora debajo en gris), Cliente (nombre y correo debajo), Unidades, Total y Estado. Toda la fila abre el detalle (A6); al pasar el ratón se oscurece y aparece la flecha | Mismo patrón de fila que Productos |
| Estado en la fila | Píldoras con los mismos colores que Mi cuenta. Un pagado que espera más de un día lleva debajo "Hace N días" en ámbar con reloj, como en el Panel; un cancelado, el motivo en gris (cliente, plazo de pago vencido o administración) | `cancellationReason` |
| Orden | Fijo, del más reciente al más antiguo; sin ordenar desde la cabecera | La API no ofrece `sort` en este listado |
| Paginación, sin resultados y sin pedidos | Como en Productos: 25 por página; "Ningún pedido coincide" con "Limpiar filtros"; "Aún no hay pedidos" sin botón | |

Supuestos por confirmar:
- Nombre del cliente y motivo de cancelación: `customerName` y `cancellationReason` de `AdminOrderSummaryResponse` (API 1.3.1). El filtro `customer` busca solo en el correo.
- Los números de "Por enviar" y "Esperando pago" salen de `GET /admin/reports/pending-orders`.

### Detalle de pedido (`21-admin-pedido.html`, ruta `/admin/orders/:id`, A6)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "← Pedidos", "Pedido #F0C18B78" con su estado y "Hecho el… · N unidades · total". Acciones según el estado: Pendiente de pago → "Cancelar pedido"; Pagado → "Cancelar y reembolsar" y el principal "Marcar como enviado"; Enviado → "Marcar como entregado". Entregado y Cancelado no tienen acciones | Transiciones de `PUT /admin/orders/{id}/status` |
| Aviso | Pagado con más de un día sin enviar: franja ámbar "Pagado hace 1 día y aún sin enviar." Pendiente de pago: franja gris con la hora en que se cancela solo si no paga | El mismo criterio de espera que el Panel y la lista |
| Columna izquierda | Productos (portada sin texto, título que enlaza al producto, cantidad × precio y subtotal; abajo productos, envío y total) e Historial (línea de tiempo del más antiguo al más reciente: creado, pago, enviado, envío corregido con los datos anteriores, entregado, cancelado y reembolso, con quién lo hizo) | `statusHistory` y `shipmentCorrections` |
| Columna derecha (`20rem`) | Cliente (nombre, correo que lleva a su ficha A13 (`28-admin-usuario.html`) y "Ver sus pedidos"), Dirección de envío, Envío (transportista, seguimiento con enlace y fecha; "Corregir" mientras esté enviado) y Pago (intentos aprobados y rechazados; si se canceló pagado, el reembolso) | `shipment`, `paymentAttempts` y `refund` |
| Marcar como enviado | Diálogo con transportista (Chilexpress, Starken, Correos de Chile, Blue Express), número de seguimiento y nota opcional. Avisa que el cliente recibe un correo | `carrier` y `trackingNumber` obligatorios |
| Corregir envío | El mismo diálogo con los datos actuales; queda en el historial y el cliente recibe un correo con los datos nuevos | `PUT /admin/orders/{id}/shipment`, solo si está enviado |
| Marcar como entregado | Diálogo de confirmación: "Hazlo cuando el transportista confirme la entrega. No se puede deshacer." | |
| Cancelar | Diálogo con botón rojo. Pagado: dice el monto que se reembolsa, que las unidades vuelven al stock y que no se puede deshacer, con motivo opcional. Pendiente de pago: solo que el stock vuelve | Se envía `expectedStatus` para no cancelar un pedido que cambió entretanto |
| Al confirmar | Aviso abajo a la derecha ("Pedido marcado como enviado") | |

Supuestos por confirmar:
- Nombre del cliente y número de pedidos: `customerName` y `customerOrderCount` de `AdminOrderDetailResponse` (API 1.3.1).

### Devoluciones (`22-admin-devoluciones.html`, ruta `/admin/returns`, A7)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Devoluciones" con "N solicitudes pendientes" o "Nada pendiente" | |
| Estado | Control segmentado: Pendientes (por defecto, con su número), Por recibir, Reembolso fallido, Reembolsadas, Rechazadas y Todas | Lo que espera una decisión abre primero |
| Solicitudes | Tarjetas en lugar de tabla: "Solicitud #312" con su estado, fecha, cliente y correo; si lleva dos días o más pendiente, "hace N días" en ámbar. Debajo, a la izquierda el motivo y el comentario del cliente entre comillas; a la derecha los productos a devolver (portada sin texto, cantidad × precio), el pedido con enlace (A6), la fecha de entrega y el monto | Para decidir hay que leer el comentario; en una fila de tabla no cabe |
| Motivos | Llegó dañado (`DAMAGED`), No es el que pedí (`WRONG_ITEM`), No es como se describía (`NOT_AS_DESCRIBED`) y Cambié de opinión (`CHANGED_MIND`) | Los de la API |
| Aceptar | Botón principal en la tarjeta pendiente. Diálogo: "El cliente recibe un correo con las instrucciones para devolver los productos." con nota opcional para el cliente | `PUT …/status` con `ACCEPTED` |
| Registrar recepción | En las aceptadas, "Registrar recepción y reembolsar"; en las de reembolso fallido, "Reintentar reembolso". Diálogo: "Reembolsamos $N al cliente por la pasarela de pago y devolvemos las unidades al stock." | `PUT …/receipt`: reembolsa y repone el stock; si la pasarela falla queda en Reembolso fallido y se reintenta con la misma llamada |
| Rechazar | Botón secundario. Diálogo con el motivo del rechazo obligatorio, que se envía al cliente, y botón rojo | Un rechazo sin explicación genera mensajes de reclamo |
| Resueltas | Sin botones; debajo del comentario, "Aceptada el… por…", "Rechazada el… por…: «motivo»" o "Reembolsada el…" | |
| Sin pendientes | Icono de check, "No hay solicitudes pendientes" y "Cuando un cliente pida una devolución desde su pedido, aparecerá aquí." | |

Supuestos por confirmar:
- Cliente, fecha de entrega y quién resolvió: `customer`, `deliveredAt` y `decidedBy` (correo del administrador) de `ReturnRequestResponse` (API 1.3.1).
- El formulario del cliente (T23) es el modal de devolución de `10-mi-cuenta.html` (sección "Mi cuenta").

### Reseñas (`23-admin-resenas.html`, ruta `/admin/reviews`, A8)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Reseñas" con el total y cuántas están ocultas | |
| Filtros | En una fila: control segmentado Todas, Visibles y Ocultas; selector de estrellas (5 a 1) y selector de producto; "Limpiar filtros" cuando hay alguno | `status`, `rating` y `productId` de `GET /admin/reviews` |
| Lista | Tarjeta blanca con una fila por reseña, de la más reciente a la más antigua: portada sin texto, producto con enlace a A3 y estrellas; título si lo tiene, comentario completo (hasta `65ch` de ancho), autor, fecha y "editada" si se cambió | Para moderar hay que leer el texto entero |
| Ocultar | Botón a la derecha de cada fila. Diálogo: "Deja de verse en la ficha de… y no cuenta en su promedio. Puedes volver a mostrarla cuando quieras." con el motivo obligatorio (hasta 500 caracteres, solo lo ve la administración) | `HIDDEN` exige `reason` |
| Reseña oculta | Fondo gris, portada y texto atenuados, píldora "Oculta" junto a las estrellas y debajo "Oculta el… por…: «motivo»". Botón "Mostrar", directo y sin diálogo, con un aviso | Mostrar se deshace ocultando otra vez; no hace falta confirmar |
| Paginación, sin resultados y sin reseñas | 25 por página. "Ninguna reseña coincide" con "Limpiar filtros"; "Aún no hay reseñas" | |

Supuestos por confirmar:
- El título de la reseña llega en `AdminReviewResponse.title` (API 1.3.1).
- "No cuenta en su promedio": confirmado, las reseñas ocultas no cuentan en el `rating` del producto (spec 023, historia 2, escenario 1).

### Clasificaciones (`24-admin-clasificaciones.html`, ruta `/admin/classifications`, A9)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Clasificaciones" con "Los géneros, autores y editoriales que se asignan a los productos." y, a la derecha, "+ Nuevo género", "+ Nuevo autor" o "+ Nueva editorial" según la pestaña | |
| Pestañas | Control segmentado Géneros, Autores y Editoriales, cada uno con su número; a la derecha, "Buscar por nombre" | Tres listas del mismo tipo en una página, sin tres entradas más en la navegación |
| Tabla | Orden alfabético. Géneros: Nombre y Productos. Autores y editoriales: imagen (redonda en autores, cuadrada en editoriales; sin imagen, iniciales sobre gris), nombre, la biografía en una línea ("Sin biografía" en cursiva gris si falta) y Productos. El número de productos enlaza a Productos | La API ordena por nombre |
| Editar y crear | "Editar" en cada fila abre un modal: nombre y, en autores y editoriales, imagen (URL con vista previa) y biografía opcional ("Se muestra en su página de la tienda. Hasta 1.000 caracteres."). Al editar algo en uso: "Los cambios se ven en sus N productos." | Crear y editar caben en un modal; no hace falta una página |
| Nombres repetidos | Géneros y editoriales: "Ya existe un género con ese nombre." bajo el campo. Autores: aviso "Puede haber dos autores con el mismo nombre." | Géneros y editoriales tienen nombre único; autores no |
| Eliminar | Botón rojo en la fila, desactivado y en gris si algún producto lo usa (con el número al pasar el ratón). Confirmación: "Ningún producto lo usa. No se puede deshacer." Nota bajo la tabla: "Solo se puede eliminar lo que ningún producto usa. Para quitarlo de un producto, edítalo en Productos." | La API solo elimina lo que no se usa |

Supuestos por confirmar:
- Búsqueda y número de productos: `q` y `productCount` en `/admin/genres`, `/admin/authors` y `/admin/publishers` (API 1.3.1).
- Biografía e imagen de autor y editorial: `PUT /admin/authors/{id}/profile` y `PUT /admin/publishers/{id}/profile`.

### Series (`25-admin-series.html`, ruta `/admin/series`, A10)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Series" con el total y, a la derecha, "+ Nueva serie" | |
| Búsqueda | "Buscar por nombre" sobre la tabla | |
| Tabla | Orden alfabético. Serie (portada del tomo 1 sin texto, nombre y tipo; sin tomos, un recuadro punteado y "Sin tomos"), Descripción en una línea, Tomos (con enlace a Productos y, si hay borradores o retirados, "N publicados" debajo), "Editar" y "Eliminar" | Lo mismo que Clasificaciones; los tomos dicen si la serie ya se ve completa en la tienda |
| Editar y crear | Modal con nombre (único: "Ya existe una serie con ese nombre.") y descripción obligatoria ("Se muestra en la página de la serie en la tienda."). Al crear: "Después, asígnala a sus tomos desde cada producto." | `AdminSeriesRequest` exige los dos campos |
| Tomos | No se gestionan aquí: se asignan en cada producto (serie y número de volumen, A3). Nota bajo la tabla | La relación vive en el producto |
| Eliminar | Desactivado si la serie tiene tomos; confirmación con botón rojo | La API solo elimina una serie que ningún producto usa |
| Sin series | "Aún no hay series" y "Crea una serie y después asígnala a sus tomos desde cada producto." | |

Supuestos por confirmar:
- `AdminSeriesResponse` trae tipo, `volumeCount`, `productCount`, portada y próximo tomo, y `GET /admin/series` admite `q` (API 1.3.1). `AdminSeriesRequest` solo lleva `name` y `description`: el resto sale de los tomos.

### Colecciones (`26-admin-colecciones.html`, ruta `/admin/collections`, A11)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Colecciones" con "N colecciones · M en el inicio" y, a la derecha, "+ Nueva colección" | |
| Lista | Filas en el orden del inicio: posición con flechas para subir y bajar, miniatura `16:9` (imagen con hasta tres portadas), título, dirección `/collections/slug`, texto en una línea, número de productos, interruptor "En el inicio", "Editar" y "Eliminar" | Pocas colecciones: ordenar con flechas basta, sin arrastrar |
| En el inicio | El interruptor la muestra u oculta al momento, con aviso "Se muestra en el inicio" / "Ya no se muestra en el inicio". Desactivado si no tiene productos | Una colección vacía no puede salir en la tienda |
| Editar y crear | Modal ancho (`40rem`) con título, dirección (única: "Ya existe una colección con esa dirección."), imagen (JPG o PNG, `1600 × 900 px`), texto y productos (búsqueda por título o ISBN y lista con "Quitar"). Una colección nueva se crea oculta | Todo en un modal, como Series y Clasificaciones |
| Eliminar | Confirmación con botón rojo: "Su página deja de existir y sale del inicio. Los productos no se eliminan." | |
| Sin colecciones | "Aún no hay colecciones" y "Agrupa productos con una imagen y un texto, y muéstralos en el inicio de la tienda." | |

Supuestos por confirmar:
- Colecciones: CRUD en `/admin/collections`, productos con `PUT …/{id}/products`, mostrar u ocultar en el inicio con `PUT …/{id}/status` (`PUBLISHED`/`DRAFT`) y orden con `position`.

### Usuarios (`27-admin-usuarios.html`, ruta `/admin/users`, A12)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Usuarios" con "N cuentas · M administradores". Sin botón para crear: las cuentas se crean al registrarse | |
| Filtros | "Buscar por nombre o correo", Rol (Todos, Clientes, Administradores) y Estado (Todos, Habilitados, Bloqueados); "Limpiar filtros" cuando hay alguno | Los filtros `q`, `role` y `status` de `GET /admin/users` |
| Tabla | De la más reciente a la más antigua. Usuario (iniciales, nombre y correo; la cuenta propia con "(tú)"), Rol (administradores en negrita y con iniciales en negro), Estado y Alta. Toda la fila lleva a la ficha (A13). Paginada de 20 | El orden lo fija la API |
| Estado | Píldora "Habilitado" (verde), "Bloqueado" (rojo) o "Bloqueo temporal" (ámbar, por intentos fallidos de inicio de sesión) | `status` y `temporarilyLocked` |
| Sin resultados | "Ningún usuario coincide", "Prueba con otro nombre o correo, o quita algún filtro." y "Limpiar filtros" | |

### Detalle de usuario (`28-admin-usuario.html`, ruta `/admin/users/:id`, A13)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "‹ Usuarios", iniciales grandes, nombre (con "(tú)" en la cuenta propia), correo y la píldora de estado | Igual que el detalle de pedido |
| Rol | Solo se muestra, en Cuenta. No se puede cambiar desde el panel | Dar acceso de administrador desde la interfaz es un riesgo de seguridad (decisión del usuario) |
| Acceso | Habilitada: "Bloquear cuenta" en rojo con confirmación roja. Bloqueada: "Desbloquear cuenta". Con bloqueo temporal: "Quitar bloqueo temporal" (sin confirmación) y "Bloquear cuenta" | `ENABLED` también reinicia el bloqueo por intentos fallidos |
| Columna derecha (`20rem`) | Cuenta (alta, última modificación y rol) y Actividad ("Ver sus pedidos", que abre Pedidos filtrado por su correo) | |
| Cuenta propia | Aviso "Es tu cuenta: no puedes bloquearte. Pídeselo a otro administrador." y controles desactivados | La API responde 409 `self-administration` |
| Último administrador | En el modal: "No se puede: es el último administrador habilitado." y el botón desactivado | La API responde 409 `last-admin` |

Supuestos por confirmar:
- `AdminUserDetailResponse` no trae el número de pedidos ni de reseñas, y `GET /admin/reviews` no filtra por autor: por eso solo hay "Ver sus pedidos", con `GET /admin/orders?customer=<correo>`, sin número.

### Mensajes (`29-admin-mensajes.html`, ruta `/admin/messages`, A14)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Mensajes" con "N sin atender" o "Todo atendido" | El mismo número que el contador de la navegación |
| Filtro | Selector segmentado "Sin atender (N)" (por defecto), "Atendidos" y "Todos" | Lo pendiente primero |
| Lista | Del más reciente al más antiguo. Punto verde y nombre en negrita si está sin atender; nombre, correo, mensaje en una línea, tema (los seis del formulario, en corto) y, si lo tiene, el enlace al pedido (A6) o al producto (A3); a la derecha, día y hora | Se lee como una bandeja de correo |
| Abrir | Toda la fila abre un modal: tema y pedido o producto como título, fecha, remitente con "Ver su cuenta" (A13) o "Sin cuenta", el mensaje completo, "Responder por correo" (abre el cliente de correo) y "Marcar como atendido" (o "Marcar como sin atender") | Sin respuestas desde el panel: se contesta por correo |
| Sin pendientes | "No hay mensajes por atender" y "Los nuevos mensajes del formulario de contacto aparecerán aquí." | |

Supuestos por confirmar:
- Bandeja: `GET /admin/contact-messages` (filtros `status` y `subject`) y `PUT …/{id}/status`. "Ver su cuenta" o "Sin cuenta" sale de `userId` del mensaje (`null` sin sesión; API 1.3.2).

### Boletín (`30-admin-boletin.html`, ruta `/admin/newsletter`, A15)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Boletín", "Suscripciones desde el inicio y el pie de la tienda." y, a la derecha, "Exportar activos (CSV)" | El boletín se envía desde una herramienta de correo externa con esa lista; el panel no envía |
| Resumen | Tarjeta con tres cifras: suscriptores activos, altas y bajas de los últimos 30 días | Lo único que se quiere saber de un vistazo |
| Filtro | Selector segmentado "Activos" (por defecto), "Bajas" y "Todos", y "Buscar por correo" | |
| Tabla | De la más reciente a la más antigua. Correo, Estado ("Suscrito" verde o "Dado de baja" gris), Suscrito el y Baja el. Paginada de 20. Sin acciones por fila | Las bajas las hace cada persona con el enlace del correo |
| Sin suscriptores | "Aún no hay suscriptores" y "Las personas que se suscriban desde la tienda aparecerán aquí." Exportar, desactivado | |

Supuestos por confirmar:
- Lista con `status` y `q`, resumen en `…/summary` (`activeCount`, `signupsLast30Days`, `unsubscribesLast30Days`) y CSV de activos en `…/export` (API 1.3.1).

### Auditoría (`31-admin-auditoria.html`, ruta `/admin/audit-log`, A16)

| Bloque | Decisión | Motivo |
|---|---|---|
| Encabezado | "Auditoría" y "Cambios hechos por administradores en productos, pedidos, reseñas y cuentas." | |
| Filtros | Tipo de cambio (agrupado: Productos, Pedidos, Reseñas, Cuentas), administrador, rango de fechas y "Limpiar filtros" | `changeType`, `actorId`, `from` y `to` de `GET /admin/audit-entries` |
| Tabla | Del más reciente al más antiguo. Fecha (día y hora), Cambio, Sobre (enlace al producto, pedido, reseña o cuenta), Antes → después (antes tachado en gris; "Inicial:" en el primer precio) y Administrador (correo). Debajo del cambio, en gris, el motivo y la nota de los ajustes de stock, o el reembolso de una cancelación. Paginada de 50 | `previousValue`, `newValue`, `reason`, `note` y `refundReference` |
| Solo lectura | Sin acciones. Nota: "El registro es de solo lectura: nadie puede editarlo ni borrarlo." | |
| Sin resultados | "Ningún cambio coincide", "Prueba con otras fechas o quita algún filtro." y "Limpiar filtros" | |

Supuestos por confirmar:
- `resource.label` trae el título del producto, el nombre de la cuenta o el número de pedido; en reseñas, "Reseña de" y el título del producto ("Reseña de Chainsaw Man 16"; API 1.3.2).

### Ver los estados en los prototipos

Algunos prototipos aceptan `?state=` en la dirección para mostrar estados que no aparecen por defecto.

| Prototipo | Valores |
|---|---|
| `05-producto.html` | `sale`, `low`, `soldout`, `upcoming` |
| `06-carrito.html` | `issues` (las tres líneas con problemas), `empty`, `pending` (vacío con pedido pendiente) |
| `07-compra.html` | `new` (sin direcciones guardadas), `price-changed`, `pending` (vuelta desde el pago) |
| `08-pago.html` | `ending` (menos de 5 minutos), `processing`, `declined`, `paid`, `expired`. Con la tarjeta `4000 0000 0000 0002` el pago se rechaza; cualquier otra válida se aprueba |
| `09-acceso.html` | Pantalla con `?view=`: `login` (por defecto), `register`, `forgot`, `reset`. Estados: `login` → `error`, `checkout`, `expired` (sesión caducada), `password-changed`; `register` → `taken`; `forgot` → `sent`; `reset` → `invalid`, `done`. La contraseña `incorrecta` falla al entrar y `camila@ejemplo.cl` ya está registrado |
| `12-autor-editorial.html` | Pantalla con `?view=`: `author` (por defecto) y `publisher`. Con `&id=`: autores `gaiman` (cómics y libros, con biografía larga) y `urasawa` (solo manga); editoriales `norma` (7 series, "Ver las 7") y `nova` (libros) |
| `19-admin-inventario.html` | `?low=1` (solo stock bajo) |
| `31-admin-auditoria.html` | `?type=STOCK_ADJUSTMENT` (u otro `changeType`); `?state=empty` (sin resultados) |
| `30-admin-boletin.html` | `?tab=active` (por defecto), `unsubscribed` o `all`; `?state=empty` |
| `29-admin-mensajes.html` | `?tab=open` (por defecto), `done` o `all`; `?state=empty` (todo atendido); `?open=1` abre un mensaje |
| `28-admin-usuario.html` | `?id=customer` (por defecto), `locked`, `blocked`, `admin` o `self`; `&dialog=block` o `unblock`; `?id=admin&dialog=block&error=last-admin` |
| `27-admin-usuarios.html` | `?state=empty` (sin resultados); `?role=ADMIN`; `?status=BLOCKED` |
| `26-admin-colecciones.html` | `?state=empty`; `?dialog=new`, `edit` o `delete`; `?dialog=new&error=duplicate` (dirección repetida) |
| `25-admin-series.html` | `?state=empty`; `?dialog=new`, `edit` o `delete`; `?dialog=new&error=duplicate` |
| `24-admin-clasificaciones.html` | `?tab=genres`, `authors` (por defecto) o `publishers`; `&dialog=new`, `edit` o `delete`; `?tab=genres&dialog=new&error=duplicate` (nombre repetido) |
| `23-admin-resenas.html` | `?state=empty` (sin reseñas), `?dialog=hide` (diálogo de ocultar) |
| `22-admin-devoluciones.html` | `?state=empty` (sin pendientes) |
| `21-admin-pedido.html` | `?status=PENDING_PAYMENT`, `PAID` (por defecto), `SHIPPED`, `DELIVERED` o `CANCELLED`; `&dialog=ship`, `correct`, `deliver` o `cancel` abre ese diálogo |
| `20-admin-pedidos.html` | `?status=PAID` (por enviar), `?state=empty` (sin pedidos); buscar "zzz" muestra sin resultados |
| `18-admin-producto.html` | `?view=new`; `?id=` `frieren` (publicado), `dandadan` (borrador), `sandman` (retirado); `&tab=stock`; `&state=conflict` hace fallar el guardado y el ajuste. El ISBN `978-84-679-6310-6` y Frieren volumen 10 ya existen |
| `17-admin-productos.html` | `?state=empty` (sin productos). Buscar `zzz` muestra el estado sin resultados |
| `16-admin-panel.html` | `?period=`: `7d`, `30d` (por defecto) y `12m` |
| `15-mensajes.html` | Pantalla con `?view=`: `unsubscribe` (por defecto, con `&state=done`), `confirm` (con `&state=invalid`), `not-found` y `error` |
| `14-ayuda.html` | Tema con `?topic=`: `shipping` (por defecto), `returns`, `faq`, `terms`, `privacy` (con `#cookies` va a esa sección) |
| `13-contacto.html` | `signed-in` (nombre y correo de la cuenta, pedidos en una lista), `sent` (mensaje enviado), `error` (el envío falla). `?order=10482` abre el formulario desde un pedido. En `05-producto.html` y en el detalle del pedido de `10-mi-cuenta.html`, `&contact=error` hace fallar el envío del modal |
| `11-series.html` | Pantalla con `?view=`: `index` (por defecto) y `series`. En `series`, `&id=` elige la serie: `berserk` (41 tomos, tres agotados y uno próximo), `saga` (cómic) o `dune` (libros). Las demás series del índice también abren su ficha |
| `10-mi-cuenta.html` | Pantalla con `?view=`: `overview` (por defecto), `orders`, `order`. En `orders`: `&status=` filtra y `&state=empty` muestra la cuenta sin pedidos. En `order`, `&id=` elige el pedido (`&return=open` abre el modal de devolución en `10455`): `10482` pendiente (con cancelar), `10476` pagado, `10471` enviado, `10455` entregado, `10431` cancelado por plazo y `10402` cancelado por la tienda con reembolso. También `profile`, `addresses` (`&state=empty` o `&state=full` con 10 direcciones), `wishlist` (`&state=empty`) y `reviews` (`&state=done` sin pendientes, `&state=empty` sin nada; `&write=saga` abre el formulario de ese producto, como hacen los enlaces "Escribir reseña" del resumen y del detalle del pedido). En datos personales, la contraseña actual `incorrecta` se rechaza |

## Reglas de negocio visibles en la interfaz

Vienen del backend (`mangateca-backend/specs`). La interfaz las muestra, pero no las decide: los valores llegan de la API.

| Regla | Valor | Fuente |
|---|---|---|
| Costo de envío | Tarifa plana de `$3.990` por pedido | `application.yaml` (`shipping.flat-rate`), spec 029 |
| Envío gratis | Desde `$50.000` en productos | `shipping.free-threshold`, spec 029 |
| Máximo por producto | 10 unidades por línea | Spec 006 |
| Máximo de líneas | 50 productos distintos, incluidas las no disponibles | Spec 006 |
| Stock | Nunca se muestra cuánto stock queda en el carrito | Spec 007, FR-002 |
| Pedido | No se puede crear si alguna línea no está disponible | Spec 007, FR-002 |
| Plazo de pago | 30 minutos desde que se crea el pedido | Spec 007, FR-006 |
| Stock al crear el pedido | Se descuenta al crear el pedido y vuelve si se cancela o expira | Spec 007 |
| Carrito al crear el pedido | Queda vacío | Spec 007 |
| Total esperado | El pedido se rechaza si el total cambió desde lo que vio el cliente (`expectedTotal`) | Spec 007, FR-005 |
| Pago | Asíncrono: queda pendiente y el resultado llega después. Rechazado se puede reintentar dentro del plazo; no se admite un segundo pago mientras otro está en proceso | Spec 028 |
| Dirección | Obligatorios: destinatario, calle y número, comuna, región y teléfono | Spec 007, FR-007 |
| Contraseña | Entre 8 y 64 caracteres, sin reglas de composición | Spec 002, FR-003 |
| Nombre visible | De 1 a 100 caracteres | Spec 002, FR-001 |
| Inicio de sesión fallido | Mismo mensaje exista o no el correo; tras 5 intentos fallidos la cuenta se bloquea 15 minutos sin decirlo | Spec 002, FR-009 y FR-010 |
| Recuperación | Respuesta neutra; enlace de un solo uso que vence en 30 minutos; como máximo 3 correos por hora; pedir uno nuevo invalida el anterior | Spec 012, FR-002, FR-004, FR-005 y FR-007 |
| Restablecimiento | No inicia sesión y cierra todas las sesiones abiertas | Spec 012, FR-014 y FR-015 |
| Cancelación por el cliente | Solo pedidos pendientes de pago; el stock vuelve a la tienda | `PUT /orders/{id}/status`, spec 007 |
| Devolución | Solo pedidos entregados y hasta 10 días después de la entrega; motivos `DAMAGED`, `WRONG_ITEM`, `NOT_AS_DESCRIBED` y `CHANGED_MIND`; comentario opcional de hasta 1.000 caracteres; cada unidad solo puede estar en una solicitud activa | `POST /orders/{orderId}/return-requests` |
| Transportistas | Chilexpress, Starken, Correos de Chile y Blue Express, con número y enlace de seguimiento | Spec 029 |
| Número de pedido | `#` y los 8 primeros caracteres del id en mayúsculas (`#3F2A9C1B`), como `resource.label` de la auditoría. La API no tiene número correlativo. Los prototipos lo calculan con `ref()` a partir de un número de ejemplo | `AdminAuditQueryService` |
| Correo de la cuenta | No se puede cambiar: `PATCH /users/me` responde 400 si llega `email` | `PATCH /users/me` |
| Mensajes de contacto | Máximo 5 por hora desde la misma IP | `POST /contact-messages` |


## Componentes

| Componente | Especificación |
|---|---|
| **Cabecera** | Opaca (`--card`), con separador inferior. **No es fija** al hacer scroll |
| **Menú "Explorar"** | Sustituye al antiguo "Géneros" (decisión del usuario: así llegan a la cabecera las secciones nuevas). Se abre al pasar el cursor o al enfocarlo, alineado bajo el botón y sin salirse de la pantalla. Panel de `40rem` con dos columnas: **Descubrir** (fondo `--muted`, un icono `--brand-ink` por enlace): Novedades, Más vendidos, Mejor valorados, Próximos lanzamientos y Series; **Géneros**: 10 géneros en dos columnas, solo con el nombre, y "Ver todos los géneros ›". "Ofertas" sigue aparte en la cabecera. La animación de apertura usa `translate`, así que el panel no se coloca con utilidades `translate-*` (se anularían): se ancla con `end` |
| **Buscador** | Etiqueta oculta para lectores de pantalla, lupa a la izquierda. Al enfocar: el borde no cambia, aparece una sombra neutra de 4px (`ring-foreground/10`) y la lupa se oscurece. Sin verde y sin indicación de atajo de teclado |
| **Sugerencias de búsqueda** | Panel flotante bajo el buscador, del mismo ancho, `--shadow-lift` y `rounded-xl`. Tres grupos con el estilo de antetítulo del menú "Explorar": **Títulos** (portada recta de `32×48px` con contorno neutro y el título en una línea), **Autores** y **Series** (solo texto). Aparecen al dejar de escribir (300 ms) y con 2 caracteres o más. Flechas arriba y abajo recorren las opciones (y el estado "ninguna"), Intro abre la elegida o, sin elegir, busca el texto en `/search?q=`, `Esc` cierra la lista y un segundo `Esc` vacía el campo. Sin coincidencias: "No encontramos sugerencias. Pulsa Intro para buscar «texto»."; si la API falla, no se muestra nada y Intro sigue buscando. Es un `combobox` con `aria-activedescendant` y un aviso `role="status"` con el número de sugerencias. Se oculta la "×" nativa del campo de búsqueda (es azul, fuera de los tokens): `Esc` ya vacía el campo |
| **Menú de cuenta** | Botón de icono "Mi cuenta" que abre un panel de `16rem` alineado al final, con `--shadow-lift`. Visitante: "Iniciar sesión" y "Crear cuenta". Cliente: nombre y correo arriba con separador, y "Mi cuenta", "Mis pedidos", "Lista de deseos" y "Cerrar sesión". Administrador: suma "Panel de administración" antes de cerrar sesión. Cada opción lleva su icono en `--brand-ink` solo cuando es una acción distinta de navegar (panel y cerrar sesión). Se cierra con `Esc` (el foco vuelve al botón), al pulsar fuera y al elegir una opción. El botón está desactivado mientras se recupera la sesión, para que no cambie de contenido al abrirse |
| **Cabecera en móvil (hasta 1024px)** | Primera fila: logo y a la derecha deseos, cuenta y carrito. Segunda: el buscador a todo el ancho. Tercera: Manga, Cómics, Libros, Explorar y Ofertas, que **pasan a otra línea** si no caben (relleno lateral de `12px` en vez de `16px`). El panel de "Explorar" no supera el ancho de la pantalla y apila sus dos columnas. Una fila con desplazamiento horizontal no sirve: cortaría el panel y dejaría "Ofertas" fuera de la vista |
| **Errores del boletín (bloque oscuro)** | Debajo del campo, en blanco, con icono de alerta (nunca solo color): correo no válido "Escribe un correo válido, por ejemplo nombre@correo.cl.", demasiados intentos y error del servidor con los textos de `errores-frontend.md`. Lo escrito se conserva y el botón vuelve a estar activo |
| **Botón principal** | `--primary` con texto oscuro, alto de `40px` (`44px` en el bloque principal). Hover: el fondo se aclara con `color-mix`, nunca con `filter` |
| **Botón secundario** | Fondo `--card` con `--shadow-border`; en hover, `--accent` y `--shadow-border-hover` |
| **Botón fantasma** | Sin fondo; `--accent` en hover. Para la navegación |
| **Botón de icono** | `40×40px` y siempre con `aria-label` |
| **Tamaños y variantes de botón** | Tres alturas: `sm` `32px`, `md` `40px` (por defecto) y `lg` `44px`. Variantes: principal, secundario, fantasma, destructivo (`--destructive` con texto blanco) y fantasma destructivo (texto `--destructive`, fondo tenue al pasar el cursor). Un botón en curso muestra el indicador de carga y su texto de espera ("Enviando…") y no se puede volver a pulsar |
| **Filtros** | Botones con `aria-pressed`; el seleccionado usa `--foreground` sobre fondo invertido |
| **Tarjeta de producto** | Portada, título, autor, precio y **una** acción. Nada más |
| **Portada** | Proporción 2:3, esquinas rectas, contorno neutro, etiqueta abajo a la izquierda. Los libros y cómics sin numeración no muestran número de tomo |
| **Etiquetas** | "Novedad" en verde, "Oferta" en rojo con texto blanco, "Últimas unidades" en ámbar y "Agotado" en rojo sobre blanco; siempre con texto |
| **Producto en oferta** | Precio rebajado en rojo (`oklch(0.55 0.2 27)`) y precio anterior tachado, con el texto oculto "Antes" para lectores de pantalla |
| **Producto agotado** | Precio tachado en gris y botón "Avisarme" en lugar del carrito |
| **Carrusel** | Desplazamiento nativo con *snap*, flechas que se desactivan al llegar al final, bordes difuminados cuando hay más contenido y navegable con teclado |
| **Desplegable de géneros** | Panel flotante de 2 columnas con `--shadow-lift`; se abre con hover y con foco |
| **Ruta de navegación** | `13px`, `--muted-foreground`, separadores `›` y la página actual en `--foreground` con `aria-current="page"` |
| **Interruptor** | `36×20px`, gris (`--input`) apagado y `--primary` encendido. Para filtros de sí o no |
| **Casilla y opción única** | `16px`, `--primary` al marcar con la marca en `--primary-foreground`. La opción única es redonda |
| **Grupo plegable** | `<details>` con título en negrita y flecha que gira `180°` al abrir |
| **Etiqueta de filtro aplicado** | Pastilla con el nombre del filtro y ✕ para quitarlo |
| **Desplegable de orden** | `<select>` nativo con `--shadow-border` y flecha propia |
| **Paginación** | Botones numerados; la página actual con `--foreground` de fondo |
| **Estado vacío** | Tarjeta con icono en círculo `--accent`, título, una frase y una acción |
| **Estrellas** | 5 estrellas rellenas en `--star` sobre otras 5 en `--input`, con relleno parcial. `role="img"` y `aria-label="4,8 de 5 estrellas"` |
| **Selector de cantidad** | `−` · número · `+`, alto de `40px` y `--shadow-border`. `+` se desactiva en el máximo. En la ficha, `−` se desactiva en 1; en el carrito, con 1 unidad `−` pasa a ser una papelera con `aria-label="Quitar <producto> del carrito"` |
| **Barra de progreso** | `8px` de alto, fondo `--muted`, relleno `--star` (valoraciones) o `--primary` (envío gratis) |
| **Aviso en línea** | Icono de alerta y texto en ámbar (se puede corregir) o rojo (bloquea la compra) |
| **Tarjeta de elección** | Opción única dentro de una tarjeta con `--shadow-border`; la elegida lleva un anillo de `2px` en `--foreground`. Para direcciones |
| **Campo de formulario** | Etiqueta visible encima (`13px`, `600`), campo de `40px`, ayuda en `12px` gris y error en `12px` rojo bajo el campo con `aria-invalid` y `aria-describedby`. "(opcional)" en gris junto a la etiqueta |
| **Pasos de la compra** | Círculo numerado + nombre, unidos por una línea fina. Actual: círculo `--foreground`; terminado: ✓ en `--accent` |
| **Aviso de pedido pendiente** | Tarjeta con reloj en `--accent`, "Tienes un pedido pendiente de pago", número de pedido y tiempo restante. En el carrito incluye "Continuar al pago" |
| **Cuenta atrás** | Tarjeta con reloj, tiempo en `tabular-nums` y frase de consecuencia. Ámbar con menos de 5 minutos |
| **Indicador de carga** | Arco giratorio (`900ms`, más lento con movimiento reducido). Dentro del botón sustituye al texto por "Creando tu pedido…" |
| **Pantalla de resultado** | Centrada (`max-w-xl`): círculo con icono, título de `30px`, una frase y dos botones (principal y secundario) |
| **Aviso de carrito** | Abajo a la derecha: portada, "Añadido al carrito", enlace "Ver carrito" y botón de cerrar. Se queda hasta que el usuario lo cierra |

## Movimiento

| Interacción | Efecto |
|---|---|
| Hover en un producto | La portada sube `6px` con `--shadow-lift` (`300ms`, `cubic-bezier(0.2, 0, 0, 1)`) y aparece el corazón |
| Pulsar un botón | `scale(0.96)`, `150ms` `ease-out` |
| Cambio de icono (deseos, añadido) | Escala `0.25 → 1`, opacidad `0 → 1`, desenfoque `4px → 0`, `300ms` |
| Añadir al carrito | `+` → ✓, el contador da un salto y aparece el aviso |
| Cambio de destacado | Fundido y desplazamiento de `8–16px`, **sin desenfoque** |
| Mosaicos y portadas del bloque principal | Las portadas se abren en abanico en hover |
| Secciones al hacer scroll | Aparecen con fundido y `20px` de desplazamiento (`700ms`), una sola vez |
| Entrada del bloque principal | Escalonada cada `100ms`, solo en la primera carga |
| Cambio de imagen en la galería | Fundido de `250ms`, sin zoom |
| Resultados del catálogo al filtrar | Opacidad `0.4` mientras cargan y vuelta a `1` |
| Grupo plegable y "Leer más" | La flecha gira `180°` en `200ms` |
| Interruptor | La bola se desplaza en `200ms` |
| Pago aprobado | El círculo con ✓ aparece con escala `0.6 → 1` en `500ms` |

Reglas:

- Anima solo propiedades concretas. Nunca `transition: all`.
- Usa transiciones para las interacciones y fotogramas clave (`@keyframes`) solo para secuencias de un solo uso.
- **Nunca uses `filter` (blur o brightness) sobre texto ni botones**: deja el texto borroso y con bordes de color. La única excepción es el cambio de iconos pequeños.
- Todo el movimiento se desactiva con `prefers-reduced-motion: reduce`.
- Sin reproducción automática en carruseles ni destacados.

## Iconografía

- Estilo de trazo tipo Lucide, `stroke-width: 2`, extremos redondeados, `18px` (`16px` dentro de botones pequeños).
- Un solo SVG por icono, coloreado con `currentColor`; los estados se resuelven con CSS.
- Contorno por defecto y relleno solo para el estado activo (por ejemplo, el corazón guardado).

## Textos

| Regla | Ejemplo |
|---|---|
| Español neutro, cercano y breve | "Tu próxima lectura ya está en la estantería" |
| Botones con verbo y frase en minúscula | "Añadir", "Guardar", "Ver ediciones", "Avisarme" |
| "Título" para el catálogo en general; "tomo" solo para manga numerado | "¿Se agotó lo que buscabas?" |
| Los enlaces dicen adónde llevan | "Ver todas", "Ver calendario", nunca "Haz clic aquí" |
| Nombres accesibles con el producto | `aria-label="Añadir al carrito One Piece 107"` |
| Sin cifras del catálogo en textos fijos (pie, portada): no se sabe si son ciertas y se quedan viejas. Decisión del usuario | Pie: "Tu librería especializada en manga, cómics y libros en español." |
| Sin exclamaciones ni "¡Ups!" en errores | "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo." |

## Accesibilidad mínima

- [ ] Elementos nativos: `<button>` para acciones y `<a href>` para navegar.
- [ ] Foco visible con `:focus-visible`: contorno de 2px en `--ring`, desplazado 2px (`-2px` dentro de carruseles).
- [ ] Botones de icono de al menos `40×40px` y con `aria-label`.
- [ ] Todos los campos tienen etiqueta, aunque esté oculta visualmente.
- [ ] Enlace "Saltar al contenido" al principio de la página.
- [ ] Contraste comprobado.
- [ ] Cada flujo se completa solo con teclado.

## Qué evitar

| Evitar | En su lugar |
|---|---|
| Cabecera transparente o fija | Cabecera opaca que se desplaza con la página |
| Franja de ventajas bajo el bloque principal | Ir directamente al contenido (comprar por tipo y novedades) |
| Indicaciones de atajos de teclado (⌘ K) en la tienda | Buscador simple |
| Borde verde y halo al enfocar el buscador | Sombra neutra sola |
| Esquinas redondeadas en las portadas | Portadas rectas |
| Exceso de datos en las tarjetas (valoraciones, formatos, envíos) | Portada, título, autor, precio y una acción |
| Bordes para dar profundidad | `--shadow-border` |
| Colores del logo en la interfaz | Solo `#4EBA9D` y neutros |
| Euros, "península" o plazos de entrega no garantizados | CLP y "despachos a todo Chile" |
| "Reservar" o preventa | "Avisarme" |
| Cupones | No existen |
| Zoom al pasar el ratón por la portada | Imagen fija; las miniaturas cambian la imagen |
| Miniaturas de la galería a un lado | Debajo de la imagen, alineadas a la izquierda |
| Recuentos en los filtros y número total de títulos | Solo la etiqueta |
| Precio por unidad en las líneas del carrito | Solo el total de la línea |
| Mostrar cuántas unidades quedan en el carrito | "No tenemos stock para esa cantidad" |
| Diálogo de confirmación al quitar del carrito | Quitar al momento con "Deshacer" |
| Enlaces "Mover a la lista de deseos" y "Quitar" en las líneas del carrito | Papelera en el selector de cantidad |
| "Deshacer" al quitar el último producto | Carrito vacío directamente |
| Barra de envío gratis sin productos | Ocultarla |
| Buscador, navegación o carrito en la cabecera de la compra | Cabecera reducida con logo, pasos y "Compra segura" |
| "Volver al carrito" tras un pedido expirado | "Volver a la tienda": el carrito quedó vacío al crear el pedido |
| "Compra segura" en la cabecera y la nota "Mangateca no guarda los datos de tu tarjeta" | Cabecera con logo y pasos; botón de pago sin texto debajo |
| Marcas de tarjeta escritas como texto ("VISA", "MC") | Logotipos oficiales en SVG |
| Votos de "útil" en las reseñas | Reseña con estrellas, título, autor, fecha y "Compra verificada" |

## Implementación

- **Stack previsto:** Vite + React, shadcn/ui + Tailwind CSS v4, con los tokens en `globals.css` y la escala de radios derivada de `--radius`. Dependencias, versiones, integración con la API y estructura de carpetas: `docs/arquitectura-frontend.md`.
- **Componentes shadcn/ui previstos:** `Button`, `Input`, `Badge`, `Card`, `Carousel` (Embla), `NavigationMenu` (menú "Explorar"), `ToggleGroup` (filtros) y `Sonner` (avisos). Para catálogo, ficha y carrito: `Breadcrumb`, `Switch`, `Checkbox`, `RadioGroup`, `Collapsible`, `Select`, `Pagination`, `Progress` y `Separator`. Para la compra: `RadioGroup` (direcciones), `Form` + `Input` + `Label` (con mensajes de error), `Alert` (precio cambiado, pago rechazado) y un indicador de carga. Para el acceso: `Tabs` o `ToggleGroup` (Iniciar sesión · Crear cuenta), `Form` + `Input` con botón de mostrar contraseña y `Alert`. Para Mi cuenta: `ToggleGroup` (filtros de estado), `Badge` (estado del pedido), `AlertDialog` (cancelar pedido, eliminar dirección y borrar reseña), `Dialog` (formularios de dirección y de reseña), `RadioGroup` (estrellas), `Textarea`, `Switch` (preferencia de correos), `Sonner` (avisos con "Deshacer") y `Card`. Los logotipos de las tarjetas se sacan de los SVG de `08-pago.html` (fuente: Wikimedia Commons, copias de los logotipos oficiales); antes de producción, conviene reemplazarlos por los del kit de marca de la pasarela elegida.
- **Prototipos:** son solo visuales (HTML con Tailwind desde CDN), sin lógica de negocio. Los datos son de ejemplo.
- **Documentación:** cada decisión de diseño aprobada se recoge en esta guía. Las rutas y los endpoints de cada página están en `docs/paginas-frontend.md`.

## Estado

| Pantalla | Archivo | Estado |
|---|---|---|
| Inicio | `docs/design/03-inicio.html` | Aprobado |
| Catálogo con filtros | `docs/design/04-catalogo.html` | Aprobado |
| Ficha de producto | `docs/design/05-producto.html` | Aprobado |
| Carrito | `docs/design/06-carrito.html` | Aprobado |
| Envío y revisión | `docs/design/07-compra.html` | Aprobado |
| Pago | `docs/design/08-pago.html` | Aprobado |
| Acceso (entrar, crear cuenta, recuperar y nueva contraseña) | `docs/design/09-acceso.html` | Aprobado |
| Mi cuenta (resumen, pedidos y detalle) | `docs/design/10-mi-cuenta.html` | Aprobado |
| Mi cuenta (datos personales, direcciones y lista de deseos) | `docs/design/10-mi-cuenta.html` | Aprobado |
| Mi cuenta (mis reseñas) | `docs/design/10-mi-cuenta.html` | Aprobado |
| Mi cuenta (modal de devolución) | `docs/design/10-mi-cuenta.html?view=order&id=10455&return=open` | Por aprobar |
| Series (índice y ficha) | `docs/design/11-series.html` | Aprobado |
| Autor y editorial | `docs/design/12-autor-editorial.html` | Aprobado |
| Contacto (página y modal en pedido y producto) | `docs/design/13-contacto.html`, `contact-modal.js` | Aprobado |
| Ayuda (envíos, devoluciones, preguntas frecuentes, términos y privacidad) | `docs/design/14-ayuda.html` | Aprobado |
| Baja del boletín, 404, error genérico y sesión caducada | `docs/design/15-mensajes.html`, `09-acceso.html?state=expired` | Aprobado |
| Administración: estructura y Panel (A1) | `docs/design/16-admin-panel.html` | Aprobado |
| Productos (A2) | `docs/design/17-admin-productos.html` | Aprobado |
| Producto (A3) | `docs/design/18-admin-producto.html` | Aprobado |
| Inventario (A4) | `docs/design/19-admin-inventario.html` | Aprobado |
| Pedidos (A5) | `docs/design/20-admin-pedidos.html` | Aprobado |
| Detalle de pedido (A6) | `docs/design/21-admin-pedido.html` | Aprobado |
| Devoluciones (A7) | `docs/design/22-admin-devoluciones.html` | Aprobado |
| Reseñas (A8) | `docs/design/23-admin-resenas.html` | Aprobado |
| Clasificaciones (A9) | `docs/design/24-admin-clasificaciones.html` | Aprobado |
| Series (A10) | `docs/design/25-admin-series.html` | Aprobado |
| Colecciones (A11) | `docs/design/26-admin-colecciones.html` | Aprobado |
| Usuarios (A12) | `docs/design/27-admin-usuarios.html` | Aprobado |
| Detalle de usuario (A13) | `docs/design/28-admin-usuario.html` | Aprobado |
| Mensajes (A14) | `docs/design/29-admin-mensajes.html` | Aprobado |
| Boletín (A15) | `docs/design/30-admin-boletin.html` | Aprobado |
| Auditoría (A16) | `docs/design/31-admin-auditoria.html` | Aprobado |
