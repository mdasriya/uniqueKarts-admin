import type { Order } from '@/features/orders/types/order.types'

interface OrderLineItemsProps {
  order: Order
}

export default function OrderLineItems({ order }: OrderLineItemsProps) {
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between pb-1 border-b border-surface-container">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Section 02 • Line Items & Products
        </span>
        <span className="font-code-sm text-code-sm text-secondary">
          {order.items} items
        </span>
      </div>
      <div className="flex flex-col gap-1 pt-1">
        {order.lineItems.map((item) => (
          <div
            key={item.id}
            className="p-1.5 rounded-xl bg-surface-container-low flex items-center justify-between gap-2 shadow-sm"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-12 h-12 rounded-lg overflow-hidden bg-surface-container shrink-0">
                <img
                  src={item.imageUrl}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    ;(e.target as HTMLImageElement).src =
                      'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22 viewBox=%220 0 200 200%22><rect fill=%22%23efeeec%22 width=%22200%22 height=%22200%22/><text fill=%22%23615e59%22 font-size=%2214%22 x=%2250%22 y=%22100%22 text-anchor=%22middle%22>Image</text></svg>'
                  }}
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-body-md text-body-md font-medium text-primary truncate">
                  {item.name}
                </span>
                <div className="flex items-center gap-1 font-code-sm text-code-sm text-secondary">
                  <span>SKU: {item.sku}</span>
                  {item.variant && (
                    <span className="mx-0.5">•</span>
                  )}
                  {item.variant && <span>{item.variant}</span>}
                </div>
                <span className="font-body-sm text-body-sm text-secondary">
                  Qty: {item.quantity} × €{item.unitPrice.toFixed(2)}
                </span>
              </div>
            </div>
            <div className="text-right shrink-0">
              <span className="font-code-sm text-code-sm font-semibold text-primary block">
                €{(item.unitPrice * item.quantity).toFixed(2)}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
