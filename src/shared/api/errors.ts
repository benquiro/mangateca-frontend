import { ApiError, type FieldError } from './api-error'

// Texts and codes mirror docs/errores-frontend.md; keep both in sync.
export const SESSION_EXPIRED_MESSAGE =
  'Tu sesión terminó. Por seguridad, la cerramos tras un tiempo sin actividad. Inicia sesión para seguir donde estabas.'
export const GENERIC_SAVE_MESSAGE = 'No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.'
export const GENERIC_LOAD_MESSAGE =
  'No pudimos cargar esta página. Inténtalo otra vez en unos minutos; si sigue pasando, escríbenos.'
export const NOT_FOUND_PAGE_MESSAGE = 'No encontramos esta página'
export const FORBIDDEN_MESSAGE = 'No tienes permiso para hacer esto.'

const INVALID_CREDENTIALS =
  'El correo o la contraseña no son correctos. Revísalos e inténtalo otra vez, o crea una contraseña nueva.'
const PAYMENT_IN_PROGRESS = 'Estamos confirmando tu pago'

/** Text for every problem code of the API. Codes without a text of their own reuse a generic one. */
export const PROBLEM_MESSAGES = {
  // Access and account
  'invalid-credentials': INVALID_CREDENTIALS,
  'account-locked': INVALID_CREDENTIALS,
  'invalid-refresh-token': SESSION_EXPIRED_MESSAGE,
  'email-already-in-use':
    'Ya hay una cuenta con este correo. Inicia sesión o recupera tu contraseña.',
  'invalid-recovery-token':
    'Este enlace ya no sirve. Los enlaces para cambiar la contraseña vencen a los 30 minutos y se pueden usar una sola vez. Pide uno nuevo y úsalo desde el último correo que te llegue.',
  'invalid-current-password': 'La contraseña actual no es correcta.',
  'same-password': 'Usa una contraseña distinta de la actual.',
  'address-limit-reached': 'Ya tienes 10 direcciones, el máximo. Elimina una para añadir otra.',
  'address-not-found': 'Esa dirección ya no existe. Actualizamos la lista.',
  // Cart
  'cart-full':
    'Tu carrito ya tiene 50 productos distintos, el máximo. Quita alguno para añadir otro.',
  'cart-insufficient-stock': 'No tenemos stock para esa cantidad. Prueba con menos unidades.',
  'product-out-of-stock': 'Este producto se agotó. Si quieres, te avisamos cuando vuelva.',
  // Checkout and payment
  'cart-empty': GENERIC_SAVE_MESSAGE, // The empty cart screen explains it; never shown as a message.
  'cart-not-purchasable': 'Revisa los productos marcados para poder continuar.',
  'order-total-changed':
    'Algunos precios cambiaron desde que abriste el carrito. Revisa el nuevo total antes de continuar.',
  'order-status-conflict': 'Este pedido ya no se puede cancelar.',
  'payment-in-progress': PAYMENT_IN_PROGRESS,
  'idempotency-key-in-progress': PAYMENT_IN_PROGRESS,
  'payment-gateway-unavailable':
    'No pudimos conectar con el medio de pago y no se hizo ningún cargo. Inténtalo otra vez en unos minutos.',
  'idempotency-key-reused': GENERIC_SAVE_MESSAGE,
  'invalid-idempotency-key': GENERIC_SAVE_MESSAGE,
  // Reviews, wishlist and newsletter
  'review-product-not-received': 'Solo puedes reseñar productos que ya recibiste.',
  'review-already-exists': 'Ya reseñaste este producto. Puedes editar tu reseña en Mis reseñas.',
  'review-product-unavailable': 'Este producto ya no se puede reseñar.',
  'review-status-conflict':
    'Una reseña oculta no se puede editar. Si quieres, bórrala y escribe una nueva.',
  'wishlist-full':
    'Tu lista de deseos está llena (máximo 100 productos). Quita alguno para guardar otro.',
  'newsletter-link-invalid':
    'Este enlace ya no sirve. Puede que ya lo hayas usado, que tenga más de 7 días o que esté incompleto. Vuelve a suscribirte y te enviaremos uno nuevo.',
  // Returns
  'order-not-delivered': 'Solo puedes pedir una devolución cuando el pedido está entregado.',
  'return-window-closed':
    'El plazo para pedir una devolución terminó: son 10 días desde la entrega.',
  'return-units-unavailable':
    'Algunas unidades ya están en otra solicitud de devolución. Revisa las cantidades.',
  'return-request-state': 'Esta solicitud cambió de estado. Actualizamos los datos.',
  'refund-failed':
    'La pasarela no pudo hacer el reembolso. La solicitud quedó con reembolso fallido; puedes reintentarlo.',
  // Administration
  'stale-version':
    'Otra persona cambió este producto mientras lo editabas. Tus cambios no se guardaron. Recarga para ver la versión actual y vuelve a hacerlos.',
  'stale-stock-version':
    'El stock cambió mientras hacías el ajuste. Recarga para ver la cantidad actual.',
  'insufficient-stock': 'Con este ajuste el stock quedaría bajo cero.',
  'isbn-already-in-use': 'Ya hay un producto con este ISBN.',
  'volume-already-in-use': 'Ese número de volumen ya existe en la serie.',
  'product-not-deletable': 'Solo se pueden eliminar borradores. Retíralo de la tienda en su lugar.',
  'offer-overlap': 'Ya hay una oferta en esas fechas. Cambia el periodo o edita la existente.',
  'status-transition-not-allowed':
    'Este cambio de estado ya no es posible. Actualizamos los datos.',
  'classification-name-already-in-use': 'Ya existe un género con ese nombre.',
  'classification-in-use': 'Hay productos que lo usan, así que no se puede eliminar.',
  'collection-without-products': 'Añade productos a la colección antes de mostrarla en el inicio.',
  'collection-slug-taken': 'Ya existe una colección con esa dirección.',
  'last-admin': 'No se puede: es el último administrador habilitado.',
  'self-administration': 'No puedes bloquear tu propia cuenta ni cambiar tu rol.',
  'user-not-found': NOT_FOUND_PAGE_MESSAGE,
  'invalid-report-period': 'Revisa las fechas: "Desde" no puede ser posterior a "Hasta".',
  'invalid-audit-filter': 'Revisa los filtros: la combinación no es válida.',
} as const

