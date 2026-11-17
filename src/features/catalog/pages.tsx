import { useMemo } from 'react'
import { Navigate, useSearchParams } from 'react-router'

import type { ListingPreset } from './listing'
import { ListingTemplate } from './ListingTemplate'

const HOME = { label: 'Inicio', to: '/' }

const CATALOG: ListingPreset = { defaultSort: 'relevance' }
const MANGA: ListingPreset = { fixed: { type: 'MANGA' }, defaultSort: 'relevance' }
const COMICS: ListingPreset = { fixed: { type: 'COMIC' }, defaultSort: 'relevance' }
const BOOKS: ListingPreset = { fixed: { type: 'LIBRO' }, defaultSort: 'relevance' }
const DEALS: ListingPreset = { fixed: { onSale: true }, defaultSort: 'relevance' }
const BEST_SELLERS: ListingPreset = { defaultSort: 'bestSelling' }
const UPCOMING: ListingPreset = { fixed: { upcoming: true }, defaultSort: 'publicationDate,asc' }

/** T2 · `/catalog` */
export function CatalogPage() {
  return (
    <ListingTemplate
      preset={CATALOG}
      breadcrumb={[HOME, { label: 'Catálogo' }]}
      title="Catálogo"
      subtitle="Manga, cómics y libros en español, con despacho a todo Chile."
    />
  )
}

/** T3 · `/manga` */
export function MangaPage() {
  return (
    <ListingTemplate
      preset={MANGA}
      breadcrumb={[HOME, { label: 'Manga' }]}
      title="Manga"
      subtitle="Series y tomos sueltos, en español."
    />
  )
}

/** T3 · `/comics` */
export function ComicsPage() {
  return (
    <ListingTemplate
      preset={COMICS}
      breadcrumb={[HOME, { label: 'Cómics' }]}
      title="Cómics"
      subtitle="Superhéroes, novela gráfica y mucho más."
    />
  )
}

/** T3 · `/books` */
export function BooksPage() {
  return (
    <ListingTemplate
      preset={BOOKS}
      breadcrumb={[HOME, { label: 'Libros' }]}
      title="Libros"
      subtitle="Novela, ensayo y clásicos."
    />
  )
}

/** T5 · `/deals` */
export function DealsPage() {
  return (
    <ListingTemplate
      preset={DEALS}
      breadcrumb={[HOME, { label: 'Ofertas' }]}
      title="Ofertas"
      subtitle="Títulos con precio rebajado por tiempo limitado."
    />
  )
}

/** T6 · `/best-sellers` */
export function BestSellersPage() {
  return (
    <ListingTemplate
      preset={BEST_SELLERS}
      breadcrumb={[HOME, { label: 'Más vendidos' }]}
      title="Más vendidos"
      subtitle="Lo que más se ha comprado en los últimos 30 días."
    />
  )
}

/** T7 · `/upcoming` */
export function UpcomingPage() {
  return (
    <ListingTemplate
      preset={UPCOMING}
      mode="notify"
      breadcrumb={[HOME, { label: 'Próximos lanzamientos' }]}
      title="Próximos lanzamientos"
      subtitle="Pide que te avisemos y te escribiremos cuando lleguen."
    />
  )
}

/** T4 · `/search?q=` (without text it is the catalog) */
export function SearchPage() {
  const [params] = useSearchParams()
  const q = params.get('q')?.trim().slice(0, 100) ?? ''
  const preset = useMemo<ListingPreset>(() => ({ fixed: { q }, defaultSort: 'relevance' }), [q])
  if (!q) return <Navigate to="/catalog" replace />
  return (
    <ListingTemplate
      preset={preset}
      breadcrumb={[HOME, { label: 'Búsqueda' }]}
      title={`Resultados para “${q}”`}
    />
  )
}
