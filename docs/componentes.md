# Guía de componentes

Inventario de **todos** los componentes, plantillas y piezas de lógica del frontend, con su carpeta y las pantallas que los usan. Sale del análisis de los 29 prototipos, la guía de diseño, `paginas-frontend.md` y `errores-frontend.md` (17 de noviembre de 2026). Su objetivo: que ninguna marca HTML ni lógica se escriba dos veces.

> El **aspecto** de cada componente (tokens, tamaños, textos) está en `design/guia-de-diseno.md`, sección "Componentes" y la de cada pantalla. Esta guía dice **qué componente existe, dónde vive y qué variantes tiene**. Si las dos chocan en el aspecto, manda la guía de diseño; si chocan en la estructura, manda esta.

## Ruta rápida

1. Antes de crear un componente, hook o función, búscalo aquí.
2. Si existe, úsalo. Si le falta una variante, añádela al componente existente y a esta guía; **no** hagas una copia en tu funcionalidad.
3. Si no existe, decide su capa con la tabla "Capas" y añade su fila aquí en el mismo commit.
4. Si lo que ves en un prototipo contradice esta guía, revisa "Inconsistencias resueltas": el prototipo puede estar desactualizado.

## Capas

Atomic design adaptado a la arquitectura por funcionalidades de `arquitectura-frontend.md`. Las dependencias van solo hacia abajo en la tabla.

| Capa | Carpeta | Qué contiene | Puede importar |
|---|---|---|---|
| Aplicación | `src/app/` | Router, proveedores, **diseños de página** (layouts) | Todo |
| Funcionalidad | `src/features/<feature>/` | Rutas, contenedores y componentes de **una** funcionalidad | `shared/*` |
| Admin compartido | `src/features/admin/shared/` | Lo que usan **varias** pantallas de administración y ninguna de la tienda | `shared/*` |
| Dominio | `src/shared/domain/<concepto>/` | Presentación y hooks de un concepto del negocio (producto, pedido, dirección, reseña…) usados por **2 o más** funcionalidades | `shared/ui`, `shared/components`, `shared/hooks`, `shared/lib`, `shared/api` |
| Compuestos | `src/shared/components/` | Bloques genéricos sin conocimiento del negocio (tabla, cabecera de página, estado vacío…) | `shared/ui`, `shared/hooks`, `shared/lib` |
| Primitivos | `src/shared/ui/` | shadcn/ui ajustado a los tokens de la guía | `shared/lib` |
| Hooks | `src/shared/hooks/` | Lógica de interfaz sin datos del servidor | `shared/lib` |
| Utilidades | `src/shared/lib/` | Funciones puras, mapas de estados y esquemas Zod comunes | Nada del proyecto |

Reglas:

- **Dónde va algo nuevo:** si lo usa una sola funcionalidad, va en ella. Cuando lo necesita una segunda, se **mueve** a `shared/` (dominio si sabe del negocio, compuestos si no); nunca se copia.
- Los componentes de presentación (todo lo que no es contenedor) reciben datos por props: no importan hooks generados por Orval ni el router. Los hooks de dominio que llaman a la API (`useAddToCart`, `useToggleWishlist`…) solo se usan desde contenedores.
- Los textos de estado, motivos y etiquetas salen de los mapas de `shared/lib/status.ts`; ningún componente escribe "Pagado" o "Rechazada" por su cuenta.
- Ningún componente toma valores de color, radio o sombra sueltos: solo tokens.

---

## 1. Primitivos (`shared/ui/`)

