import { http, HttpResponse } from 'msw'

import { server } from './server'

describe('MSW test setup', () => {
  it('answers relative API URLs with the handlers of the test', async () => {
    server.use(http.get('/api/v1/genres', () => HttpResponse.json([{ id: 1, name: 'Shonen' }])))

    const response = await fetch('/api/v1/genres')

    expect(await response.json()).toEqual([{ id: 1, name: 'Shonen' }])
  })

  it('fails requests that have no handler, so a test never reaches the real API', async () => {
    await expect(fetch('/api/v1/unmocked')).rejects.toThrow()
  })
})
