import { toUserMessage } from '@/shared/api/errors'
import { useGetStock } from '@/shared/api/generated/endpoints/admin-stock/admin-stock'
import { pluralize } from '@/shared/lib/format'
import { Alert } from '@/shared/ui/alert'
import { Button } from '@/shared/ui/button'
import { Dialog } from '@/shared/ui/dialog'
import { Skeleton } from '@/shared/ui/skeleton'

import { StockAdjustForm } from '../shared/StockAdjustForm'

interface AdjustStockDialogProps {
  productId: string
  title: string
  onClose: () => void
}

/** "Ajustar" on an Inventory row: the Stock tab's form in a modal, over the stock read fresh so the adjustment carries its `version`. */
export function AdjustStockDialog({ productId, title, onClose }: AdjustStockDialogProps) {
  const stock = useGetStock(productId)

  return (
    <Dialog
      size="sm"
      title={title}
      description={
        stock.data && `${pluralize(stock.data.quantity ?? 0, 'unidad', 'unidades')} ahora`
      }
      onCancel={onClose}
    >
      <div className="mt-5">
        {stock.isPending && <Skeleton className="h-64" />}
        {stock.isError && (
          <Alert
            tone="error"
            action={
              <Button variant="ghost" size="sm" onClick={() => void stock.refetch()}>
                Reintentar
              </Button>
            }
          >
            {toUserMessage(stock.error, { intent: 'load' })}
          </Alert>
        )}
        {stock.data && (
          <StockAdjustForm
            embedded
            productId={productId}
            stock={stock.data}
            onReload={() => void stock.refetch()}
            onApplied={onClose}
            onCancel={onClose}
          />
        )}
      </div>
    </Dialog>
  )
}
