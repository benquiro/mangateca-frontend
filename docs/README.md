# Documentación del frontend de Mangateca

Mangateca es una tienda en línea chilena de manga, cómic y libros. El frontend tiene dos áreas en la misma aplicación: la **tienda** (visitantes y clientes: catálogo, carrito, compra con pago asíncrono, cuenta, reseñas y devoluciones) y el **panel de administración** bajo `/admin` (rol `ADMIN`: productos, inventario, pedidos, devoluciones, reseñas, clasificaciones, usuarios, mensajes, boletín y auditoría). Consume la API de `mangateca-backend`, que es la fuente de verdad: el frontend se adapta a su contrato.

## Orden de lectura

| # | Documento | Responde a |
|---|---|---|
| 1 | [`paginas-frontend.md`](paginas-frontend.md) | **Qué hace la app**: contexto de negocio, cada página (T1–T32, A1–A16) con su ruta, contenido y endpoints, y las decisiones tomadas |
| 2 | [`plan-de-entregas.md`](plan-de-entregas.md) | **En qué orden se construye y cuándo está terminado**: entregas E0–E20 con dependencias, alcance, referencias, endpoints y criterios de aceptación |
| 3 | [`arquitectura-frontend.md`](arquitectura-frontend.md) | **Cómo se construye**: stack, dependencias, integración con la API, carpetas y pruebas |
| 4 | [`componentes.md`](componentes.md) | **Qué componentes y qué lógica existen**, en qué carpeta viven y qué decide cada inconsistencia de los prototipos |
| 5 | [`errores-frontend.md`](errores-frontend.md) | Qué texto y dónde aparece cada error de la API |
| 6 | [`design/guia-de-diseno.md`](design/guia-de-diseno.md) | Tokens, componentes, textos y decisiones de cada pantalla. Empieza por "Ruta rápida" |
| 7 | `design/NN-*.html` | Prototipos de referencia visual: se abren en el navegador y no se copia su HTML |

Historial con el backend: [`requisitos-backend.md`](requisitos-backend.md) (lo que el frontend pidió) y [`backend-pendiente.md`](backend-pendiente.md) (cómo quedó en la API y qué se descartó). Contrato vigente: `mangateca-backend/docs/api/openapi.json` **1.3.2**, sin nada pendiente.

## Por dónde empezar

1. Leer la "Definición de terminado" de `plan-de-entregas.md`: se aplica a todas las entregas.
2. Implementar **E0 · Base del proyecto** y después **E1 · Capa de API y sesión**.
3. Seguir el "Resumen" del plan: una entrega empieza cuando sus dependencias están terminadas. Desde E13, la administración puede avanzar en paralelo a la tienda.

## Mantener la documentación

- Cada decisión de diseño se registra en la guía en el mismo cambio.
- Si el contrato cambia, se actualizan las páginas, los errores y el plan afectados, y la versión citada en este README.
- La documentación modificada va en el mismo commit que el código.