| Componente | Variantes y props clave | Lo usan |
|---|---|---|
| `Button` | `variant`: `primary`, `secondary`, `ghost`, `destructive`, `ghost-destructive`; `size`: `sm` (32px), `md` (40px), `lg` (44px); `fullWidth`; `busy` + `busyLabel` (sustituye el texto por el indicador de carga y "Entrando…", "Creando tu pedido…", "Enviando…", "Guardando…") | Todas |
| `IconButton` | `label` obligatorio (`aria-label`); 40×40px; `variant` como `Button` | Todas |
| `Input` | `prefix` (por ejemplo `$`); `icon` (lupa) | Formularios, buscadores |
| `PasswordInput` | Botón de ojo con `aria-pressed`; `rule` muestra "8–64 caracteres" y la pone en verde al cumplirse | T14–T17, T24 |
| `Textarea` | `maxLength` muestra un `CharacterCounter` | Reseñas, devoluciones, contacto, motivos de admin |
| `CharacterCounter` | "0 / 2.000", con el máximo formateado con separador de miles | Dentro de `Textarea` |
| `Select` | `<select>` nativo con flecha propia; admite `<optgroup>` | Orden, filtros de admin, región y comuna |
| `Checkbox` · `Radio` | 16px; `Radio` redonda | Filtros, formularios |
| `Switch` | Siempre `role="switch"` y `aria-checked`; 36×20px | Filtros de sí o no, oferta (A3), "En el inicio" (A11), preferencia de correos |
| `Field` | Envuelve un control: `label`, `optional` ("(opcional)"), `hint`, `error` con `aria-invalid` y `aria-describedby` | Todos los formularios, **también el modal de contacto** |
| `ToggleGroup` | Botones con `aria-pressed` y una sola opción activa. `variant`: `chips` (píldoras de la tienda) o `segmented` (control de admin); `count` opcional por opción; `fullWidth` | Filtros de pedidos (T21), tipo (T10, T12), novedades (T1), periodo (A1), pestañas de estado (A2, A4, A5, A7–A9, A14, A15) |
| `Badge` | Etiqueta de texto con `tone`: `success`, `danger`, `warning`, `info`, `neutral`, `brand`; `dot` antepone un punto; `size`: `sm`, `md` | Base de `ProductBadge` y `StatusBadge` |
| `Alert` | Bloque con icono. `tone`: `error`, `warning`, `info`, `neutral`; `action` opcional (por ejemplo "Recargar"); `role="alert"` en `error` | Errores de formulario, sesión caducada, pedido cancelado, último administrador, pago atrasado |
| `InlineNotice` | Icono y texto en la línea; `tone`: `warning` (se puede corregir) o `error` (bloquea) | Líneas del carrito, compra |
| `Dialog` | `<dialog>` nativo con `size`: `sm` (26rem), `md` (32rem), `lg` (36rem), `xl` (40rem); título, descripción, cuerpo y pie | Base de todos los diálogos |
| `Spinner` | `size`: `sm` (en botón) o `lg` (pantalla de procesando); más lento con movimiento reducido | Botones, T20 |
| `Skeleton` | Bloques del estado "cargando" con la forma del contenido | Todas las pantallas con datos |
| `ProgressBar` | 8px; `tone`: `star` o `primary` | Valoraciones (T9), envío gratis (T18) |
| `Collapsible` | `<details>` con flecha que gira; `variant="faq"` dentro de una tarjeta | Filtros del catálogo, FAQ (T31) |
| `Breadcrumb` | Separador `›`, `aria-current="page"` en la última | T2–T13, T29–T32 |
| `Tabs` | Pestañas de contenido (no filtros: para filtrar se usa `ToggleGroup`) | A3 (Datos, Stock, Historial) |
| `Toaster` | `sonner`, abajo a la derecha. Ver `useToast` | Todas |

## 2. Compuestos genéricos (`shared/components/`)

