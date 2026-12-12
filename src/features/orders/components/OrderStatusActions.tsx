import { useState } from 'react'
import { Check } from 'lucide-react'
import type { BackendOrder, OrderStatus } from '@/features/orders/types/order.types'
import OrderStatusBadge from '@/features/orders/components/OrderStatusBadge'
import { cn } from '@/lib/utils'

interface OrderStatusActionsProps {
  order: BackendOrder
  onStatusUpdate: (target: OrderStatus) => Promise<void>
}

/**
 * Next-step status actions. Offered transitions mirror the backend rules
 * (pending→confirmed→processing→shipped→delivered; cancel only from
 * pending/confirmed) — the backend remains the authority and rejects
 * anything invalid.
 */
const NEXT_STEP: Partial<Record<string, { value: OrderStatus; label: string }>> = {
  pending: { value: 'confirmed', label: 'Confirm order' },
  confirmed: { value: 'processing', label: 'Mark as processing' },
  processing: { value: 'shipped', label: 'Mark as shipped' },
  shipped: { value: 'delivered', label: 'Mark as delivered' },
}

const CANCELLABLE_FROM = new Set(['pending', 'confirmed'])

export default function OrderStatusActions({
  order,
  onStatusUpdate,
}: OrderStatusActionsProps) {
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null)
  const [confirmingCancel, setConfirmingCancel] = useState(false)

  const nextStep = NEXT_STEP[order.status]
  const canCancel = CANCELLABLE_FROM.has(order.status)
  const isTerminal = order.status === 'delivered' || order.status === 'cancelled'
  const isKnown = order.status in NEXT_STEP || isTerminal

  const runUpdate = async (target: OrderStatus) => {
    setPendingStatus(target)
    try {
      await onStatusUpdate(target)
      setConfirmingCancel(false)
    } finally {
      setPendingStatus(null)
    }
  }

  return (
    <section className="flex flex-col gap-1.5 pb-2">
      <div className="pb-1 border-b border-surface-container">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Order Status
        </span>
      </div>
      <div className="flex flex-col gap-2 pt-1">
        <div className="flex items-center gap-2">
          <OrderStatusBadge status={order.status} />
          {isTerminal && (
            <span className="font-body-sm text-body-sm text-secondary">
              {order.status === 'delivered'
                ? 'This order is closed — no further status changes.'
                : 'This order was cancelled.'}
            </span>
          )}
          {!isKnown && !isTerminal && (
            <span className="font-body-sm text-body-sm text-secondary">
              Status actions unavailable for this order.
            </span>
          )}
        </div>

        {(nextStep || canCancel) && !confirmingCancel && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {nextStep && (
              <button
                onClick={() => void runUpdate(nextStep.value)}
                disabled={pendingStatus !== null}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors font-label-md text-label-md shadow-sm disabled:opacity-60"
                type="button"
              >
                <Check className="text-[16px]" />
                <span>{pendingStatus === nextStep.value ? 'Updating…' : nextStep.label}</span>
              </button>
            )}
            {canCancel && (
              <button
                onClick={() => setConfirmingCancel(true)}
                disabled={pendingStatus !== null}
                className="px-3.5 py-2 rounded-lg text-error hover:bg-error/10 transition-colors font-label-md text-label-md disabled:opacity-60"
                type="button"
              >
                Cancel order
              </button>
            )}
          </div>
        )}

        {confirmingCancel && (
          <div className="rounded-lg bg-error/10 border border-error/20 px-3 py-2.5 flex flex-col gap-2">
            <p className="font-body-sm text-body-sm text-on-surface">
              Cancel order{' '}
              <span className="font-semibold">{order.order_number}</span>? This
              cannot be undone.
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setConfirmingCancel(false)}
                disabled={pendingStatus !== null}
                className="px-3 py-1.5 rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-medium disabled:opacity-60"
                type="button"
              >
                Keep order
              </button>
              <button
                onClick={() => void runUpdate('cancelled')}
                disabled={pendingStatus !== null}
                className={cn(
                  'px-3 py-1.5 rounded-lg bg-error text-on-primary hover:bg-error/90 transition-colors font-body-sm text-body-sm font-medium disabled:opacity-60',
                )}
                type="button"
              >
                {pendingStatus === 'cancelled' ? 'Cancelling…' : 'Cancel order'}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
