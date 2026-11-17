# Arquitectura del frontend

Decisiones técnicas para implementar el frontend de Mangateca. Las versiones son las estables recomendadas por cada proyecto a 16 de noviembre de 2026 (`npm view <paquete> version`), comprobadas entre sí por sus `peerDependencies`. La parte visual está en `docs/design/guia-de-diseno.md`; las páginas y sus endpoints, en `docs/paginas-frontend.md`.

## Decisiones

| Tema | Decisión |
|---|---|
| Base | **Vite + React** con TypeScript, aplicación solo en el navegador (sin renderizado en servidor) |
| Estilos | **Tailwind CSS v4** con los tokens de la guía en `src/styles/globals.css` y componentes **shadcn/ui** |
| Rutas | **React Router** en modo datos (`createBrowserRouter`): rutas con carga diferida (`lazy`) y protección por rol en los `loader` |
| Datos del servidor | **TanStack Query**. Los hooks y los tipos se **generan con Orval** desde `mangateca-backend/docs/api/openapi.json`; no se escriben a mano |
| Formularios | **React Hook Form + Zod** |
| Pruebas | **Vitest** + Testing Library + **MSW** (los mocks también los genera Orval) |
| Runtime | **Node 26** (LTS) y npm |

## Dependencias

### De ejecución (`dependencies`)

| Paquete | Versión | Para qué |
|---|---|---|
| `react`, `react-dom` | `^19.3.1` | Base |
| `react-router` | `^8.5.1` | Rutas, carga diferida y protección por rol |
| `@tanstack/react-query` | `^5.107.1` | Caché, reintentos, paginación e invalidación de los datos de la API |
| `react-hook-form` | `^7.92.0` | Formularios (acceso, dirección, reseña, contacto, administración) |
| `zod` | `^4.6.7` | Validación de formularios con los mismos límites que la API |
| `@hookform/resolvers` | `^7.0.6` | Conecta Zod con React Hook Form |
| `radix-ui` | `^1.8.1` | Primitivas accesibles de shadcn/ui (diálogos, menús, selects, pestañas) |
| `class-variance-authority`, `clsx`, `tailwind-merge` | `^0.7.1`, `^2.1.1`, `^3.7.0` | Variantes y combinación de clases (`cn()` de shadcn/ui) |
| `lucide-react` | `^1.73.0` | Iconos (la guía pide trazo tipo Lucide) |
| `sonner` | `^2.0.8` | Avisos ("Añadido al carrito", errores de red) |
| `embla-carousel-react` | `^8.6.0` | Carruseles del inicio y de la ficha (`Carousel` de shadcn/ui) |
| `recharts` | `^3.10.1` | Gráfico de ventas del Panel (A1), vía `Chart` de shadcn/ui. Solo se carga en `/admin` |

### De desarrollo (`devDependencies`)

