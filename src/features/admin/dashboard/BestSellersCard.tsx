import { Link } from 'react-router'

import { useAdminGetBestSellersReport } from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { formatClp, formatNumber } from '@/shared/lib/format'

import { CardEmpty, CardLoadState, DashboardCard, SeeAllLink } from './DashboardCard'
import type { DateRange } from './periods'

const HEAD = 'py-2.5 font-semibold'

/** The five best sellers of the chosen period, by units. */
export function BestSellersCard({ range, periodLabel }: { range: DateRange; periodLabel: string }) {
  const query = useAdminGetBestSellersReport({ ...range, limit: 5 })

  return (
    <DashboardCard
      title="Más vendidos"
      meta={`Últimos ${periodLabel}`}
      action={<SeeAllLink to="/admin/products">Ver productos</SeeAllLink>}
    >
      <CardLoadState query={query} />
      {query.isSuccess &&
        (query.data.items.length === 0 ? (
          <CardEmpty>Aún no hay ventas en este periodo.</CardEmpty>
        ) : (
          <table className="mt-3 w-full text-[0.8125rem]">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-t">
                <th scope="col" className={`${HEAD} w-10 ps-5 text-start`}>
                  #
                </th>
                <th scope="col" className={`${HEAD} text-start`}>
                  Producto
                </th>
                <th scope="col" className={`${HEAD} text-end`}>
                  Unidades
                </th>
                <th scope="col" className={`${HEAD} pe-5 text-end`}>
                  Ventas
                </th>
              </tr>
            </thead>
            <tbody>
              {query.data.items.map((item, index) => (
                <tr
                  key={item.productId}
                  className="border-t transition-colors duration-150 hover:bg-muted"
                >
                  <td className="py-2.5 ps-5 font-bold text-muted-foreground tabular-nums">
                    {index + 1}
                  </td>
                  <td className="py-2.5">
                    <div className="flex items-center gap-3">
                      <ProductCover coverUrl={item.coverUrl} size="thumb" />
                      <Link
                        to={`/admin/products/${item.productId}`}
                        className="font-semibold underline-offset-4 hover:underline"
                      >
                        {item.title}
                      </Link>
                    </div>
                  </td>
                  <td className="px-3 py-2.5 text-end tabular-nums">{formatNumber(item.units)}</td>
                  <td className="py-2.5 pe-5 text-end font-semibold tabular-nums">
                    {formatClp(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ))}
    </DashboardCard>
  )
}
