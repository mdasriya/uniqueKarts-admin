import { Package } from 'lucide-react'
import type { BackendOrder } from '@/features/orders/types/order.types'
import { formatINR, getItemCount } from '@/features/orders/types/order.types'

interface OrderLineItemsProps {
  order: BackendOrder
}

const IMAGE_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22 viewBox=%220 0 200 200%22><rect fill=%22%23efeeec%22 width=%22200%22 height=%22200%22/><text fill=%22%23615e59%22 font-size=%2214%22 x=%2250%22 y=%22100%22 text-anchor=%22middle%22>Image</text></svg>'

export default function OrderLineItems({ order }: OrderLineItemsProps) {
  const itemCount = getItemCount(order)

  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between pb-1 border-b border-surface-container">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Ordered Products
        </span>
        <span className="font-code-sm text-code-sm text-secondary">
          {itemCount} item{itemCount !== 1 ? 's' : ''}
        </span>
      </div>
      <div className="flex flex-col gap-1 pt-1">
        {order.items.map((item) => (
          <div
            key={item.id}
            className="p-1.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-2 shadow-sm"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-container-high shrink-0 flex items-center justify-center">
                {item.image_url ? (
                  <img
                    src={item.image_url}
                    alt=""
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).src = IMAGE_FALLBACK
                    }}
                  />
                ) : (
                  <Package className="text-secondary text-[20px]" />
                )}
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-body-md text-body-md font-medium text-primary truncate">
                  {item.product_name}
                </span>
                <span className="font-body-sm text-body-sm text-secondary tabular-nums">
                  Qty: {item.quantity} × {formatINR(item.price)}
                </span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="font-code-sm text-code-sm font-semibold text-primary tabular-nums block">
                {formatINR(item.total_price)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
