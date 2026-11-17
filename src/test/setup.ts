import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'

import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  cleanup()
  server.resetHandlers()
})
afterAll(() => server.close())

// Node's fetch needs absolute URLs; the app calls relative ones (`/api/v1/...`) like a browser.
const nativeFetch = globalThis.fetch
globalThis.fetch = (input, init) =>
  typeof input === 'string' && input.startsWith('/')
    ? nativeFetch(new URL(input, window.location.origin), init)
    : nativeFetch(input, init)
