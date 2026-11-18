import { Library } from 'lucide-react'
import { useSearchParams } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import type { ListSeriesType, SeriesResponse } from '@/shared/api/generated/model'
import { EmptyState } from '@/shared/components/EmptyState'
import { PageHeader } from '@/shared/components/PageHeader'
import { cn } from '@/shared/lib/utils'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { LETTERS, letterOf } from './series'
import { SeriesCard } from './SeriesStack'
import { useAllSeries } from './useAllSeries'

const FILTERS = [
  { value: '', label: 'Todas' },
  { value: 'MANGA', label: 'Manga' },
  { value: 'COMIC', label: 'Cómics' },
  { value: 'LIBRO', label: 'Libros' },
] as const
type Filter = (typeof FILTERS)[number]['value']

const isFilter = (value: string | null): value is Filter =>
  FILTERS.some((filter) => filter.value === value)

/** Six columns on a desktop, like the product grids. */
const GRID = 'grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-4 sm:gap-x-6 sm:gap-y-10 lg:grid-cols-6'

/** T10 · `/series`: every series grouped by its first letter, with an A–Z bar. */
export function SeriesIndexPage() {
  const [params, setParams] = useSearchParams()
  const raw = params.get('type')
  const type: Filter = isFilter(raw) ? raw : ''
  const query = useAllSeries({ type: type ? (type as ListSeriesType) : undefined })

  const groups = new Map<string, SeriesResponse[]>()
  for (const series of query.series) {
    const letter = letterOf(series.name ?? '')
    groups.set(letter, [...(groups.get(letter) ?? []), series])
  }
  const count = query.total ?? query.series.length

  function changeType(value: Filter) {
    setParams(value ? { type: value } : {}, { replace: true })
  }

  return (
    <>
      <PageHeader
        breadcrumb={[{ label: 'Inicio', to: '/' }, { label: 'Series' }]}
        title="Series"
        subtitle="Sagas y colecciones de manga, cómics y libros, tomo a tomo."
      />

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <ToggleGroup
          aria-label="Filtrar por tipo"
          options={FILTERS}
          value={type}
          onValueChange={changeType}
        />
        <p className="ms-auto text-sm text-muted-foreground tabular-nums" aria-live="polite">
          {query.isPending
            ? ''
            : `${count.toLocaleString('es-CL')} ${count === 1 ? 'serie' : 'series'}`}
        </p>
      </div>

      <nav
        aria-label="Índice alfabético"
        className="sticky top-0 z-20 -mx-4 mt-4 border-b bg-background px-4 py-2 sm:-mx-6 sm:px-6"
      >
        <ul role="list" className="flex gap-0.5 overflow-x-auto sm:flex-wrap sm:overflow-visible">
          {LETTERS.map((letter) => {
            const empty = !groups.has(letter)
            return (
              <li key={letter}>
                <a
                  href={`#letra-${letter}`}
                  aria-disabled={empty || undefined}
                  tabIndex={empty ? -1 : undefined}
                  className={cn(
                    'grid size-8 place-items-center rounded-md text-[0.8125rem] font-bold transition-colors duration-150 ease-out hover:bg-accent',
                    empty && 'pointer-events-none text-input',
                  )}
                >
                  {letter}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mt-8">
        {query.isPending ? (
          <ul role="list" aria-label="Cargando series" aria-busy="true" className={GRID}>
            {Array.from({ length: 12 }, (_, index) => (
              <li key={index}>
                <Skeleton className="aspect-[2/3] w-[76%]" />
                <Skeleton className="mt-3 h-4 w-3/4" />
              </li>
            ))}
          </ul>
        ) : query.isError ? (
          <Alert
            tone="error"
            action={
              <Button size="sm" variant="secondary" onClick={query.refetch}>
                Reintentar
              </Button>
            }
          >
            {toUserMessage(query.error, { intent: 'load' })}
          </Alert>
        ) : groups.size === 0 ? (
          <EmptyState icon={Library} title="No hay series de este tipo">
            Prueba con otro tipo o vuelve pronto: estamos sumando títulos.
          </EmptyState>
        ) : (
          <div className="space-y-14">
            {LETTERS.filter((letter) => groups.has(letter)).map((letter) => (
              <section key={letter} aria-labelledby={`letra-${letter}`}>
                <h2
                  id={`letra-${letter}`}
                  className="scroll-mt-20 border-b pb-3 text-2xl font-extrabold"
                >
                  {letter}
                </h2>
                <ul role="list" className={cn('mt-6', GRID)}>
                  {groups.get(letter)?.map((series) => (
                    <li key={series.id}>
                      <SeriesCard series={series} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
