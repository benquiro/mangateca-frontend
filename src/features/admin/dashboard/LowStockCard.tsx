import { Link } from 'react-router'

import { useAdminGetLowStockReport } from '@/shared/api/generated/endpoints/admin-dashboard/admin-dashboard'
import { ProductCover } from '@/shared/domain/product/ProductCover'
import { pluralize } from '@/shared/lib/format'

import { StockLevelBadge } from '../shared/StockLevelBadge'
import { CardEmpty, CardLoadState, DashboardCard, SeeAllLink } from './DashboardCard'

/** Products to restock, with their cover. */
export function LowStockCard() {
  const query = useAdminGetLowStockReport()
  const report = query.data

  return (
    <DashboardCard
      title="Stock bajo"
      meta={
        report &&
        `${pluralize(report.outOfStockCount, 'agotado', 'agotados')} · ${report.lowStockCount} con ${report.threshold} unidades o menos`
      }
      action={<SeeAllLink to="/admin/inventory">Ver inventario</SeeAllLink>}
    >
      <CardLoadState query={query} />
      {report &&
        (report.products.length === 0 ? (
          <CardEmpty>Ningún producto con stock bajo.</CardEmpty>
        ) : (
          <ul className="mt-3">
            {report.products.map((product) => (
              <li
                key={product.productId}
                className="flex items-center gap-3 border-t px-5 py-2.5 transition-colors duration-150 hover:bg-muted"
              >
                <ProductCover coverUrl={product.coverUrl} size="thumb" />
                <Link
                  to={`/admin/products/${product.productId}`}
                  className="min-w-0 flex-1 truncate text-[0.8125rem] font-semibold underline-offset-4 hover:underline"
                >
                  {product.title}
                </Link>
                <StockLevelBadge quantity={product.quantity} />
              </li>
            ))}
          </ul>
        ))}
    </DashboardCard>
  )
}
