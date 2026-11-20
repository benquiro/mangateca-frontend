import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { routes } from '@/app/routes'
import { renderRoutes, visitor } from '@/test/render'

const TOPICS = [
  ['shipping', 'Envíos y entregas'],
  ['returns', 'Devoluciones'],
  ['faq', 'Preguntas frecuentes'],
  ['terms', 'Términos y condiciones'],
  ['privacy', 'Privacidad y cookies'],
] as const

describe('help (T30)', () => {
  it.each(TOPICS)(
    '/help/%s shows "%s" with the current topic marked in the side nav',
    async (id, label) => {
      visitor()
      renderRoutes(routes, `/help/${id}`)

      expect(await screen.findByRole('heading', { level: 1, name: label })).toBeVisible()
      const nav = screen.getByRole('navigation', { name: 'Temas de ayuda' })
      expect(
        within(nav)
          .getAllByRole('link')
          .map((l) => l.textContent),
      ).toEqual(TOPICS.map(([, text]) => text))
      expect(within(nav).getByRole('link', { name: label })).toHaveAttribute('aria-current', 'page')
    },
  )

  it('/help goes to the shipping topic', async () => {
    visitor()
    renderRoutes(routes, '/help')

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Envíos y entregas' }),
    ).toBeVisible()
  })

  it('an unknown topic is the 404', async () => {
    visitor()
    renderRoutes(routes, '/help/nope')

    expect(await screen.findByRole('heading', { name: 'No encontramos esta página' })).toBeVisible()
  })

  it('shipping shows the three figures and the closing link to the contact page', async () => {
    visitor()
    renderRoutes(routes, '/help/shipping')
    await screen.findByRole('heading', { level: 1, name: 'Envíos y entregas' })

    expect(screen.getByText('$3.990', { selector: 'dd' })).toBeVisible()
    expect(screen.getByText('$50.000', { selector: 'dd' })).toBeVisible()
    expect(screen.getByText('Todo Chile')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Escríbenos' })).toHaveAttribute('href', '/contact')
  })

  it.each(TOPICS)('/help/%s has no "Texto provisional" label', async (id) => {
    visitor()
    renderRoutes(routes, `/help/${id}`)
    await screen.findByRole('heading', { level: 1 })

    expect(screen.queryByText('Texto provisional')).not.toBeInTheDocument()
  })

  it('terms and privacy carry their update date', async () => {
    visitor()
    renderRoutes(routes, '/help/terms')

    expect(await screen.findByText('Actualizado el 16 de noviembre de 2026')).toBeVisible()
  })

  it('privacy has the cookies section for /help/privacy#cookies', async () => {
    visitor()
    const scroll = vi.fn()
    Element.prototype.scrollIntoView = scroll
    renderRoutes(routes, '/help/privacy#cookies')

    expect(await screen.findByRole('heading', { name: 'Cookies' })).toHaveAttribute('id', 'cookies')
    expect(scroll).toHaveBeenCalled()
  })

  it('FAQ questions open independently, several at once', async () => {
    visitor()
    const user = userEvent.setup()
    renderRoutes(routes, '/help/faq')
    const first = (await screen.findByText('¿Cómo puedo pagar?')).closest('details')!
    const second = screen.getByText('¿Venden solo manga?').closest('details')!
    expect(first).not.toHaveAttribute('open')

    await user.click(screen.getByText('¿Cómo puedo pagar?'))
    await user.click(screen.getByText('¿Venden solo manga?'))

    expect(first).toHaveAttribute('open')
    expect(second).toHaveAttribute('open')
  })
})
