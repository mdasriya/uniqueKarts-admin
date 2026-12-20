import type { BackendOrderStatusHistory } from '@/features/orders/types/order.types'
import { formatOrderDate } from '@/features/orders/types/order.types'

const STATUS_LABEL: Record<string, string> = {
  awaiting_payment: 'Awaiting payment',
  placed: 'Order placed',
  processing: 'Processing',
  shipped: 'Shipped',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

const ACTOR_LABEL: Record<string, string> = {
  admin: 'Admin',
  customer: 'Customer',
  system: 'System',
}

function statusLabel(status: string): string {
  return (
    STATUS_LABEL[status] ??
    status.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  )
}

/** Real lifecycle timeline from order_status_history (detail responses). */
export default function OrderStatusTimeline({
  history,
}: {
  history?: BackendOrderStatusHistory[]
}) {
  if (!history || history.length === 0) return null

  return (
    <section className="flex flex-col gap-1.5">
      <div className="pb-1 border-b border-surface-container">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Order Timeline
        </span>
      </div>
      <ol className="flex flex-col gap-1 pt-1">
        {history.map((entry) => (
          <li
            key={entry.id}
            className="flex items-baseline justify-between gap-3 py-1.5 px-2 rounded-lg bg-surface-container-low"
          >
            <span className="font-body-sm text-body-sm text-on-surface font-medium">
              {statusLabel(entry.new_status)}
              <span className="text-secondary font-normal">
                {' '}
                · {ACTOR_LABEL[entry.changed_by_type] ?? entry.changed_by_type}
              </span>
            </span>
            <span className="font-code-sm text-code-sm text-secondary whitespace-nowrap">
              {formatOrderDate(entry.created_at)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
