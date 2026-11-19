import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'

import { routes } from '@/app/routes'
import type { AddressResponse } from '@/shared/api/generated/model'
import { CUSTOMER, problem, renderRoutes, signedIn } from '@/test/render'
import { server } from '@/test/server'

import { address, page } from '../checkout/test-data'

const HOME = address({ id: 'a-1', isDefault: true })
const WORK = address({
  id: 'a-2',
  recipient: 'Javier Rojas',
  street: 'Los Aromos 88',
  complement: null,
  commune: 'Viña del Mar',
  region: 'VS',
  isDefault: false,
})

function mockAddresses(initial: AddressResponse[]) {
  signedIn(CUSTOMER)
  let list = [...initial]
  const calls = {
    created: [] as unknown[],
    updated: [] as unknown[],
    deleted: [] as string[],
    defaults: [] as unknown[],
  }
  server.use(
    http.get('/api/v1/users/me/addresses', () => HttpResponse.json(page(list))),
    http.post('/api/v1/users/me/addresses', async ({ request }) => {
      const body = (await request.json()) as Partial<AddressResponse> & { makeDefault?: boolean }
      calls.created.push(body)
      const created = address({ ...body, id: 'a-new', isDefault: Boolean(body.makeDefault) })
      list = [...list, created]
      return HttpResponse.json(created, { status: 201 })
    }),
    http.put('/api/v1/users/me/addresses/:id', async ({ request, params }) => {
      const body = await request.json()
      calls.updated.push({ id: params.id, ...(body as object) })
      return HttpResponse.json(list.find((item) => item.id === params.id))
    }),
    http.delete('/api/v1/users/me/addresses/:id', ({ params }) => {
      calls.deleted.push(String(params.id))
      list = list.filter((item) => item.id !== params.id)
      return new HttpResponse(null, { status: 204 })
    }),
    http.put('/api/v1/users/me/default-address', async ({ request }) => {
      const body = (await request.json()) as { addressId: string }
      calls.defaults.push(body)
      list = list.map((item) => ({ ...item, isDefault: item.id === body.addressId }))
      return HttpResponse.json(list.find((item) => item.id === body.addressId))
    }),
  )
  return calls
}

async function openAddresses() {
  renderRoutes(routes, '/account/addresses')
  return screen.findByRole('heading', { level: 1, name: 'Direcciones' })
}

const cards = () =>
  within(screen.getByRole('list', { name: 'Direcciones guardadas' })).getAllByRole('listitem')

