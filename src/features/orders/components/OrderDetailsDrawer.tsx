import { useCallback, useEffect, useState } from 'react'
import { RefreshCw, X } from 'lucide-react'
import type {
  BackendOrder,
  OrderStatus,
} from '@/features/orders/types/order.types'
import { formatOrderDate } from '@/features/orders/types/order.types'
import { orderService } from '@/features/orders/services/orderService'
import OrderCustomerDelivery from '@/features/orders/components/OrderCustomerDelivery'
import OrderLineItems from '@/features/orders/components/OrderLineItems'
import OrderPaymentSummary from '@/features/orders/components/OrderPaymentSummary'
import OrderStatusActions from '@/features/orders/components/OrderStatusActions'
import OrderStatusTimeline from '@/features/orders/components/OrderStatusTimeline'
import OrderDetailsSkeleton from '@/features/orders/components/OrderDetailsSkeleton'
import OrderStatusBadge from '@/features/orders/components/OrderStatusBadge'
import PaymentStatusBadge from '@/features/orders/components/PaymentStatusBadge'
import { notify } from '@/lib/notify'

interface OrderDetailsDrawerProps {
  orderId: string | null
  onClose: () => void
  onStatusUpdated: (order: BackendOrder) => void
}

export default function OrderDetailsDrawer({
  orderId,
  onClose,
  onStatusUpdated,
}: OrderDetailsDrawerProps) {
  const [detail, setDetail] = useState<BackendOrder | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchDetail = useCallback(async (id: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const order = await orderService.getOrder(id)
      setDetail(order)
    } catch (err) {
      setDetail(null)
      setError(err instanceof Error ? err.message : 'Failed to load order details')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!orderId) return
    setDetail(null)
    void fetchDetail(orderId)
  }, [orderId, fetchDetail])

  useEffect(() => {
    if (!orderId) return
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [orderId])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!orderId) return null

  const handleStatusUpdate = async (
    target: OrderStatus,
    expectedDeliveryDate?: string | null,
  ) => {
    try {
      const updated = await orderService.updateOrderStatus(
        orderId,
        target,
        expectedDeliveryDate,
      )
      setDetail(updated)
      onStatusUpdated(updated)
      notify.success(
        `Order status updated to ${target}`,
        `order-status-${orderId}`,
      )
    } catch (err) {
      notify.error(err, 'Failed to update order status', `order-status-${orderId}`)
    }
  }

  const handlePaymentCollected = async () => {
    try {
      const updated = await orderService.confirmPaymentCollected(orderId)
      setDetail(updated)
      onStatusUpdated(updated)
      notify.success('Payment marked as collected', `order-payment-${orderId}`)
    } catch (err) {
      notify.error(err, 'Failed to confirm payment collection', `order-payment-${orderId}`)
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-primary/20 backdrop-blur-sm transition-opacity duration-300"
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside className="fixed top-0 right-0 h-full w-full max-w-[620px] bg-surface-container-lowest shadow-2xl z-50 flex flex-col justify-between overflow-hidden">
        {/* Fixed Header */}
        <div className="px-4 py-3 bg-surface-container-low flex flex-col gap-1 shrink-0 border-b border-surface-container">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-semibold">
              Order Specification
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
              aria-label="Close order drawer"
            >
              <X className="text-[20px]" />
            </button>
          </div>
          <div>
            <h2 className="font-headline-md text-headline-md text-primary tracking-tight">
              {detail ? `Order ${detail.order_number}` : 'Order details'}
            </h2>
            {detail && (
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className="font-body-sm text-body-sm text-secondary">
                  Placed on {formatOrderDate(detail.created_at)}
                </span>
                {detail.expected_delivery_date && (
                  <span className="font-body-sm text-body-sm text-secondary">
                    · Expected {formatOrderDate(detail.expected_delivery_date)}
                  </span>
                )}
                <OrderStatusBadge status={detail.status} />
                <PaymentStatusBadge status={detail.payment_status} />
              </div>
            )}
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
          {isLoading && <OrderDetailsSkeleton />}
          {!isLoading && error && (
            <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
              <p className="font-body-md text-body-md text-error">{error}</p>
              <button
                onClick={() => void fetchDetail(orderId)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-medium shadow-sm hover:bg-primary/90 transition-colors"
                type="button"
              >
                <RefreshCw className="text-[16px]" />
                Retry
              </button>
            </div>
          )}
          {!isLoading && detail && (
            <>
              <OrderCustomerDelivery order={detail} />
              <OrderLineItems order={detail} />
              <OrderPaymentSummary order={detail} />
              <OrderStatusTimeline history={detail.status_history} />
              <OrderStatusActions
                order={detail}
                onStatusUpdate={handleStatusUpdate}
                onPaymentCollected={handlePaymentCollected}
              />
            </>
          )}
        </div>

        {/* Fixed Footer */}
        <div className="px-4 py-3 bg-surface-container-low flex items-center justify-between shrink-0 border-t border-surface-container">
          <span className="font-code-sm text-code-sm text-secondary flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-surface-container font-mono text-[10px]">
              Esc
            </kbd>
            <span>to close</span>
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors font-label-md text-label-md shadow-sm"
            type="button"
          >
            Close
          </button>
        </div>
      </aside>
    </>
  )
}