| Componente | Qué es · variantes | Lo usan |
|---|---|---|
| `PageHeader` | `h1`, subtítulo (cuenta de resultados con `aria-live="polite"` o descripción) y zona de acciones a la derecha | Listas de admin, Mi cuenta, listados |
| `SectionHeader` | `eyebrow` opcional, título con `level`, acción "Ver todo" opcional | T1, T9, T12, T21 |
| `BackLink` | "‹ \<destino\>", un solo estilo | A3, A6, A13 |
| `EmptyState` | `variant`: `page` (icono en círculo `--accent` de `size-14`, título, frase, acción), `card` (icono `size-12` dentro de una tarjeta), `inline` (solo texto, para sublistas como las reseñas), `no-results` (sin icono, "Ningún X coincide" y `ClearFiltersButton`), `illustration` (estantería vacía, solo el carrito) | Todas las listas |
| `ResultScreen` | Círculo con icono, título, frase y acciones. `size`: `page` (icono `size-16`, título de 30px, botones en fila; T15–T17, T20, 404, error, boletín) o `inline` (icono `size-12`, `h2`; dentro de una caja o un diálogo: contacto). `eyebrow` y `footer` opcionales | T15–T17, T20, T29, T32, 404, error |
| `Carousel` | Desplazamiento nativo con *snap*, flechas que se desactivan, bordes difuminados, teclado | T1, T9, T18 |
| `Pagination` | **Tienda:** botones numerados con elipsis y "Anterior"/"Siguiente" | T2–T8, T12, T13 |
| `TablePagination` | **Admin:** "1–25 de N · Anterior · Página X de Y · Siguiente"; lleva el foco a la tabla al cambiar | A2, A4, A5, A8, A12, A15, A16 |
| `LoadMore` | "Ver N más"; lleva el foco al primer elemento nuevo | T9 (reseñas, +4), T10 (tomos, +18) |
| `SortSelect` | `Select` con las opciones que le pasa la página | T2–T13, reseñas de T9 |
| `AppliedFilterTag` | Pastilla con ✕ | T2–T8 |
| `ClearFiltersButton` | Enlace en `--brand-ink`, visible solo con algún filtro activo | Listados, todas las listas de admin |
| `SearchInput` | `Input` con lupa y etiqueta oculta; aplica con `useDebouncedValue` | Cabecera, listas de admin |
| `DateRangeFilter` | "Desde" y "Hasta" con etiqueta visible | A5, A16 |
| `FilterBar` | Fila que ordena buscador, selects, casillas, fechas y `ClearFiltersButton` | A2, A4, A5, A8–A10, A12, A15, A16 |
| `DataTable` | Tarjeta con cabecera `bg-muted/40` y filas divididas. Columnas tipadas; `rowHref` hace toda la fila un enlace con chevron al pasar el cursor; celdas de acciones; estados cargando, vacío y sin resultados | A1–A5, A9, A10, A12, A15, A16 |
| `SortableHeader` | `th` con `aria-sort`; ciclo ascendente → descendente → por defecto; `aria-label` con la acción siguiente | A2 (y cualquier tabla que ordene) |
| `StatCard` · `StatGroup` | Etiqueta, número y variación opcional (flecha y "Sube"/"Baja" para lectores de pantalla). `StatGroup` junta varias en una tarjeta dividida | A1, A4, A15 |
| `SectionCard` · `KeyValueList` | Tarjeta con título y lista de definiciones | A6, A13, T22, T23 |
| `Timeline` | Lista vertical con puntos; el último resaltado | A6 |
| `Stepper` | Pasos unidos por una línea. `variant`: `numbered` (pasos de la compra; los terminados pueden ser enlaces) o `dated` (Pagado, Enviado, Entregado con su fecha) | T19–T20, T22 |
| `SideNav` | Navegación lateral con `aria-current`, icono y contador opcional | Mi cuenta, Ayuda |
| `ExpandableText` | "Leer más" con `aria-expanded`; `lines` (3 o 4); solo aparece si el texto se corta | T9, T10, T12, T13 |
| `CopyButton` | Copia al portapapeles y avisa con un toast | T22 (seguimiento) |
| `ConfirmDialog` | `Dialog` sin cuerpo: título, frase, "Volver" (con el foco inicial) y botón de confirmar; `tone`: `default` o `destructive` | Ver la regla de "Diálogos" en Inconsistencias |
| `FormDialog` | `Dialog` con un formulario; "Cancelar" y enviar; con cambios sin guardar, cerrar pide "¿Descartar…?" (`useUnsavedChanges`) | Devolución (T23), contacto, reseña, todos los editores de admin |
| `SaveBar` | Barra oscura fija abajo: "Cambios sin guardar", Descartar y Guardar | A3 |
| `ResultCount` | Número de resultados con `aria-live`; `visuallyHidden` cuando la página lo pide | Listados |

## 3. Dominio (`shared/domain/`)

Una carpeta por concepto. Cada una tiene sus componentes de presentación y, si llaman a la API, sus hooks.

### `product/`

| Componente o hook | Qué es · variantes | Lo usan |
|---|---|---|
| `ProductCover` | Proporción 2:3, contorno neutro. `size`: `thumb` (24–56px, sin etiqueta: admin y líneas), `sm`, `md`, `lg`; `dimmed` (agotado o retirado); `badge`; sin portada muestra el **recuadro sin portada** | Todas |
| `ProductBadge` | "Novedad", "Oferta", "Últimas unidades", "Agotado", "Próximamente", "−N %" | Tarjetas, ficha, A3 |
| `PriceTag` | Precio; con oferta, precio rebajado en rojo y anterior tachado con "Antes" oculto; agotado, tachado en gris. `size`: `card`, `box`, `line` | T1–T13, T18–T23, A2, A3 |
| `AvailabilityLine` | Disponible, "Quedan N unidades" (≤ 5), Agotado, "Sale el …" | T9, T18, T27 |
| `Stars` | Solo lectura, relleno parcial, `role="img"` y `aria-label="4,8 de 5 estrellas"`; `size`: `sm`, `md`, `lg` | T9, T28, A8 |
| `ProductCard` | Portada, título, autor, precio y **una** acción. `variant`: `default` (cuadrícula y carrusel: el ancho lo pone el contenedor), `volume` (tomo de una serie: sin autor, con "Sale el …"), `wishlist` (✕ en lugar del corazón y "Añadir al carrito" a todo el ancho), `upcoming` (horizontal con fecha), `to-review` ("Escribir reseña") | T1–T13, T18, T27, T28 |
| `ProductGrid` | Cuadrícula de `ProductCard`; `cols` (4, 5 o 6); `loading` atenúa mientras recarga | T2–T8, T10, T12, T13, T27 |
| `ProductCarouselSection` | `SectionHeader` + `ToggleGroup` opcional + `Carousel` de tarjetas | T1, T9, T18 |
| `QuantityStepper` | `−` número `+`, `max = min(stock, 10)`. `mode`: `detail` (`−` se desactiva en 1) o `cart` (con 1 unidad, `−` es una papelera; línea no disponible: solo papelera) | T9, T18 |
| `AddToCartButton` | Contenedor: `useAddToCart`, icono + → ✓, salto del contador y toast de carrito | Todas las tarjetas, T9 |
| `WishlistHeart` | Contenedor: corazón con `aria-pressed`, una sola posición en la tarjeta | Todas las tarjetas, T9 |
| `NotifyButton` | Contenedor: "Avisarme" → "Te avisaremos" (vuelve al stock o sale a la venta) | Agotados y próximos lanzamientos |
| `useAddToCart` · `useToggleWishlist` · `useWishlistIds` · `useNotifyMe` | Mutaciones y lectura compartidas por catálogo, carrito y Mi cuenta | Contenedores |
| `useRecentlyViewed` | Vistos recientemente en `localStorage` (con `try/catch`) | T1, T9 |

