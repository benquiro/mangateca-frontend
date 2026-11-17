import { ApiError } from './api-error'
import { createQueryClient, shouldRetryRead } from './query-client'

describe('retry policy', () => {
  it.each([400, 401, 403, 404, 409, 422, 429])('never retries a %i', (status) => {
    expect(shouldRetryRead(0, new ApiError({ status }))).toBe(false)
  })

  it.each([500, 502, 503, 504, 0])('retries a %i at most twice', (status) => {
    const error = new ApiError({ status })

    expect(shouldRetryRead(0, error)).toBe(true)
    expect(shouldRetryRead(1, error)).toBe(true)
    expect(shouldRetryRead(2, error)).toBe(false)
  })

  it('does not retry errors that are not API errors', () => {
    expect(shouldRetryRead(0, new Error('bug'))).toBe(false)
  })

  it('applies to reads and never to writes', () => {
    const defaults = createQueryClient().getDefaultOptions()

    expect(defaults.queries?.retry).toBe(shouldRetryRead)
    expect(defaults.mutations?.retry).toBe(false)
  })
})
