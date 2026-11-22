import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { ProductSummaryResponse } from '@/shared/api/generated/model'

import { ProductCard } from './ProductCard'

const ordinary: ProductSummaryResponse = {
  id: 'p-1',
  title: 'Frieren 11',
  price: 9990,
  available: true,
  lowStock: false,
}

function show(product: ProductSummaryResponse) {
  render(
    <MemoryRouter>
      <ProductCard product={product} />
    </MemoryRouter>,
  )
}

describe('ProductCard · label over the cover', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-11-21T12:00:00'))
  })
  afterEach(() => vi.useRealTimers())

  it.each([
    ['sold out', { available: false, lowStock: true }, 'Agotado'],
    ['not released yet', { publicationDate: '2026-12-12' }, 'Próximamente'],
    ['on sale', { offer: { previousPrice: 12000 }, lowStock: true }, 'Oferta'],
    ['low stock', { lowStock: true, addedAt: '2026-11-20T10:00:00Z' }, 'Últimas unidades'],
    ['new', { addedAt: '2026-11-20T10:00:00Z' }, 'Novedad'],
  ])('shows "%s" as its label', (_name, extra, text) => {
    show({ ...ordinary, ...extra })
    expect(screen.getByText(text)).toBeInTheDocument()
  })

  it('shows no label for an ordinary product', () => {
    show({ ...ordinary, addedAt: '2026-01-01T10:00:00Z' })
    for (const text of ['Agotado', 'Próximamente', 'Oferta', 'Últimas unidades', 'Novedad']) {
      expect(screen.queryByText(text)).not.toBeInTheDocument()
    }
  })
})