### `series/` y `contributor/`

| Componente | Qué es | Lo usan |
|---|---|---|
| `SeriesCard` · `StackCover` | Portada del tomo 1 con dos detrás; `size`: `md`, `lg` | T10, T11, T12 |
| `EntityAvatar` | Foto redonda (autor), logo cuadrado (editorial) o iniciales (cuenta, con fondo `--foreground` si es administrador) | T12, T13, A9, A12–A14 |
| `EntityHeader` | Imagen (pila, avatar o logo), eyebrow, `h1`, metadatos y `ExpandableText` | T11, T12, T13 |

### `order/`

| Componente | Qué es · variantes | Lo usan |
|---|---|---|
| `OrderStatusBadge` | Un único mapa de estados para la tienda y la administración | T21–T23, A1, A5, A6 |
| `OrderRef` | `#` y los 8 primeros caracteres del id en mayúsculas | T18–T23, T29, A5, A6, A16 |
| `OrderSummary` | Productos, envío, total y `children` (botón, avisos, cuenta atrás) | T18, T19, T20, T22 |
| `OrderLineList` | Líneas con `ProductCover size="thumb"`. `variant`: `compact` (×N), `detail` (cantidad × precio y subtotal) | T19, T20, T22, T23, A6, A7 |
| `PendingOrderBanner` | Pedido pendiente de pago con número y cuenta atrás; pasa a ámbar con menos de 5 minutos; `action` "Continuar al pago" opcional | T18, T19, T21 |
| `PaymentCountdown` | Tarjeta con reloj, `mm:ss` en `tabular-nums` y frase de consecuencia; usa `useCountdown` | T20, dentro de `OrderSummary` |
| `ReturnStatusBadge` | `audience`: `customer` o `admin` (ver los mapas) | T22, T23, A7 |
| `CancellationNote` | Frase según `CANCELLATION_REASON` | T22, A6 |

### `address/`

| Componente | Qué es · variantes | Lo usan |
|---|---|---|
| `AddressCard` | `variant`: `choice` (tarjeta de elección), `manage` (con editar, eliminar y "Predeterminada"), `readonly` (bloque de 4 líneas), `inline` (una línea con `·`) | T19, T20, T22, T25, A6 |
| `AddressForm` | Todos los campos y región → comuna; `showSaveOption`, `lockDefault`; esquema único `addressSchema` | T19, T25 |

### `review/`

| Componente | Qué es | Lo usan |
|---|---|---|
| `ReviewItem` | Estrellas, título, autor, fecha, "Compra verificada", texto; `actions` y `hidden` opcionales | T9, T28 |
| `StarRatingInput` | 5 opciones de radio con etiquetas de `RATING_LABELS` y vista previa al pasar el cursor | T28 |
| `RatingDistribution` | Filas por estrella con barra; pulsar una filtra (`aria-pressed`) | T9 |
| `ReviewDialog` | `FormDialog` con portada, título, `StarRatingInput` y texto | T28 |

### `contact/`

| Componente | Qué es | Lo usan |
|---|---|---|
| `ContactForm` | Formulario con `context` (página, pedido o producto), datos prellenados con sesión y campo trampa `website` oculto | T29 y el modal |
| `ContactDialog` | `FormDialog` con `ContactForm`; el resultado es un `ResultScreen size="inline"` | T9, T22 |

### `status/`