| Paquete | Versión | Para qué |
|---|---|---|
| `vite` | `^8.3.8` | Servidor de desarrollo y compilación |
| `@vitejs/plugin-react` | `^6.3.0` | React en Vite |
| `typescript` | `~6.0.3` | Tipos. **No la 7.0**: `typescript-eslint` admite hasta `<6.1.0` |
| `@types/react`, `@types/react-dom` | `^19.3.0` | Tipos de React |
| `@types/node` | `^26.6.6` | Tipos de Node para la configuración |
| `tailwindcss`, `@tailwindcss/vite` | `^4.3.5` | Tailwind v4 como plugin de Vite |
| `tw-animate-css` | `^1.4.0` | Animaciones de entrada y salida de shadcn/ui |
| `shadcn` | `^4.23.0` | CLI para añadir componentes (`npx shadcn add`), no se importa en el código |
| `orval` | `^8.48.0` | Genera tipos, hooks de TanStack Query y mocks de MSW desde el OpenAPI |
| `msw` | `^3.0.6` | Simula la API en las pruebas y, si hace falta, en desarrollo |
| `@faker-js/faker` | `^10.6.0` | Datos de los mocks generados por Orval |
| `vitest`, `@vitest/coverage-v8` | `^5.1.0` | Pruebas y cobertura |
| `jsdom` | `^31.0.1` | DOM para las pruebas |
| `@testing-library/react`, `@testing-library/dom` | `^16.3.3`, `^10.4.2` | Pruebas a través de lo que ve el usuario |
| `@testing-library/user-event` | `^14.6.12` | Interacciones realistas (teclado, clics) |
| `@testing-library/jest-dom` | `^7.0.1` | Aserciones de DOM (`toBeVisible`, `toHaveAccessibleName`) |
| `eslint`, `@eslint/js`, `globals` | `^10.15.0`, `^10.0.1`, `^17.14.0` | Lint |
| `typescript-eslint` | `^8.73.0` | Lint con tipos |
| `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | `^7.1.1`, `^0.5.8` | Reglas de hooks y de recarga en caliente |
| `prettier`, `prettier-plugin-tailwindcss` | `^3.10.1`, `^0.8.1` | Formato y orden de clases de Tailwind |

### Qué no se añade

| Paquete | Por qué no |
|---|---|
| `axios` | `fetch` basta; Orval genera el cliente sobre `fetch` |
| Redux, Zustand | El estado del servidor vive en TanStack Query. Lo demás es local o va en un contexto: token de acceso en memoria y credencial del carrito de visitante en `localStorage` |
| `date-fns`, `react-day-picker` | La API usa ISO `yyyy-MM-dd`, igual que el `<input type="date">` nativo de los prototipos (A3, A5, A16). Fechas y precios en CLP se formatean con `Intl.DateTimeFormat` e `Intl.NumberFormat('es-CL')` |
| `@tanstack/react-table` | La paginación y el orden de las tablas de administración los hace la API (`page`, `size`, `sort`) |
| `uuid` | `crypto.randomUUID()` genera la `Idempotency-Key` del pago |
| `@mercadopago/sdk-react` | La pasarela del backend es simulada; el frontend usa un tokenizador simulado (ver "Pago con la pasarela simulada"). Se añadirá cuando el backend conecte Mercado Pago de verdad |
| `openapi-typescript` / `openapi-fetch` | Fijan `typescript ^5.x` y no publican desde febrero de 2026. Orval cubre lo mismo y, además, genera hooks y mocks |
| Playwright | Fuera por ahora: las pruebas son de Vitest. Si más adelante hacen falta pruebas en navegador real, usar el modo navegador de Vitest (`@vitest/browser`) |
| React Compiler | Opcional; se evalúa cuando la aplicación esté en marcha |

## Integración con el backend

Reglas que salen del contrato (`openapi.json` 1.3.2) y que condicionan el código.

| Tema | Cómo es en la API | Qué hace el frontend |
|---|---|---|
| Base | `http://localhost:8080`, rutas bajo `/api/v1`. CORS de desarrollo solo para `http://localhost:5173` | **Proxy de Vite** de `/api` a `http://localhost:8080`: las llamadas salen del mismo origen y la cookie de renovación funciona sin depender de CORS. `VITE_API_BASE_URL` solo para otros entornos |
| Token de acceso | `POST /auth/login` y `/auth/refresh` devuelven `access_token` (Bearer, 15 minutos) | **Solo en memoria**, nunca en `localStorage`. La función propia de Orval (`mutator`) añade `Authorization: Bearer …` |
| Renovación | Cookie `refresh_token` `HttpOnly; Secure; SameSite=Strict` de 7 días, que rota en cada uso. Reutilizar un token ya rotado revoca la sesión, salvo dentro de 15 segundos | `credentials: 'include'` en las llamadas de `/auth`. **Una sola renovación a la vez** (una promesa compartida): ante un 401, se renueva una vez y se repite la petición; si la renovación falla, se va a `/login?redirect=` con el aviso de sesión caducada. Al cargar la aplicación se intenta `POST /auth/refresh` para recuperar la sesión. Solo un 401 o 403 de la renovación termina la sesión; si falla por red, 429 o 5xx, la sesión se conserva y la petición falla con ese error. La URL del aviso es `/login?redirect=<ruta actual>&reason=expired`: la pantalla de acceso muestra el aviso cuando `reason=expired` y valida el `redirect` con `safeRedirect` (`src/app/session/expired-session-url.ts`) antes de navegar |
| Cierre de sesión | `POST /auth/logout` revoca la familia y borra la cookie; el token de acceso sigue valiendo hasta que caduca | Borra el token en memoria y la caché de TanStack Query (`queryClient.clear()`) |
| Carrito de visitante | `POST /guest-carts` devuelve `guestCartToken` una sola vez; las demás llamadas usan la cabecera `Guest-Cart-Token`. Caduca a los 30 días sin escrituras | Guardar el token en `localStorage`. Tras iniciar sesión o registrarse: `POST /carts/me/merges`, borrar el token y mostrar `adjustedLines` si viene. Un 404 significa que caducó: se borra y se empieza de cero |
| Pago | `POST /orders/{orderId}/payments` exige la cabecera `Idempotency-Key` y responde 202 | Una clave (`crypto.randomUUID()`) por intento, que se reutiliza si se repite el mismo envío. Después se consulta `GET /orders/{orderId}` cada pocos segundos (`refetchInterval` de TanStack Query) hasta `PAID`, un intento `DECLINED` o la expiración |
| Errores | `application/problem+json` (`ProblemDetail`) con un `type` estable (`wishlist-full`, `review-status-conflict`, `payment-in-progress`…) y errores por campo | La función propia lanza un error tipado con `status`, `type` y los errores por campo; los formularios los ponen en su campo. El catálogo de mensajes está en `docs/errores-frontend.md` |
| Límite de peticiones | 429 con `Retry-After` | Sin reintento automático; aviso con el tiempo de espera. TanStack Query no reintenta ningún 4xx |
| Trazabilidad | Cabecera `X-Request-Id` en todas las respuestas | Se guarda junto al error para mostrarla en el error genérico y en los registros |
| Control de versión | Los recursos de administración llevan `version`; un conflicto responde 409 | Se envía la `version` leída; ante un 409, aviso "Alguien cambió esto mientras editabas" y se recarga |
| Campos nulos | El contrato marca qué puede venir `null` (`offer`, `series`, `volumeNumber`, `coverUrl`…) | Los tipos generados lo reflejan; TypeScript obliga a tratar cada caso |

