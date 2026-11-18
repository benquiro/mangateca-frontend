import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { renderWithApp, visitor } from '@/test/render'
import { server } from '@/test/server'

import { NotifyButton } from './NotifyButton'

describe('NotifyButton notified state', () => {
  it.each(['link', 'button'] as const)(
    '%s: stays at full opacity with aria-disabled and ignores clicks',
    async (appearance) => {
      visitor()
      let requests = 0
      server.use(
        http.put('/api/v1/users/me/wishlist-items/:id', () => {
          requests += 1
          return new HttpResponse(null, { status: 204 })
        }),
      )
      renderWithApp(
        <NotifyButton
          productId="p-1"
          name="Frieren"
          returnTo="/"
          appearance={appearance}
          alreadyNotified
        />,
      )

      const button = await screen.findByRole('button', { name: 'Te avisaremos' })
      expect(button).not.toBeDisabled()
      expect(button).toHaveAttribute('aria-disabled', 'true')
      await userEvent.click(button)
      expect(requests).toBe(0)
    },
  )
})
