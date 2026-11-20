import { useMemo, useState } from 'react'

import { useAdminGetSalesReport } from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import type { SalesTotals } from '@/shared/api/generated/model'
import { toUserMessage } from '@/shared/api/errors'
import { StatCard } from '@/shared/components/StatCard'
import { formatClp, formatNumber } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { ToggleGroup } from '@/shared/ui/toggle-group'

import { BestSellersCard } from './BestSellersCard'
import {
  PERIOD_AGAINST,
  PERIOD_OPTIONS,
  percentChange,
  periodRanges,
  type PeriodKey,
} from './periods'
import { LowStockCard } from './LowStockCard'
import { PendingOrdersCard } from './PendingOrdersCard'
import { SalesChart } from './SalesChart'

const today = new Intl.DateTimeFormat('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })

const FIGURES: readonly {
  label: string
  key: keyof SalesTotals
  format: (value: number) => string
}[] = [
  { label: 'Ventas', key: 'amount', format: formatClp },
  { label: 'Pedidos pagados', key: 'orders', format: formatNumber },
  { label: 'Ticket promedio', key: 'averageTicket', format: formatClp },
  { label: 'Unidades vendidas', key: 'units', format: formatNumber },
]

/** A1 · Panel (`/admin`): sales for the chosen period against the one before it. */
export function DashboardPage() {
  const [period, setPeriod] = useState<PeriodKey>('30d')
  const now = useMemo(() => new Date(), [])
  const { groupBy, current, previous } = periodRanges(period, now)
  const sales = useAdminGetSalesReport({ ...current, groupBy })
  const before = useAdminGetSalesReport({ ...previous, groupBy })
  const periodLabel = PERIOD_OPTIONS.find((option) => option.value === period)!.label

  return (
    <>
      <title>Mangateca · Panel</title>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] font-extrabold tracking-tight">Panel</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Hoy es {today.format(now).replace(',', '')}
          </p>
        </div>
        <ToggleGroup
          variant="segmented"
          aria-label="Periodo"
          options={PERIOD_OPTIONS}
          value={period}
          onValueChange={setPeriod}
        />
      </div>

      <section
        aria-label="Cifras del periodo"
        aria-busy={sales.isPending || undefined}
        className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {sales.isPending &&
          FIGURES.map(({ label }) => <Skeleton key={label} className="h-[7.25rem] rounded-2xl" />)}
        {sales.isError && (
          <Alert
            tone="error"
            className="sm:col-span-2 lg:col-span-4"
            action={
              <Button variant="ghost" size="sm" onClick={() => void sales.refetch()}>
                Reintentar
              </Button>
            }
          >
            {toUserMessage(sales.error, { intent: 'load' })}
          </Alert>
        )}
        {sales.isSuccess &&
          FIGURES.map(({ label, key, format }) => (
            <StatCard
              key={label}
              label={label}
              value={format(sales.data.totals[key])}
              change={
                before.data ? percentChange(sales.data.totals[key], before.data.totals[key]) : null
              }
              against={PERIOD_AGAINST[period]}
            />
          ))}
      </section>

      {sales.isPending && <Skeleton className="mt-4 h-[22rem] rounded-2xl" />}
      {sales.isSuccess && (
        <SalesChart
          report={sales.data}
          periodLabel={periodLabel}
        />
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <PendingOrdersCard />
        <LowStockCard />
      </div>
      <div className="mt-4">
        <BestSellersCard range={current} periodLabel={periodLabel} />
      </div>
    </>
  )
}