| Componente | Qué es | Lo usan |
|---|---|---|
| `StatusBadge` | `Badge` que recibe una entrada de un mapa de `status.ts` (`{label, tone, dot?}`) | Todos los estados que no tienen badge propio: producto, cuenta, suscripción, reseña oculta |

## 4. Componentes de una sola funcionalidad

Están aquí para que nadie los duplique ni los mueva a `shared/` sin una segunda pantalla que los use.

| Funcionalidad | Componentes |
|---|---|
| `catalog` | `HeroCarousel` (T1), `RankCover` (Top 10, T1), `TypeTile` y `GenreTile` (T1), `PromoCard` (T1), `AlphabetIndex` (T10), `ProductGallery` (T9), `PurchaseBox` (T9), `ListingFilters` (T2–T8), `ListingTemplate` (T2–T8, T12, T13) |
| `cart` | `CartLine`, `RemovedLineRow` (la línea quitada con "Deshacer"), `FreeShippingProgress` |
| `checkout` | `CardForm`, `CardBrandLogos`, `CardTokenizer` (interfaz) |
| `account` | `AccountLayout` usa `SideNav`; `OrderRow`, `ReturnRequestDialog`, `ProfileForm` |
| `support` | `HelpLayout` usa `SideNav`; `NewsletterForm` (también en el pie: si lo usa el pie, va en `shared/domain/newsletter/`) |
| `admin/shared` | `AdminLayout` y `AdminSidebar` (con contadores), `AdminListPage`, `AdminCrudPage`, `AdminDetailPage`, `WaitingFlag`, `StockLevelBadge`, `StockAdjustForm` (en A3 **y** en el diálogo de A4), `ImageUrlField` (URL `https://` con vista previa), `ExportCsvButton`, `ReadOnlyFootnote` |
| `admin/dashboard` (A1) | `SalesChart` (gráfico con "Ver como tabla"), `DashboardCard` |
| `admin/products` (A3) | `ProductForm`, `TypeOption`, `GenrePicker`, `AuthorCombobox`, `GalleryEditor`, `SalePreview`, `StockHistoryTable` |
| `admin/orders` (A6) | `ShipmentDialog` (también para "Corregir") |
| `admin/returns` (A7) | `ReturnRequestCard`, `ReturnDecisionDialog` |
| `admin/reviews` (A8) | `ReviewModerationRow`, `HideReviewDialog` |
| `admin/classifications` (A9) | `ClassificationDialog` |
| `admin/series` (A10) | `SeriesDialog` |
| `admin/collections` (A11) | `CollectionRow`, `CollectionDialog`, `ProductPicker` |
| `admin/messages` (A14) | `InboxRow`, `MessageDialog` |

## 5. Diseños de página y plantillas

| Nombre | Carpeta | Contenido | Pantallas |
|---|---|---|---|
| `StoreLayout` | `app/layouts/` | Cabecera completa, pie, "Saltar al contenido" y avisos de carrito. Sus piezas viven en `app/layouts/store/`: `StoreHeader` (con `AnnouncementBar`), `SearchBox`, `ExploreMenu`, `AccountMenu` y `StoreFooter` | T1–T13, T18, T21–T32 |
| `CheckoutLayout` | `app/layouts/` | Logo y `Stepper`; pie de una línea | T19, T20 |
| `AuthLayout` | `app/layouts/` | Solo logo; caja centrada de `28rem` | T14–T17 |
| `MessageLayout` | `app/layouts/` | Columna centrada sin caja para un `ResultScreen`. Va **dentro** de `StoreLayout`: el 404 y el error se ven con la cabecera y el pie de la tienda | 404, error, boletín |
| `SideNavLayout` | `shared/components/` | Contenido con `SideNav` de `14rem` fijo | `AccountLayout`, `HelpLayout` |
| `TwoColumnWithSummary` | `shared/components/` | Contenido y columna fija de `22rem` | T18, T19, T20 |
| `AdminLayout` | `features/admin/shared/` | `AdminSidebar` de `15rem` sin barra superior | A1–A16 |
| `ListingTemplate` | `features/catalog/` | Filtros de `16rem` opcionales, `ResultCount`, `SortSelect`, `ProductGrid` y `Pagination` | T2–T8, T12, T13 |
| `AdminListPage` | `features/admin/shared/` | `PageHeader` → `ToggleGroup` opcional → `FilterBar` → `DataTable` → `TablePagination` → `ReadOnlyFootnote` | A2, A4, A5, A12, A15, A16 |
| `AdminCrudPage` | `features/admin/shared/` | `AdminListPage` con "+ Nuevo X" y un `FormDialog` para crear, editar y eliminar | A9, A10, A11 |
| `AdminDetailPage` | `features/admin/shared/` | `BackLink`, cabecera con estado y **acciones**, `Alert` opcional, cuadrícula `[1fr_20rem]` de `SectionCard` | A6, A13 |