export type ProblemType = keyof typeof PROBLEM_MESSAGES

const CLASSIFICATION_NAME_IN_USE = {
  genre: 'Ya existe un género con ese nombre.',
  series: 'Ya existe una serie con ese nombre.',
  author: 'Ya existe un autor con ese nombre.',
  publisher: 'Ya existe una editorial con ese nombre.',
} as const

const STATUS_MESSAGES: Record<number, string> = {
  400: GENERIC_SAVE_MESSAGE,
  401: SESSION_EXPIRED_MESSAGE,
  403: FORBIDDEN_MESSAGE,
  404: 'Esto ya no existe. Actualizamos la lista.',
  405: GENERIC_SAVE_MESSAGE,
  409: 'Los datos cambiaron mientras trabajabas. Recarga para ver la versión actual.',
  415: GENERIC_SAVE_MESSAGE,
  422: GENERIC_SAVE_MESSAGE,
}

/** Codes the store words for the customer; the administration reads them differently. */
const ADMIN_MESSAGES: Partial<Record<ProblemType, string>> = {
  'review-status-conflict': STATUS_MESSAGES[409],
  'order-status-conflict': 'Este cambio de estado ya no es posible. Actualizamos los datos.',
  'payment-gateway-unavailable':
    'No pudimos conectar con el medio de pago y no se hizo el reembolso. El pedido sigue pagado: inténtalo otra vez en unos minutos.',
}

export interface MessageOptions {
  /** Whether the failed call was loading a page or saving something. Default: `save`. */
  intent?: 'load' | 'save'
  /** Kind of classification for `classification-name-already-in-use`. */
  subject?: keyof typeof CLASSIFICATION_NAME_IN_USE
  /** Administration has its own text for the codes in `ADMIN_MESSAGES`. */
  audience?: 'customer' | 'admin'
  /** The contact form has its own texts for rate limits and server failures. */
  form?: 'contact'
}

export function isProblemType(type: string | null): type is ProblemType {
  return type !== null && Object.hasOwn(PROBLEM_MESSAGES, type)
}

/**
 * The only place that turns an API error into text for the user: first the problem code,
 * then the HTTP status, then a generic text. The backend `detail` is never shown.
 */
export function toUserMessage(error: unknown, options: MessageOptions = {}): string {
  const apiError = error instanceof ApiError ? error : ApiError.network(error)
  const { type, status } = apiError

  if (isProblemType(type)) {
    if (type === 'classification-name-already-in-use' && options.subject) {
      return CLASSIFICATION_NAME_IN_USE[options.subject]
    }
    if (options.audience === 'admin' && type in ADMIN_MESSAGES) return ADMIN_MESSAGES[type]!
    return PROBLEM_MESSAGES[type]
  }

  if (status === 429) return rateLimitMessage(apiError, options)
  if (status === 0 || status >= 500) {
    if (options.form === 'contact') return CONTACT_FAILED_MESSAGE
    return options.intent === 'load' ? GENERIC_LOAD_MESSAGE : GENERIC_SAVE_MESSAGE
  }
  return STATUS_MESSAGES[status] ?? GENERIC_SAVE_MESSAGE
}

const CONTACT_FAILED_MESSAGE =
  'No pudimos enviar tu mensaje. Lo que escribiste sigue aquí: inténtalo otra vez en unos minutos.'

function rateLimitMessage(error: ApiError, options: MessageOptions) {
  if (options.form === 'contact') {
    return 'Enviaste varios mensajes seguidos. Inténtalo de nuevo en una hora.'
  }
  const minutes = error.retryAfterSeconds
    ? Math.max(1, Math.ceil(error.retryAfterSeconds / 60))
    : null
  const wait = minutes === null ? 'unos minutos' : minutes === 1 ? '1 minuto' : `${minutes} minutos`
  return `Hiciste muchos intentos seguidos. Espera ${wait} e inténtalo de nuevo.`
}

/** Field messages from a 400: capital letter first and a final period, as the guide asks. */
export function fieldMessages(error: unknown): Record<string, string> {
  if (!(error instanceof ApiError)) return {}
  const entries = error.errors.map(({ field, message }: FieldError) => [field, polish(message)])
  return Object.fromEntries(entries)
}

function polish(message: string) {
  const trimmed = message.trim()
  if (!trimmed) return trimmed
  const capitalized = trimmed[0].toUpperCase() + trimmed.slice(1)
  return /[.!?…]$/.test(capitalized) ? capitalized : `${capitalized}.`
}
