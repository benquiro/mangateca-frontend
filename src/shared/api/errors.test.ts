import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { ApiError } from './api-error'
import {
  fieldMessages,
  GENERIC_LOAD_MESSAGE,
  GENERIC_SAVE_MESSAGE,
  isProblemType,
  PROBLEM_MESSAGES,
  SESSION_EXPIRED_MESSAGE,
  toUserMessage,
} from './errors'

// `docs/` is not versioned, so the checks against it run only where the folder exists.
const docsDir = path.resolve(import.meta.dirname, '../../../docs')
const hasDocs =
  existsSync(path.join(docsDir, 'errores-frontend.md')) &&
  existsSync(path.join(docsDir, 'design/guia-de-diseno.md'))
const readDoc = (file: string) => (hasDocs ? readFileSync(path.join(docsDir, file), 'utf8') : '')
const catalog = readDoc('errores-frontend.md')
const guide = readDoc('design/guia-de-diseno.md')
// Texts marked ✓ in the catalog are defined in the design guide; the catalog escapes quotes (`\"Desde\"`).
const catalogText = (catalog + guide).replaceAll('\\"', '"')

function problem(
  type: string,
  status = 409,
  extra: ConstructorParameters<typeof ApiError>[0] | object = {},
) {
  return new ApiError({ status, type, ...extra })
}

describe.skipIf(!hasDocs)('problem catalog vs docs/errores-frontend.md', () => {
  const documentedCodes = [...catalog.matchAll(/^\| `([a-z]+(?:-[a-z]+)+)` \|/gm)].map(
    ([, code]) => code,
  )

  it('has exactly the 48 codes of docs/errores-frontend.md', () => {
    expect(new Set(documentedCodes).size).toBe(48)
    expect(Object.keys(PROBLEM_MESSAGES).sort()).toEqual([...new Set(documentedCodes)].sort())
  })

  it.each(Object.entries(PROBLEM_MESSAGES))(
    'the text of %s appears in the catalog or the design guide',
    (_code, message) => {
      expect(catalogText.includes(message), message).toBe(true)
    },
  )
})

describe('problem catalog', () => {
  it.each(Object.entries(PROBLEM_MESSAGES))('code %s shows its catalog text', (code, message) => {
    expect(toUserMessage(problem(code))).toBe(message)
  })

  it('shows the same text for a locked account as for wrong credentials', () => {
    expect(toUserMessage(problem('account-locked', 429))).toBe(
      toUserMessage(problem('invalid-credentials', 401)),
    )
  })

  it('names the kind of classification in classification-name-already-in-use', () => {
    const error = problem('classification-name-already-in-use')

    expect(toUserMessage(error, { subject: 'genre' })).toBe('Ya existe un género con ese nombre.')
    expect(toUserMessage(error, { subject: 'series' })).toBe('Ya existe una serie con ese nombre.')
    expect(toUserMessage(error, { subject: 'author' })).toBe('Ya existe un autor con ese nombre.')
    expect(toUserMessage(error, { subject: 'publisher' })).toBe(
      'Ya existe una editorial con ese nombre.',
    )
  })

  it('shows the generic conflict text for review-status-conflict in the administration', () => {
    const error = problem('review-status-conflict')

    expect(toUserMessage(error)).toBe(PROBLEM_MESSAGES['review-status-conflict'])
    expect(toUserMessage(error, { audience: 'admin' })).toBe(
      'Los datos cambiaron mientras trabajabas. Recarga para ver la versión actual.',
    )
  })

  it('gives the administration its own text for the order conflicts, and the store keeps its own', () => {
    const conflict = problem('order-status-conflict')
    const gateway = problem('payment-gateway-unavailable')

    expect(toUserMessage(conflict)).toBe('Este pedido ya no se puede cancelar.')
    expect(toUserMessage(conflict, { audience: 'admin' })).toBe(
      'Este cambio de estado ya no es posible. Actualizamos los datos.',
    )
    expect(toUserMessage(gateway)).toBe(PROBLEM_MESSAGES['payment-gateway-unavailable'])
    expect(toUserMessage(gateway, { audience: 'admin' })).toBe(
      'No pudimos conectar con el medio de pago y no se hizo el reembolso. El pedido sigue pagado: inténtalo otra vez en unos minutos.',
    )
  })

  it('recognizes only catalog codes', () => {
    expect(isProblemType('wishlist-full')).toBe(true)
    expect(isProblemType('toString')).toBe(false)
    expect(isProblemType(null)).toBe(false)
  })
})

