import { keepPreviousData } from '@tanstack/react-query'
import { Library, Plus } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import {
  getAdminListSeriesQueryKey,
  useAdminDeleteSeries,
  useAdminListSeries,
} from '@/shared/api/generated/endpoints/admin-series/admin-series'
import type { AdminSeriesResponse } from '@/shared/api/generated/model'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { DataTable } from '@/shared/components/DataTable'
import { EmptyState } from '@/shared/components/EmptyState'
import { SearchInput } from '@/shared/components/SearchInput'
import { TablePagination } from '@/shared/components/TablePagination'
import { useToast } from '@/shared/hooks/useToast'
import { formatNumber, pluralize } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { useQueryClient } from '@tanstack/react-query'

import { ProductCover } from '@/shared/domain/product/ProductCover'
import { unitsOf } from '@/features/catalog/series/series'
import { SeriesDialog } from './SeriesDialog'

const PAGE_SIZE = 25
const DEBOUNCE_MS = 300

/** A10 · Series (`/admin/series`): the search and the page live in the URL; the order is the API's (name). */
export function SeriesPage() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const title = useRef<HTMLHeadingElement>(null)
  const reasons = useId()
  const toasts = useToast()
  const queryClient = useQueryClient()

  // One item, only to know the total: the header and the "no series at all" state ignore the search.
  const total = useAdminListSeries({ size: 1 }).data?.page?.totalElements
  const list = useAdminListSeries(
    { size: PAGE_SIZE, ...(page > 1 && { page: page - 1 }), ...(q && { q }) },
    { query: { placeholderData: keepPreviousData } },
  )
  const rows = list.data?.content ?? []
  const matches = list.data?.page?.totalElements ?? 0

  const [dialog, setDialog] = useState<{ series?: AdminSeriesResponse }>()
  const [deleting, setDeleting] = useState<AdminSeriesResponse>()
  const [failure, setFailure] = useState<string>()
  const remove = useAdminDeleteSeries()

  const change = (patch: Record<string, string | undefined>) =>
    setParams((previous) => {
      const next = new URLSearchParams(previous)
      for (const [key, value] of Object.entries(patch)) {
        if (value === undefined) next.delete(key)
        else next.set(key, value)
      }
      if (!('page' in patch)) next.delete('page')
      return next
    })

  // shortcut: the box is filled from the URL only on mount; "back" does not refill it, upgrade with an effect on `q` if it matters.
  const [draft, setDraft] = useState(q)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const onSearch = (value: string) => {
    setDraft(value)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => change({ q: value.trim() || undefined }), DEBOUNCE_MS)
  }
  const clearSearch = () => {
    clearTimeout(timer.current)
    setDraft('')
    change({ q: undefined })
  }

  async function confirmDelete() {
    if (!deleting) return
    setFailure(undefined)
    try {
      await remove.mutateAsync({ id: deleting.id ?? '' })
      setDeleting(undefined)
      toasts.message('Serie eliminada')
      setTimeout(() => title.current?.focus(), 0)
    } catch (error) {
      setFailure(toUserMessage(error, { audience: 'admin' }))
    } finally {
      void queryClient.invalidateQueries({ queryKey: getAdminListSeriesQueryKey() })
    }
  }

  const none = total === 0
  return (
    <>
      <title>Mangateca · Series</title>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h1
            ref={title}
            tabIndex={-1}
            className="text-[1.75rem] font-extrabold tracking-tight outline-none"
          >
            Series
          </h1>
          <p aria-live="polite" className="mt-1 min-h-5 text-sm text-muted-foreground tabular-nums">
            {total === undefined
              ? ''
              : none
                ? 'Sin series'
                : `${formatNumber(total)} ${total === 1 ? 'serie' : 'series'}`}
          </p>
        </div>
        <Button className="h-10 px-4" onClick={() => setDialog({})}>
          <Plus aria-hidden="true" />
          Nueva serie
        </Button>
      </div>

      {none ? (
        <div className="mx-auto mt-10 max-w-sm">
          <EmptyState variant="page" icon={Library} title="Aún no hay series">
            Crea una serie y después asígnala a sus tomos desde cada producto.
          </EmptyState>
        </div>
      ) : (
        <>
          <div className="mt-6 w-80 max-w-full">
            <SearchInput
              id="series-search"
              label="Buscar series"
              placeholder="Buscar por nombre"
              value={draft}
              onChange={(event) => onSearch(event.target.value)}
            />
          </div>

          <DataTable
            label="Series"
            query={list}
            isEmpty={rows.length === 0}
            noResults={{
              title: 'Ninguna serie coincide',
              hint: 'Prueba con otro nombre o crea una serie nueva.',
              onClear: q ? clearSearch : undefined,
            }}
            footer={
              <TablePagination
                page={page}
                pageSize={PAGE_SIZE}
                total={matches}
                onChange={(next) => change({ page: next > 1 ? String(next) : undefined })}
              />
            }
          >
            <table className="w-full text-[0.8125rem]">
              <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="py-2.5 ps-5 text-start font-semibold">
                    Serie
                  </th>
                  <th scope="col" className="py-2.5 text-start font-semibold">
                    Descripción
                  </th>
                  <th scope="col" className="py-2.5 text-end font-semibold">
                    Tomos
                  </th>
                  <th scope="col" className="w-44">
                    <span className="sr-only">Acciones</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {rows.map((row) => {
                  const volumes = row.productCount ?? 0
                  const published = row.volumeCount ?? 0
                  const reason = `No se puede eliminar: tiene ${pluralize(volumes, 'tomo', 'tomos')}`
                  return (
                    <tr key={row.id}>
                      <th scope="row" className="py-2.5 ps-5 text-start">
                        <span className="flex items-center gap-3">
                          <ProductCover
                            size="sm"
                            className="w-8 shrink-0"
                            coverUrl={volumes > 0 ? row.coverUrl : null}
                          />
                          <span>
                            <span className="block font-semibold">{row.name}</span>
                            <span className="block text-xs font-normal text-muted-foreground">
                              {volumes > 0 ? (unitsOf(row.type).label ?? '') : 'Sin tomos'}
                            </span>
                          </span>
                        </span>
                      </th>
                      <td className="w-1/2 max-w-0 py-2.5 pe-6">
                        <span className="line-clamp-2 text-muted-foreground">
                          {row.description}
                        </span>
                      </td>
                      <td className="py-2.5 text-end whitespace-nowrap tabular-nums">
                        {volumes > 0 ? (
                          <>
                            <Link
                              to={`/admin/products?seriesId=${row.id}`}
                              aria-label={`${pluralize(volumes, 'tomo', 'tomos')} de ${row.name}`}
                              className="hover:underline"
                            >
                              {formatNumber(volumes)}
                            </Link>
                            {published < volumes && (
                              <span className="block text-xs text-muted-foreground">
                                {pluralize(published, 'publicado', 'publicados')}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-muted-foreground">0</span>
                        )}
                      </td>
                      <td className="py-2.5 pe-4">
                        <span className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            aria-label={`Editar ${row.name}`}
                            onClick={() => setDialog({ series: row })}
                          >
                            Editar
                          </Button>
                          {/* The span carries the tooltip: the button has no pointer events while unavailable. */}
                          <span title={volumes > 0 ? reason : undefined}>
                            <Button
                              variant="ghost-destructive"
                              size="sm"
                              className="aria-disabled:text-muted-foreground"
                              aria-label={`Eliminar ${row.name}`}
                              aria-describedby={volumes > 0 ? `${reasons}-${row.id}` : undefined}
                              // Not `disabled`: it stays focusable, so the reason can be reached by keyboard.
                              aria-disabled={volumes > 0 || undefined}
                              onClick={() => {
                                if (volumes > 0) return
                                setFailure(undefined)
                                setDeleting(row)
                              }}
                            >
                              Eliminar
                            </Button>
                          </span>
                          {volumes > 0 && (
                            <span id={`${reasons}-${row.id}`} className="sr-only">
                              {reason}
                            </span>
                          )}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </DataTable>
          <p className="mt-3 text-xs text-muted-foreground">
            Los tomos se asignan desde cada producto, con la serie y el número de volumen. Solo se
            puede eliminar una serie sin tomos.
          </p>
        </>
      )}

      {dialog && (
        <SeriesDialog
          key={dialog.series?.id}
          series={dialog.series}
          onClose={() => setDialog(undefined)}
        />
      )}
      {deleting && (
        <ConfirmDialog
          title={`¿Eliminar la serie «${deleting.name}»?`}
          description="No tiene tomos. No se puede deshacer."
          confirmLabel="Eliminar"
          busyLabel="Eliminando…"
          busy={remove.isPending}
          error={failure}
          onConfirm={() => void confirmDelete()}
          onClose={() => setDeleting(undefined)}
        />
      )}
    </>
  )
}
