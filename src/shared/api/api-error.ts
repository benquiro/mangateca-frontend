const PROBLEM_TYPE_PREFIX = 'urn:mangateca:problem:'

export interface FieldError {
  field: string
  message: string
}

interface ProblemBody {
  type?: unknown
  status?: unknown
  detail?: unknown
  errors?: unknown
  requestId?: unknown
  properties?: unknown
  [key: string]: unknown
}

const KNOWN_PROBLEM_KEYS = new Set([
  'type',
  'title',
  'status',
  'detail',
  'instance',
  'errors',
  'requestId',
  'properties',
])

/** Typed error thrown for every failed API call (status 0 means no response). */
export class ApiError extends Error {
  readonly status: number
  /** Code after `urn:mangateca:problem:`; `null` for `about:blank` or no body. */
  readonly type: string | null
  readonly errors: FieldError[]
  readonly requestId: string | null
  readonly retryAfterSeconds: number | null
  /** Backend text for logs only; never show it to the user. */
  readonly detail: string | null
  /** Extra problem properties, such as `lines` in `cart-not-purchasable`. */
  readonly extensions: Record<string, unknown>

  constructor(init: {
    status: number
    type?: string | null
    detail?: string
    errors?: FieldError[]
    requestId?: string | null
    retryAfterSeconds?: number | null
    extensions?: Record<string, unknown>
  }) {
    // `message` is what screens might render by mistake, so it never carries the backend `detail`.
    super(`Request failed with status ${init.status}`)
    this.name = 'ApiError'
    this.status = init.status
    this.type = init.type ?? null
    this.errors = init.errors ?? []
    this.requestId = init.requestId ?? null
    this.retryAfterSeconds = init.retryAfterSeconds ?? null
    this.detail = init.detail ?? null
    this.extensions = init.extensions ?? {}
  }

  get isNetworkError() {
    return this.status === 0
  }

  static network(cause?: unknown) {
    const error = new ApiError({ status: 0, detail: 'No response from the server' })
    error.cause = cause
    return error
  }

  static fromProblem(response: Response, body: unknown) {
    const problem: ProblemBody = isRecord(body) ? body : {}
    const type = typeof problem.type === 'string' ? parseProblemType(problem.type) : null
    const retryAfter = Number(response.headers.get('Retry-After'))
    const requestId =
      typeof problem.requestId === 'string'
        ? problem.requestId
        : response.headers.get('X-Request-Id')

    // `Object.fromEntries` creates plain own properties, so a hostile `__proto__` key stays data.
    const extensions: Record<string, unknown> = Object.fromEntries([
      ...(isRecord(problem.properties) ? Object.entries(problem.properties) : []),
      ...Object.entries(problem).filter(([key]) => !KNOWN_PROBLEM_KEYS.has(key)),
    ])

    return new ApiError({
      status: response.status,
      type,
      detail: typeof problem.detail === 'string' ? problem.detail : undefined,
      errors: parseFieldErrors(problem.errors),
      requestId,
      retryAfterSeconds: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter : null,
      extensions,
    })
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

function parseProblemType(type: string) {
  return type.startsWith(PROBLEM_TYPE_PREFIX) ? type.slice(PROBLEM_TYPE_PREFIX.length) : null
}

function parseFieldErrors(errors: unknown): FieldError[] {
  if (!Array.isArray(errors)) return []
  return errors.filter(
    (item): item is FieldError =>
      isRecord(item) && typeof item.field === 'string' && typeof item.message === 'string',
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