describe('generic texts by status', () => {
  it.each([
    [400, GENERIC_SAVE_MESSAGE],
    [401, SESSION_EXPIRED_MESSAGE],
    [403, 'No tienes permiso para hacer esto.'],
    [404, 'Esto ya no existe. Actualizamos la lista.'],
    [405, GENERIC_SAVE_MESSAGE],
    [409, 'Los datos cambiaron mientras trabajabas. Recarga para ver la versión actual.'],
    [415, GENERIC_SAVE_MESSAGE],
    [422, GENERIC_SAVE_MESSAGE],
    [418, GENERIC_SAVE_MESSAGE],
  ])('status %i without a known code', (status, message) => {
    expect(toUserMessage(new ApiError({ status }))).toBe(message)
  })

  it('treats an unknown problem code like a missing one', () => {
    expect(toUserMessage(problem('brand-new-code', 409))).toBe(
      'Los datos cambiaron mientras trabajabas. Recarga para ver la versión actual.',
    )
  })

  it.each([500, 502, 503, 504, 0])('status %i uses the load or save text by intent', (status) => {
    const error = new ApiError({ status })

    expect(toUserMessage(error, { intent: 'load' })).toBe(GENERIC_LOAD_MESSAGE)
    expect(toUserMessage(error)).toBe(GENERIC_SAVE_MESSAGE)
  })

  it('rounds the 429 wait up to whole minutes', () => {
    const wait = (seconds: number | null) =>
      toUserMessage(new ApiError({ status: 429, retryAfterSeconds: seconds }))

    expect(wait(900)).toBe(
      'Hiciste muchos intentos seguidos. Espera 15 minutos e inténtalo de nuevo.',
    )
    expect(wait(61)).toBe(
      'Hiciste muchos intentos seguidos. Espera 2 minutos e inténtalo de nuevo.',
    )
    expect(wait(10)).toBe('Hiciste muchos intentos seguidos. Espera 1 minuto e inténtalo de nuevo.')
    expect(wait(null)).toBe(
      'Hiciste muchos intentos seguidos. Espera unos minutos e inténtalo de nuevo.',
    )
  })

  it('uses the contact form texts for its rate limit and server failures', () => {
    expect(toUserMessage(new ApiError({ status: 429 }), { form: 'contact' })).toBe(
      'Enviaste varios mensajes seguidos. Inténtalo de nuevo en una hora.',
    )
    expect(toUserMessage(new ApiError({ status: 503 }), { form: 'contact' })).toBe(
      'No pudimos enviar tu mensaje. Lo que escribiste sigue aquí: inténtalo otra vez en unos minutos.',
    )
  })

  it('never shows the backend detail', () => {
    const error = new ApiError({ status: 409, detail: 'SQL constraint uq_isbn violated' })

    expect(toUserMessage(error)).not.toContain('SQL')
  })

  it('falls back to the network text for anything that is not an ApiError', () => {
    expect(toUserMessage(new TypeError('boom'))).toBe(GENERIC_SAVE_MESSAGE)
  })
})

describe('fieldMessages', () => {
  it('capitalizes each backend message and ends it with a period', () => {
    const error = new ApiError({
      status: 400,
      errors: [
        { field: 'email', message: 'debe ser un correo válido' },
        { field: 'name', message: 'No puede estar vacío.' },
      ],
    })

    expect(fieldMessages(error)).toEqual({
      email: 'Debe ser un correo válido.',
      name: 'No puede estar vacío.',
    })
  })

  it('returns nothing for errors without fields', () => {
    expect(fieldMessages(new ApiError({ status: 500 }))).toEqual({})
    expect(fieldMessages(new Error('x'))).toEqual({})
  })
})

describe('ApiError safety', () => {
  it('keeps the backend detail out of message', () => {
    const error = new ApiError({ status: 409, detail: 'SQL constraint uq_isbn violated' })

    expect(error.message).not.toContain('SQL')
    expect(error.detail).toBe('SQL constraint uq_isbn violated')
  })

  it.each(['__proto__', 'constructor', 'toString', 'hasOwnProperty'])(
    'falls back to the status text for the hostile code %s',
    (type) => {
      expect(toUserMessage(new ApiError({ status: 409, type }))).toBe(
        'Los datos cambiaron mientras trabajabas. Recarga para ver la versión actual.',
      )
    },
  )

  it('keeps a hostile __proto__ key as plain data', () => {
    const response = new Response(null, { status: 409 })
    const body = JSON.parse('{"type":"about:blank","__proto__":{"polluted":true},"lines":[1]}')

    const error = ApiError.fromProblem(response, body)

    expect(Object.getPrototypeOf(error.extensions)).toBe(Object.prototype)
    expect(({} as Record<string, unknown>).polluted).toBeUndefined()
    expect(error.extensions.lines).toEqual([1])
  })
})