A7, A8 y A14 (colas de moderación) usan `PageHeader`, `ToggleGroup` con "pendientes" por defecto y una lista de tarjetas o filas propia en lugar de `DataTable`.

## 6. Lógica reutilizable

### Hooks de interfaz (`shared/hooks/`)

| Hook | Responsabilidad | Lo usan |
|---|---|---|
| `useUrlState(schema)` | Filtros, orden y página **escritos y leídos** en la URL con un esquema Zod; cambiar un filtro vuelve a la página 1; "Limpiar filtros" lo reinicia todo | T2–T13, T21, A2–A16 |
| `useDebouncedValue(value, 300)` | Aplica búsquedas y precio mínimo y máximo cuando se deja de escribir; **300 ms en todo el proyecto** | Cabecera, T2–T8, admin |
| `useDismissable(ref, active, onDismiss)` | Cierra un panel con `Esc` o al pulsar fuera de él | Menú de cuenta, "Explorar" |
| `useCountdown(deadline, { warnAt: 5 min })` | `mm:ss`, tono ámbar al final y aviso al llegar a 0 | T18–T21 |
| `useUnsavedChanges(isDirty)` | Pide confirmar antes de cerrar un diálogo, salir de la ruta (`useBlocker`) o cerrar la pestaña (`beforeunload`) | `FormDialog`, A3 |
| `useConfirm()` | Abre `ConfirmDialog` y devuelve una promesa con la respuesta | Toda acción destructiva |
| `useUndoableRemove` | Quita al momento y permite "Deshacer" durante 5 s | T18, T27 |
| `useFocusOnChange` | Mueve el foco al título del resultado, al primer error, al primer elemento cargado o a "Deshacer" | Formularios, `LoadMore`, `ResultScreen` |
| `useLoadMore(step)` | Muestra los siguientes N elementos | T9, T10 |
| `useToast()` | Dos formatos: `cartAdded` (con portada, se queda hasta cerrarlo) y `message` (5 s, con `action` opcional como "Deshacer") | Todas |
| `useReveal` | Aparición al entrar en pantalla una sola vez; nada con movimiento reducido | T1, T9, T18 |

### Hooks con datos fuera de `shared/domain/`

| Hook | Carpeta | Lo usan |
|---|---|---|
| `useSession` | `features/auth/` (lo expone el proveedor de `app/`) | Todas |
| `useGuestCart` | `features/cart/` | T9, T14 (fusión al entrar), T18 |
| `useOrderPolling` | `features/checkout/` | T20 |
| `useAdminCounters` | `features/admin/shared/`; se invalida tras mutar pedidos, devoluciones o mensajes | `AdminSidebar` |
| `useConfirmMutation` | `shared/hooks/`: `useConfirm` + mutación + toast + invalidación | Acciones de admin y de Mi cuenta |
| `applyApiErrors(form, problem, fieldMap)` | `shared/api/`: lleva cada código de `errores-frontend.md` a su campo o al `Alert` del formulario | Todos los formularios |

### Utilidades (`shared/lib/`)

| Función | Qué hace |
|---|---|
| `formatClp(n)` · `formatClpCompact(n)` | `$8.990` · `$225 mil`, `$4,5 M` (A1) |
| `formatDate(d)` · `formatDayMonth(d)` · `formatDateTime(d)` | "16 nov. 2026" (tablas, metadatos, mensajes) · "12 de dic." (lanzamientos cercanos) · fecha con la hora debajo (admin) |
| `formatNumber(n)` | Separador de miles (contadores de caracteres, recuentos) |
| `formatOrderRef(id)` | `#3F2A9C1B` |
| `pluralize(n, one, many)` · `unitName(type)` | "1 unidad / 2 unidades"; MANGA → tomos, COMIC → volúmenes, LIBRO → libros |
| `discountPercent(price, previous)` | Para "−N %" |
| `maxQuantity(stock)` | `min(stock, 10)` |
| `stockLevel(qty)` | Disponible, bajo (≤ 5) o agotado; **un solo umbral** para la tienda y la administración |
| `freeShippingProgress(missing)` | Progreso hacia el envío gratis a partir de `missingForFreeShipping` |
| `isCartBlocked(lines)` | Alguna línea no disponible |
| `letterOf(title)` | Letra del índice sin acentos; `#` para números |
| `waitingDays(date)` | Días de espera para `WaitingFlag` |
| `copyToClipboard(text)` | Portapapeles con respaldo |
| `downloadBlob(blob, name)` | Descarga del CSV del boletín |
| `phoneSchema` · `addressSchema` · `passwordSchema` · `emailSchema` | Esquemas Zod comunes: una sola regla de teléfono para direcciones y perfil (la API solo exige que no esté vacío en direcciones) |