### Pago con la pasarela simulada

Decisión del usuario (17 de noviembre de 2026). El formulario de tarjeta del prototipo no habla con ninguna pasarela: `features/checkout` define la interfaz `CardTokenizer` (`tokenize(card) → Promise<string>`) y su implementación simulada elige el `paymentToken` por los **últimos 4 dígitos** del número. Cuando el backend conecte Mercado Pago, se añade una implementación con su SDK y el resto del flujo no cambia.

#### Tarjetas de prueba

Nombre, vencimiento futuro y código cualesquiera.

| Número de tarjeta | Termina en | Token enviado | Resultado en el backend | Qué ve el cliente |
|---|---|---|---|---|
| `4111 1111 1111 1111` (o cualquier otro) | — | `tok_` + `crypto.randomUUID()` | Aprobado | Pantalla "Gracias por tu compra" |
| `4000 0000 0000 0002` | `0002` | `tok_declined` | Rechazado (intento `DECLINED`) | Aviso rojo de pago rechazado; puede reintentar |
| `4000 0000 0000 0003` | `0003` | `tok_timeout` | 503 `payment-gateway-unavailable` | Aviso de `errores-frontend.md`; puede reintentar |
| `4000 0000 0000 0004` | `0004` | `tok_pending` | Nunca se notifica | "Estamos confirmando tu pago" hasta que vence el plazo; después, "El plazo para pagar terminó" |
| `4000 0000 0000 0005` | `0005` | `tok_duplicate_webhook` | Aprobado, notificado dos veces | Igual que aprobado (prueba que no se duplica nada) |

- El número, el nombre, el vencimiento y el código **nunca** salen del navegador ni se guardan o registran; solo se envía el token (máximo 100 caracteres).
- La implementación simulada es la única mientras el backend use la pasarela simulada; no se condiciona al entorno.

### Generación del cliente

- Configuración en `orval.config.ts`: `client: 'react-query'`, `httpClient: 'fetch'`, `mode: 'tags-split'`, `override.mutator` apuntando a `src/shared/api/http-client.ts` y `mock` con el generador `msw`.
- Entrada: copia de `mangateca-backend/docs/api/openapi.json` en `api/openapi.json`, para que el frontend fije la versión del contrato con la que funciona.
- Salida en `src/shared/api/generated/`: no se edita a mano, se regenera con `npm run api:generate` y se incluye en el control de versiones.
- `override.fetch.includeHttpResponseReturnType: false`: los hooks devuelven el cuerpo de la respuesta (no `{ data, status, headers }`) y los errores los lanza la función propia como `ApiError`. `http-client.ts` exporta `ErrorType`, que Orval usa como tipo de `error` en los hooks.
- `override.header: false`: sin él, Orval repite la descripción completa de la API (~40 KB) en la cabecera de cada archivo y la salida pasa de 1 MB a 16 MB.
- Las funciones de `endpoints/<tag>/<tag>.ts` llevan la ruta completa (`/api/v1/...`); `http-client.ts` solo antepone `VITE_API_BASE_URL` si existe.