describe('addresses (T25)', () => {
  it('lists the default first and makes another one the default', async () => {
    const calls = mockAddresses([WORK, HOME])
    const user = userEvent.setup()
    await openAddresses()

    await waitFor(() => expect(cards()).toHaveLength(2))
    const [first, second] = cards()
    expect(first).toHaveTextContent('Camila Rojas')
    expect(first).toHaveTextContent('Predeterminada')
    expect(first).toHaveTextContent('Av. Providencia 1234, Depto. 502')
    expect(first).toHaveTextContent('Providencia, Metropolitana de Santiago')
    expect(
      within(first).queryByRole('button', { name: /Usar como predeterminada/ }),
    ).not.toBeInTheDocument()

    await user.click(within(second).getByRole('button', { name: /Usar como predeterminada/ }))

    expect(await screen.findByText('Dirección predeterminada actualizada.')).toBeInTheDocument()
    expect(calls.defaults).toEqual([{ addressId: 'a-2' }])
    await waitFor(() => expect(cards()[0]).toHaveTextContent('Javier Rojas'))
  })

  it('adds an address after checking the required fields', async () => {
    const calls = mockAddresses([HOME])
    const user = userEvent.setup()
    await openAddresses()

    await user.click(await screen.findByRole('button', { name: 'Agregar dirección' }))
    const dialog = await screen.findByRole('dialog', { name: 'Nueva dirección' })
    const makeDefault = within(dialog).getByRole('checkbox', {
      name: 'Usar como dirección predeterminada',
    })
    expect(makeDefault).not.toBeChecked()
    expect(makeDefault).toBeEnabled()

    await user.click(within(dialog).getByRole('button', { name: 'Guardar dirección' }))
    expect(within(dialog).getByText('Ingresa el nombre de quien recibe.')).toBeInTheDocument()
    expect(within(dialog).getByText('Elige una región.')).toBeInTheDocument()
    expect(within(dialog).getByText('Elige una comuna.')).toBeInTheDocument()
    expect(within(dialog).getByText('Ingresa la calle y el número.')).toBeInTheDocument()
    expect(calls.created).toEqual([])

    await user.type(within(dialog).getByRole('textbox', { name: 'Destinatario' }), 'Ana Soto')
    await user.type(within(dialog).getByRole('textbox', { name: 'Teléfono' }), '+56 9 1111 2222')
    await user.selectOptions(within(dialog).getByRole('combobox', { name: 'Región' }), 'RM')
    await user.selectOptions(within(dialog).getByRole('combobox', { name: 'Comuna' }), 'Ñuñoa')
    await user.type(
      within(dialog).getByRole('textbox', { name: 'Calle y número' }),
      'Irarrázaval 100',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Guardar dirección' }))

    expect(await screen.findByText('Dirección guardada.')).toBeInTheDocument()
    expect(calls.created).toEqual([
      {
        recipient: 'Ana Soto',
        phone: '+56 9 1111 2222',
        region: 'RM',
        commune: 'Ñuñoa',
        street: 'Irarrázaval 100',
        complement: null,
        postalCode: null,
        makeDefault: false,
      },
    ])
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    await waitFor(() => expect(cards()).toHaveLength(2))
  })

  it('shows the empty state and forces the first address to be the default', async () => {
    mockAddresses([])
    const user = userEvent.setup()
    await openAddresses()

    expect(await screen.findByText('Aún no tienes direcciones')).toBeInTheDocument()
    expect(screen.getByText('Guárdalas aquí para elegirlas rápido al comprar.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Agregar dirección' }))

    const dialog = await screen.findByRole('dialog', { name: 'Nueva dirección' })
    const makeDefault = within(dialog).getByRole('checkbox', {
      name: 'Usar como dirección predeterminada',
    })
    expect(makeDefault).toBeChecked()
    expect(makeDefault).toBeDisabled()
  })

  it('edits the default address with its option locked', async () => {
    const calls = mockAddresses([HOME, WORK])
    const user = userEvent.setup()
    await openAddresses()
    await waitFor(() => expect(cards()).toHaveLength(2))

    await user.click(within(cards()[0]).getByRole('button', { name: /Editar/ }))
    const dialog = await screen.findByRole('dialog', { name: 'Editar dirección' })
    expect(within(dialog).getByRole('textbox', { name: 'Calle y número' })).toHaveValue(
      'Av. Providencia 1234',
    )
    expect(within(dialog).getByRole('combobox', { name: 'Comuna' })).toHaveValue('Providencia')
    const makeDefault = within(dialog).getByRole('checkbox', {
      name: 'Usar como dirección predeterminada',
    })
    expect(makeDefault).toBeChecked()
    expect(makeDefault).toBeDisabled()

    const street = within(dialog).getByRole('textbox', { name: 'Calle y número' })
    await user.clear(street)
    await user.type(street, 'Av. Providencia 1300')
    await user.click(within(dialog).getByRole('button', { name: 'Guardar dirección' }))

    expect(await screen.findByText('Dirección actualizada.')).toBeInTheDocument()
    expect(calls.updated).toEqual([
      expect.objectContaining({ id: 'a-1', street: 'Av. Providencia 1300', makeDefault: true }),
    ])
  })

  it('deletes the default address after confirming', async () => {
    const calls = mockAddresses([HOME, WORK])
    const user = userEvent.setup()
    await openAddresses()
    await waitFor(() => expect(cards()).toHaveLength(2))

    await user.click(within(cards()[0]).getByRole('button', { name: /Eliminar/ }))
    const dialog = await screen.findByRole('dialog', { name: '¿Eliminar esta dirección?' })
    expect(dialog).toHaveTextContent('Av. Providencia 1234, Providencia.')
    expect(dialog).toHaveTextContent('Los pedidos que ya hiciste no cambian.')
    expect(dialog).toHaveTextContent('La dirección más reciente pasará a ser la predeterminada.')
    expect(within(dialog).getByRole('button', { name: 'Volver' })).toHaveFocus()

    await user.click(within(dialog).getByRole('button', { name: 'Eliminar' }))

    expect(await screen.findByText('Dirección eliminada.')).toBeInTheDocument()
    expect(calls.deleted).toEqual(['a-1'])
    await waitFor(() => expect(cards()).toHaveLength(1))
  })

  it('does not warn about the default when deleting another address', async () => {
    mockAddresses([HOME, WORK])
    const user = userEvent.setup()
    await openAddresses()
    await waitFor(() => expect(cards()).toHaveLength(2))

    await user.click(within(cards()[1]).getByRole('button', { name: /Eliminar/ }))
    const dialog = await screen.findByRole('dialog', { name: '¿Eliminar esta dirección?' })
    expect(dialog).not.toHaveTextContent('pasará a ser la predeterminada')
  })

  it('disables adding at 10 addresses', async () => {
    mockAddresses(
      Array.from({ length: 10 }, (_, index) =>
        address({ id: `a-${index}`, isDefault: index === 0 }),
      ),
    )
    await openAddresses()

    const add = await screen.findByRole('button', { name: 'Agregar dirección' })
    await waitFor(() => expect(add).toBeDisabled())
    expect(
      screen.getByText('Puedes guardar hasta 10 direcciones. Elimina una para agregar otra.'),
    ).toBeInTheDocument()
  })

  it('shows the form notice when the API refuses an 11th address (address-limit-reached)', async () => {
    mockAddresses([HOME])
    server.use(
      http.post('/api/v1/users/me/addresses', () =>
        problem(409, { type: 'urn:mangateca:problem:address-limit-reached' }),
      ),
    )
    const user = userEvent.setup()
    await openAddresses()
    await user.click(await screen.findByRole('button', { name: 'Agregar dirección' }))
    const dialog = await screen.findByRole('dialog', { name: 'Nueva dirección' })
    await user.type(within(dialog).getByRole('textbox', { name: 'Destinatario' }), 'Ana Soto')
    await user.type(within(dialog).getByRole('textbox', { name: 'Teléfono' }), '+56911112222')
    await user.selectOptions(within(dialog).getByRole('combobox', { name: 'Región' }), 'RM')
    await user.selectOptions(within(dialog).getByRole('combobox', { name: 'Comuna' }), 'Ñuñoa')
    await user.type(
      within(dialog).getByRole('textbox', { name: 'Calle y número' }),
      'Irarrázaval 1',
    )
    await user.click(within(dialog).getByRole('button', { name: 'Guardar dirección' }))

    expect(
      await within(dialog).findByText(
        'Ya tienes 10 direcciones, el máximo. Elimina una para añadir otra.',
      ),
    ).toBeInTheDocument()
  })

  it('reloads the list when the address no longer exists (address-not-found)', async () => {
    mockAddresses([HOME, WORK])
    let listed = 0
    server.use(
      http.get('/api/v1/users/me/addresses', () => {
        listed += 1
        return HttpResponse.json(page(listed === 1 ? [HOME, WORK] : [HOME]))
      }),
      http.put('/api/v1/users/me/default-address', () =>
        problem(404, { type: 'urn:mangateca:problem:address-not-found' }),
      ),
    )
    const user = userEvent.setup()
    await openAddresses()
    await waitFor(() => expect(cards()).toHaveLength(2))

    await user.click(within(cards()[1]).getByRole('button', { name: /Usar como predeterminada/ }))

    expect(
      await screen.findByText('Esa dirección ya no existe. Actualizamos la lista.'),
    ).toBeInTheDocument()
    await waitFor(() => expect(cards()).toHaveLength(1))
  })
})
