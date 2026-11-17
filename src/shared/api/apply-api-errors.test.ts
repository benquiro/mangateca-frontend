import { ApiError } from './api-error'
import { applyApiErrors } from './apply-api-errors'

interface Values {
  email: string
  password: string
}

const validation = new ApiError({
  status: 400,
  errors: [
    { field: 'email', message: 'debe ser un correo válido' },
    { field: 'other', message: 'no es de este formulario' },
  ],
})

describe('applyApiErrors', () => {
  it('sets the message of each field of the form, with capital letter and period', () => {
    const setError = vi.fn()

    const applied = applyApiErrors<Values>(setError, validation, ['email', 'password'])

    expect(applied).toBe(true)
    expect(setError).toHaveBeenCalledTimes(1)
    expect(setError).toHaveBeenCalledWith('email', { message: 'Debe ser un correo válido.' })
  })

  it.each([
    ['an error with no field messages', new ApiError({ status: 500 })],
    ['an error that is not from the API', new Error('boom')],
    [
      'fields the form does not have',
      new ApiError({ status: 400, errors: [{ field: 'x', message: 'y' }] }),
    ],
  ])('returns false for %s so the form shows its notice', (_name, error) => {
    const setError = vi.fn()

    expect(applyApiErrors<Values>(setError, error, ['email', 'password'])).toBe(false)
    expect(setError).not.toHaveBeenCalled()
  })

  it('ignores field names inherited from Object.prototype', () => {
    const setError = vi.fn()
    const error = new ApiError({ status: 400, errors: [{ field: 'constructor', message: 'x' }] })

    expect(applyApiErrors<Values>(setError, error, ['email'])).toBe(false)
  })
})