## Estructura de carpetas

Organizada por funcionalidad (la estructura dice qué hace la tienda, no qué tecnología usa). Cada funcionalidad separa los **contenedores** (obtienen datos y manejan eventos) de los **componentes de presentación** (solo reciben props y pintan).

```
src/
  app/                    # Arranque: router, proveedores (QueryClient, sesión), diseños de página
  features/
    catalog/              # T1–T13: inicio, listados, ficha, series, autor, editorial
    cart/                 # T18 y carrito de visitante
    checkout/             # T19–T20: envío, revisión, pago
    auth/                 # T14–T17 y la sesión
    account/              # T21–T28
    support/              # T29–T32: contacto, ayuda, boletín
    admin/                # A1–A16, una subcarpeta por pantalla
      shared/             # Lo que comparten varias pantallas de admin (diseño, plantillas de lista)
      <feature>/
        routes/           # Definición de la ruta (lazy, loader de protección)
        containers/       # Usan los hooks generados y pasan datos
        components/       # Presentación pura, probada con props
        schemas.ts        # Esquemas Zod de sus formularios
  shared/
    api/                  # http-client.ts (mutator), query-client.ts, generated/
    ui/                   # Primitivos: componentes de shadcn/ui con los tokens
    components/           # Compuestos genéricos sin dominio (tabla, cabecera de página, estado vacío)
    domain/               # Conceptos del negocio usados por 2+ funcionalidades (producto, pedido, dirección)
    hooks/                # Lógica de interfaz sin datos del servidor
    lib/                  # Formato de CLP y fechas, mapas de estados, esquemas comunes
  styles/globals.css      # Tokens de la guía
```

Reglas:
- Una funcionalidad no importa los archivos internos de otra; lo que compartan va a `shared/`.
- Qué componente existe, en qué capa vive y quién lo usa está en `docs/componentes.md`; se consulta antes de crear uno.
- Los componentes de presentación no importan hooks de datos ni hooks del router (`useNavigate`, `useSearchParams`). Sí pueden usar `Link` y `NavLink` para enlazar; sus pruebas se envuelven en un `MemoryRouter`.
- `src/app/routes.tsx` es la tabla de rutas: `RootLayout` (sesión) → `StoreLayout` → un `ErrorBoundary` que muestra `ErrorPage` dentro del diseño → las rutas de cada entrega, cargadas con `lazy`. Cada entrega añade las suyas ahí.
- Cada ruta se carga en diferido; todo `admin/` queda fuera del paquete de la tienda.

## Pruebas

| Nivel | Herramienta | Qué se prueba |
|---|---|---|
| Lógica pura | Vitest | Formato de CLP y fechas, esquemas Zod, cálculo de envío gratis, renovación del token |
| Componentes de presentación | Vitest + Testing Library | Estados de cada componente (vacío, cargando, error, agotado, en oferta) por su rol y nombre accesible |
| Contenedores y flujos | Vitest + Testing Library + MSW | Flujos contra la API simulada: añadir al carrito como visitante y fusionarlo al entrar, pagar con `tok_declined`, error 409, sesión caducada |

- Los mocks de MSW salen de Orval; cada prueba sobrescribe solo la respuesta que le importa.
- Se prueba a través de lo que ve el usuario, no la implementación.
- `src/test/render.tsx` trae `renderWithApp` (cliente de consultas, router y sesión), `renderRoutes` (la tabla de rutas real), `visitor()` y `signedIn(usuario)` (la renovación de la sesión), `problem()` (respuestas `problem+json`) y `LocationProbe` (la URL final de una navegación).
- MSW 3 llama `onUnhandledFrame` a lo que antes era `onUnhandledRequest`; la configuración de pruebas usa `'error'`, así que una petición sin mock falla la prueba. jsdom corre en `http://localhost:5173`, de modo que las rutas relativas de los mocks (`/api/v1/...`) coinciden con las del navegador.

## Scripts previstos

| Script | Comando |
|---|---|
| `dev` | `vite` |
| `build` | `tsc -b && vite build` |
| `test` | `vitest` |
| `coverage` | `vitest run --coverage` |
| `lint` | `eslint .` |
| `format` | `prettier --write .` |
| `api:generate` | `orval` |
