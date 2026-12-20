import { useState } from 'react'
import { Banknote, Check } from 'lucide-react'
import type { BackendOrder, OrderStatus } from '@/features/orders/types/order.types'
import { formatINR } from '@/features/orders/types/order.types'
import OrderStatusBadge from '@/features/orders/components/OrderStatusBadge'
import { cn } from '@/lib/utils'

interface OrderStatusActionsProps {
  order: BackendOrder
  onStatusUpdate: (target: OrderStatus, expectedDeliveryDate?: string | null) => Promise<void>
  onPaymentCollected: () => Promise<void>
}

/**
 * Next-step fulfilment actions. Offered transitions mirror the backend rules
 * (placed→shipped→out_for_delivery→delivered; cancel only from placed or
 * awaiting_payment) — the backend remains the authority and rejects
 * anything invalid. Historical 'processing' orders can still move forward
 * to shipped. COD orders arrive already 'placed'; there is no separate
 * Confirm step. Payment collection is confirmed independently, only after
 * delivery.
 */
const NEXT_STEP: Partial<Record<string, { value: OrderStatus; label: string }>> = {
  placed: { value: 'shipped', label: 'Mark as shipped' },
  processing: { value: 'shipped', label: 'Mark as shipped' },
  shipped: { value: 'out_for_delivery', label: 'Mark out for delivery' },
  out_for_delivery: { value: 'delivered', label: 'Mark as delivered' },
}

const CANCELLABLE_FROM = new Set(['placed', 'awaiting_payment'])

export default function OrderStatusActions({
  order,
  onStatusUpdate,
  onPaymentCollected,
}: OrderStatusActionsProps) {
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null)
  const [confirmingCancel, setConfirmingCancel] = useState(false)
  const [confirmingCollection, setConfirmingCollection] = useState(false)
  const [isCollecting, setIsCollecting] = useState(false)
  const [expectedDate, setExpectedDate] = useState('')

  const nextStep = NEXT_STEP[order.status]
  const canCancel = CANCELLABLE_FROM.has(order.status)
  const isTerminal = order.status === 'delivered' || order.status === 'cancelled'
  const isKnown = Boolean(nextStep) || isTerminal || canCancel
  const canConfirmCollection =
    order.status === 'delivered' &&
    order.payment_method === 'cash_on_delivery' &&
    order.payment_status === 'pending'

  const runCollection = async () => {
    setIsCollecting(true)
    try {
      await onPaymentCollected()
      setConfirmingCollection(false)
    } finally {
      setIsCollecting(false)
    }
  }

  const runUpdate = async (target: OrderStatus) => {
    setPendingStatus(target)
    try {
      await onStatusUpdate(target, expectedDate || null)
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
            {(nextStep?.value === 'shipped' || nextStep?.value === 'out_for_delivery') && (
              <label className="flex items-center gap-2 text-sm text-secondary">
                Expected delivery
                <input
                  type="date"
                  value={expectedDate}
                  onChange={(e) => setExpectedDate(e.target.value)}
                  className="h-9 rounded border border-outline-variant bg-surface-container-low px-2 text-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                />
              </label>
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

        {canConfirmCollection && !confirmingCollection && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <button
              onClick={() => setConfirmingCollection(true)}
              disabled={pendingStatus !== null || isCollecting}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container-high transition-colors font-label-md text-label-md shadow-sm disabled:opacity-60"
              type="button"
            >
              <Banknote className="text-[16px]" />
              <span>Confirm payment collected</span>
            </button>
            <span className="font-body-sm text-body-sm text-secondary">
              Cash on delivery outstanding
            </span>
          </div>
        )}

        {canConfirmCollection && confirmingCollection && (
          <div className="rounded-lg bg-surface-container-low border border-outline-variant px-3 py-2.5 flex flex-col gap-2">
            <p className="font-body-sm text-body-sm text-on-surface">
              Confirm{' '}
              <span className="font-semibold">{formatINR(order.total_amount)}</span>{' '}
              cash collected for this delivered order?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                onClick={() => setConfirmingCollection(false)}
                disabled={isCollecting}
                className="px-3 py-1.5 rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-medium disabled:opacity-60"
                type="button"
              >
                Not yet
              </button>
              <button
                onClick={() => void runCollection()}
                disabled={isCollecting}
                className="px-3 py-1.5 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors font-body-sm text-body-sm font-medium disabled:opacity-60"
                type="button"
              >
                {isCollecting ? 'Confirming…' : 'Confirm collected'}
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
