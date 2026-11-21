import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { toast } from 'sonner'
import { afterAll, afterEach, beforeAll } from 'vitest'

import { server } from './server'

// The 1 s default is too tight for a cold lazy route when the machine is busy running ~90 files in parallel.
configure({ asyncUtilTimeout: 3000 })

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => {
  // Toasts live in a module-level store: one test's message must not show up in the next one.
  toast.dismiss()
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

// jsdom has no modal `<dialog>`: this stand-in opens and closes it and fires `close`.
HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
  this.setAttribute('open', '')
}
HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
  if (!this.hasAttribute('open')) return
  this.removeAttribute('open')
  this.dispatchEvent(new Event('close'))
}

// jsdom has no pointer capture; the toasts call it when a button inside them is pressed.
Element.prototype.setPointerCapture ??= () => undefined
Element.prototype.releasePointerCapture ??= () => undefined
Element.prototype.hasPointerCapture ??= () => false
