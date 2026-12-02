import { keepPreviousData } from '@tanstack/react-query'
import { BookOpen } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'

import { toUserMessage } from '@/shared/api/errors'
import { useAdminGetLowStockReport } from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import { useListStockLevels } from '@/shared/api/generated/endpoints/admin-stock/admin-stock'
import type { ListStockLevelsParams } from '@/shared/api/generated/model'
import { EmptyState } from '@/shared/components/EmptyState'
import { StatCard } from '@/shared/components/StatCard'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { TablePagination } from '@/shared/components/TablePagination'
import { formatNumber, formatRecentDay } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Select } from '@/shared/ui/select'
import { Skeleton } from '@/shared/ui/skeleton'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { StatusPill } from '../products/StatusPill'
import { StockLevelBadge } from '../shared/StockLevelBadge'
import { AdjustStockDialog } from './AdjustStockDialog'

const PAGE_SIZE = 25

const MODE_OPTIONS = [
  { value: '', label: 'Todos' },
  { value: '1', label: 'Solo stock bajo' },
] as const

const STATUS_OPTIONS = [
  { value: '', label: 'Todos los estados' },
  { value: 'PUBLISHED', label: 'Publicados' },
  { value: 'DRAFT', label: 'Borradores' },
  { value: 'UNPUBLISHED', label: 'Retirados' },
] as const

/** "hoy", "ayer" or "2 nov."; "—" when nothing has moved yet. */
const MovedOn = ({ at }: { at: string | null | undefined }) =>
  at ? <time dateTime={at}>{formatRecentDay(at)}</time> : '—'

const retry = (onClick: () => void) => (
  <Button variant="ghost" size="sm" onClick={onClick}>
    Reintentar
  </Button>
)