`cardBrand`, `formatCardNumber` y `isValidExpiry` viven en `features/checkout/`, porque solo los usa el pago.

### Mapas de estados y listas fijas (`shared/lib/status.ts` y `shared/lib/catalogs.ts`)

Cada entrada lleva `label` y `tone`. Son la **única** fuente de estos textos.

| Mapa | Valores |
|---|---|
| `ORDER_STATUS` | `PENDING_PAYMENT` "Pendiente de pago" (ámbar), `PAID` "Pagado" (`--accent`), `SHIPPED` "Enviado" (azul), `DELIVERED` "Entregado" (`--primary`), `CANCELLED` "Cancelado" (neutro). Igual en la tienda y en la administración |
| `ORDER_FILTERS` | Todos, Pendientes de pago, Pagados, Enviados, Entregados, Cancelados |
| `CANCELLATION_REASON` | `EXPIRED`, `CUSTOMER`, `ADMIN`, con su frase (T22) |
| `RETURN_STATUS.customer` | `PENDING` "En revisión", `ACCEPTED` "Aceptada", `REJECTED` "Rechazada", `REFUNDED` "Reembolsada", `REFUND_FAILED` "Reembolso en proceso" |
| `RETURN_STATUS.admin` | `PENDING` "Pendiente", `ACCEPTED` "Aceptada", `REJECTED` "Rechazada", `REFUNDED` "Reembolsada", `REFUND_FAILED` "Reembolso fallido" |
| `RETURN_REASON` | "Llegó dañado", "No es lo que pedí", "No es como se describía", "Cambié de opinión" |
| `PRODUCT_STATUS` | `PUBLISHED` "Publicado", `DRAFT` "Borrador", `UNPUBLISHED` "Retirado"; orden para ordenar: borrador, publicado, retirado |
| `PAYMENT_ATTEMPT_STATUS` | "Aprobado" (texto verde), "Rechazado" (texto rojo), sin badge |
| `USER_STATUS` · `USER_ROLE` | "Habilitado", "Bloqueado", "Bloqueo temporal" (con `dot`) · "Cliente", "Administrador" |
| `SUBSCRIPTION_STATUS` | "Suscrito", "Dado de baja" (con `dot`) |
| `CONTACT_SUBJECT` | Los seis temas, iguales en el formulario y en A14 |
| `STOCK_MOVE_REASON` | Reposición, Corrección, Pérdida, Venta, Devuelto al stock |
| `AUDIT_CHANGE_TYPE` | Las 8 etiquetas en 4 grupos de A16 |
| `CLASSIFICATION_TYPE` | Género, autor y editorial con su **género gramatical** ("Nuevo género", "Nueva editorial", "Ninguna editorial coincide") |
| `CARRIERS` · `REGIONS` · `RATING_LABELS` · `SORT_OPTIONS` | Transportistas, las 16 regiones con sus comunas (una sola lista), etiquetas de 1 a 5 estrellas, opciones de orden por página |

---

## Inconsistencias resueltas

Los prototipos generan su HTML con funciones copiadas en cada archivo, y algunas copias divergieron. Al implementar manda esta tabla, no el prototipo.