/** A4 · Inventario (`/admin/inventory`): the figures, two filters and the stock of every product. Filters and page live in the URL. */
export function InventoryPage() {
  const [params, setParams] = useSearchParams()
  const onlyLow = params.get('low') === '1'
  const status = STATUS_OPTIONS.find((option) => option.value === params.get('status'))?.value ?? ''
  const page = Math.max(1, Number(params.get('page')) || 1)
  const filtered = onlyLow || status !== ''
  const [adjusting, setAdjusting] = useState<{ id: string; title: string }>()

  /** A new filter starts again from page one unless the patch sets the page. */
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

  const query: ListStockLevelsParams = {
    size: PAGE_SIZE,
    ...(page > 1 && { page: page - 1 }),
    ...(onlyLow && { lowStock: true }),
    ...(status && { status: status as ListStockLevelsParams['status'] }),
  }
  const stock = useListStockLevels(query, { query: { placeholderData: keepPreviousData } })
  const report = useAdminGetLowStockReport()

  const rows = stock.data?.content ?? []
  const total = stock.data?.page?.totalElements ?? 0
  const clearFilters = () => change({ low: undefined, status: undefined })
  const summary = !stock.data
    ? ''
    : total === 0
      ? filtered
        ? 'Sin resultados'
        : 'Sin productos'
      : `${formatNumber(total)} ${filtered ? (total === 1 ? 'resultado' : 'resultados') : 'productos'}`

  return (
    <>
      <title>Mangateca · Inventario</title>
      <h1 className="text-[1.75rem] font-extrabold tracking-tight">Inventario</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Stock de todos los productos, de menos a más unidades.
      </p>
      {/* The region stays mounted so a filter or a page change is announced. */}
      <p role="status" className="sr-only">
        {summary}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {report.isPending && (
          <>
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
            <Skeleton className="h-28 rounded-2xl" />
          </>
        )}
        {report.isError && (
          <Alert tone="error" className="sm:col-span-3" action={retry(() => void report.refetch())}>
            {toUserMessage(report.error, { intent: 'load' })}
          </Alert>
        )}
        {report.data && (
          <>
            <StatCard
              label="Agotados"
              value={formatNumber(report.data.outOfStockCount)}
              tone="error"
            />
            <StatCard
              label="Con stock bajo"
              value={formatNumber(report.data.lowStockCount)}
              tone="warning"
              note={`${report.data.threshold} unidades o menos`}
            />
            <StatCard label="Unidades en bodega" value={formatNumber(report.data.totalUnits)} />
          </>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <ToggleGroup
          variant="segmented"
          aria-label="Mostrar"
          options={MODE_OPTIONS}
          value={onlyLow ? '1' : ''}
          onValueChange={(value) => change({ low: value || undefined })}
        />
        <label className="sr-only" htmlFor="inventory-status">
          Estado
        </label>
        <Select
          id="inventory-status"
          className="ms-2"
          value={status}
          onChange={(event) => change({ status: event.target.value || undefined })}
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </div>

      <section
        aria-label="Stock por producto"
        aria-busy={stock.isFetching || undefined}
        className="mt-4 overflow-hidden rounded-2xl bg-card surface"
      >
        {stock.isPending && <Skeleton className="h-96 rounded-none" />}
        {stock.isError && (
          <Alert tone="error" className="m-4" action={retry(() => void stock.refetch())}>
            {toUserMessage(stock.error, { intent: 'load' })}
          </Alert>
        )}
        {stock.isSuccess &&
          (rows.length === 0 ? (
            filtered ? (
              <div className="px-6 py-20 text-center">
                <h2 className="text-base font-bold">Ningún producto con estos filtros</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">
                  Quita algún filtro para ver todo el stock.
                </p>
                <Button variant="secondary" className="mt-5" onClick={clearFilters}>
                  Limpiar filtros
                </Button>
              </div>
            ) : (
              <div className="mx-auto max-w-sm py-10">
                <EmptyState
                  variant="page"
                  icon={BookOpen}
                  title="Aún no hay productos"
                  action={
                    <Button asChild>
                      <Link to="/admin/products/new">Nuevo producto</Link>
                    </Button>
                  }
                >
                  Crea el primero. Queda como borrador hasta que lo publiques.
                </EmptyState>
              </div>
            )
          ) : (
            <>
              <div className="relative overflow-x-auto">
                <table className="w-full text-[0.8125rem]">
                  <thead className="border-b bg-muted/40 text-xs text-muted-foreground">
                    <tr>
                      <th scope="col" className="py-2.5 ps-5 text-start font-semibold max-sm:ps-4">
                        Producto
                      </th>
                      <th scope="col" className="py-2.5 text-start font-semibold max-sm:hidden">
                        Estado
                      </th>
                      <th scope="col" className="py-2.5 text-start font-semibold max-sm:hidden">
                        Último movimiento
                      </th>
                      <th scope="col" className="py-2.5 pe-5 text-end font-semibold max-sm:pe-3">
                        Unidades
                      </th>
                      <th scope="col" className="py-2.5 pe-5 max-sm:pe-3 sm:w-32">
                        <span className="sr-only">Acciones</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {rows.map((row) => (
                      <tr
                        key={row.productId}
                        className="transition-colors duration-150 hover:bg-muted/40"
                      >
                        <td className="py-2.5 ps-5 max-sm:ps-4">
                          <div className="flex items-center gap-3">
                            <ProductCover coverUrl={row.coverUrl} size="thumb" />
                            <div className="min-w-0">
                              <Link
                                to={`/admin/products/${row.productId}?tab=stock`}
                                className="font-semibold underline-offset-4 hover:underline"
                              >
                                {row.title}
                              </Link>
                              {/* Narrow screens have no room for two more columns: the status and the date go under the title. */}
                              <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground sm:hidden">
                                <StatusPill status={row.status} />
                                {row.lastMovementAt && <MovedOn at={row.lastMovementAt} />}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-2.5 max-sm:hidden">
                          <StatusPill status={row.status} />
                        </td>
                        <td className="py-2.5 text-muted-foreground max-sm:hidden">
                          <MovedOn at={row.lastMovementAt} />
                        </td>
                        <td className="py-2.5 pe-5 text-end max-sm:pe-3">
                          <span className="inline-flex items-center gap-3 max-sm:flex-col max-sm:items-end max-sm:gap-1">
                            {(row.quantity ?? 0) <= 0 ? (
                              <StockLevelBadge quantity={0} />
                            ) : (
                              row.lowStock && (
                                <StockLevelBadge quantity={row.quantity ?? 0} label="Stock bajo" />
                              )
                            )}
                            <span className="text-lg font-bold tabular-nums">
                              {formatNumber(row.quantity ?? 0)}
                            </span>
                          </span>
                        </td>
                        <td className="py-2.5 pe-5 text-end max-sm:pe-3">
                          <Button
                            variant="secondary"
                            size="sm"
                            aria-label={`Ajustar ${row.title}`}
                            onClick={() =>
                              setAdjusting({ id: row.productId ?? '', title: row.title ?? '' })
                            }
                          >
                            Ajustar
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={page}
                pageSize={PAGE_SIZE}
                total={total}
                onChange={(next) => change({ page: next > 1 ? String(next) : undefined })}
              />
            </>
          ))}
      </section>

      {adjusting && (
        <AdjustStockDialog
          productId={adjusting.id}
          title={adjusting.title}
          onClose={() => setAdjusting(undefined)}
        />
      )}
    </>
  )
}