| Tema | Lo que muestran los prototipos | Decisión |
|---|---|---|
| Toast | Carrito: claro, con portada, sin cierre automático. Mensajes: oscuro, 5 s. Admin: 3 o 4 s, frases con o sin punto | Un solo `useToast` con los formatos `cartAdded` y `message`. `message` dura **5 s** en todas partes; frase corta **sin punto final** |
| Filtros de una opción | Tres implementaciones (`03:529`, `10:268`, `11`/`12`) y el control segmentado de admin | Un solo `ToggleGroup` con `variant` `chips` o `segmented` |
| Formulario de dirección | Dos copias con etiquetas, ayudas, errores y regla de teléfono distintos (`07:339` y `10:400`; `07:610` y `10:1150`) | Un solo `AddressForm` y `addressSchema`. Etiqueta "Depto., oficina o referencia", la ayuda del teléfono de 07 y una sola `phoneSchema` |
| Dirección mostrada | Cuatro formatos | Un solo `AddressCard` con 4 variantes |
| Pantalla de resultado | Cuatro escalas (08, 09, 13/15 y el modal) | `ResultScreen` con dos tamaños: `page` y `inline` |
| Estrellas | `stars(v,'sm'\|'lg')` frente a `stars(v, px)` | `Stars` con `size` `sm`, `md` o `lg` |
| Estado vacío | Con icono (04), sin icono (10), solo texto (05, 11), ilustración (06) | `EmptyState` con las 5 variantes de la sección 2. Mi cuenta (T21–T28) usa `page`, con icono |
| Contador de caracteres | "2000" sin separador (`13:413`) | Siempre con separador: "0 / 2.000" |
| Modal de contacto | Estilos de campo propios (`cm-*`) | Usa `Field` como cualquier formulario |
| Fechas | "4 nov. 2026", "16 de nov. de 2026", "12 de dic." | Tres funciones: `formatDate`, `formatDayMonth`, `formatDateTime` |
| Aviso de pedido pendiente | Tarjeta con reloj (06, 07) y franja siempre ámbar con cuenta estática (10) | Un solo `PendingOrderBanner` con cuenta atrás real; ámbar solo con menos de 5 minutos |
| Corazón de la tarjeta | `top-4` en el carrusel y `top-2` en la cuadrícula | Una posición, la de la cuadrícula |
| Próximo lanzamiento | Tarjeta horizontal (03), etiqueta en la tarjeta de tomo (11), estado del recuadro de compra (05) | `ProductCard` `upcoming` y `volume` con `ProductBadge` "Próximamente"; el recuadro de compra es de T9 |
| Interruptor | `role="switch"` solo en `10:880` | Siempre `role="switch"` |
| Estados en badges | Píldora lisa (pedidos, productos, devoluciones), con punto (cuentas, boletín) y con anillo ("Oculta") | Un solo `Badge`; `dot` para cuentas y boletín; "Oculta" es `StatusBadge` neutro de tamaño `sm` |
| Diálogos | Cancelar como "Volver", "Cancelar" o "Cerrar" | Confirmaciones: **"Volver"**. Formularios: **"Cancelar"**. Solo lectura: **"Cerrar"** |
| Botones de peligro | Rojo, contorno o fantasma rojo para acciones parecidas | `destructive` para lo negativo o irreversible (eliminar, cancelar pedido, rechazar, bloquear); `secondary` para lo reversible (retirar de la tienda, desbloquear); `ghost-destructive` para "Eliminar" en filas |
| "Limpiar filtros" | Enlace (17, 20, 23), botón fantasma (27, 31), ausente (30) | `ClearFiltersButton` (enlace) en todas las listas filtrables, A15 incluida |
| Paginación de admin | Completa (17, 20, 27), sin "Página X de Y" (23), sin iconos (19) | `TablePagination` completo en todas. Tamaño de página: 25, salvo A16 (50) |
| Retardo de búsqueda | 500, 250 y 200 ms | 300 ms en todo el proyecto |
| Ajuste de stock | El diálogo de A4 no tiene "Sumar/Restar" ni "Quedará en N" | Un solo `StockAdjustForm` en A3 y en A4, como dice la guía |
| Imagen de colección | Subida de archivo (`26:532`) | La API solo recibe `imageUrl` (`^https://`, sin endpoints `multipart`): `ImageUrlField` como en A3 y A9 |
| Acciones del detalle | En la cabecera (A3, A6) o en una tarjeta "Acceso" (A13) | En la cabecera, con `AdminDetailPage`; un solo `BackLink` |
| Tarjetas de cifras | Sueltas (A1, A4) o una dividida (A15) | `StatCard`; A15 usa `StatGroup` |
| Ancho del buscador de admin | `w-80` y `w-72` (A9) | `w-80` |
| Recuento con `aria-live` | Solo en 17, 20 y 23 | En `PageHeader` de todas las listas |
| Género gramatical | "Nuevo editorial" (`24:462`) | `CLASSIFICATION_TYPE` lleva el género: "Nueva editorial" |
| Motivo de devolución | "No es lo que pedí" (10) frente a "No es el que pedí" (22) | "No es lo que pedí" en las dos áreas |
| Estado de devolución | "En revisión" frente a "Pendiente"; "Reembolso en proceso" frente a "Reembolso fallido" | Intencionado: el cliente y el administrador ven textos distintos (`RETURN_STATUS.customer` y `.admin`) |
| Enlaces profundos de diálogos | `?dialog=` y `?open=` en los prototipos de admin | Solo existen para mostrar estados; no se implementan |

## Pruebas por capa

| Capa | Qué se prueba |
|---|---|
| `shared/lib` | Cada función y cada mapa: textos exactos, umbrales y formatos |
| `shared/ui` y `shared/components` | Cada variante y estado por su rol y nombre accesible, con props |
| `shared/domain` | Presentación con props; los hooks con datos, con MSW |
| `features/*` | Contenedores y flujos de la entrega, con MSW (ver `plan-de-entregas.md`) |
