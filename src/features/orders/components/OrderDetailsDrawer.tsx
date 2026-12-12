import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { Order } from '@/features/orders/types/order.types'
import OrderCustomerDelivery from '@/features/orders/components/OrderCustomerDelivery'
import OrderLineItems from '@/features/orders/components/OrderLineItems'
import OrderPaymentSummary from '@/features/orders/components/OrderPaymentSummary'
import OrderFulfillmentForm from '@/features/orders/components/OrderFulfillmentForm'

interface OrderDetailsDrawerProps {
  open: boolean
  order: Order | null
  onClose: () => void
  onSave: (values: Partial<Order>) => void
}

const PAYMENT_LABEL: Record<
  Order['paymentStatus'],
  { label: string; dot: string }
> = {
  paid: { label: 'Paid (Stripe)', dot: 'bg-primary' },
  pending: { label: 'Pending', dot: 'bg-secondary' },
  refunded: { label: 'Refunded', dot: 'bg-outline' },
  failed: { label: 'Failed', dot: 'bg-outline' },
}

const FULFILLMENT_LABEL: Record<
  Order['fulfillmentStatus'],
  { label: string; dot: string }
> = {
  processing: { label: 'Processing', dot: 'bg-tertiary-fixed' },
  shipped: { label: 'Shipped', dot: 'bg-secondary-fixed' },
  delivered: { label: 'Delivered', dot: 'bg-secondary' },
  pending: { label: 'Pending', dot: 'bg-outline' },
  cancelled: { label: 'Cancelled', dot: 'bg-outline' },
}

export default function OrderDetailsDrawer({
  open,
  order,
  onClose,
  onSave,
}: OrderDetailsDrawerProps) {
  const [lifecycleStage, setLifecycleStage] = useState<string>('')
  const [trackingNumber, setTrackingNumber] = useState<string>('')
  const [internalNotes, setInternalNotes] = useState<string>('')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!open || !order) return null

  const payment = PAYMENT_LABEL[order.paymentStatus]
  const fulfillment = FULFILLMENT_LABEL[order.fulfillmentStatus]

  const handleSave = () => {
    onSave({
      lifecycleStage: lifecycleStage as Order['lifecycleStage'],
      trackingNumber: trackingNumber || null,
      internalNotes,
    })
    setToast({ message: 'Order updated & dispatched successfully', type: 'success' })
    setTimeout(() => {
      setToast(null)
      onClose()
    }, 1200)
  }

  const handlePrint = () => {
    window.print()
  }

  const handleResend = () => {
    setToast({ message: 'Confirmation email resent', type: 'success' })
    setTimeout(() => setToast(null), 1200)
  }

  const dateParts = order.date.split(' • ')
  const orderDate = dateParts[0]
  const orderTime = dateParts[1]

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-primary/20 backdrop-blur-sm transition-opacity duration-300"
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className="fixed top-0 right-0 h-full w-full max-w-[620px] bg-surface-container-lowest shadow-2xl z-50 flex flex-col justify-between overflow-hidden transition-transform duration-300 ease-out"
        style={{ transform: open ? 'translateX(0)' : 'translateX(100%)' }}
      >
        {/* Fixed Header */}
        <div className="px-4 py-3 bg-surface-container-low flex flex-col gap-1 shrink-0 border-b border-surface-container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="font-label-sm text-label-sm uppercase tracking-wider px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-semibold">
                ORDER SPECIFICATION • {order.id}
              </span>
              <span className="font-code-sm text-code-sm text-secondary truncate">
                node: eu-central-atelier-01
              </span>
            </div>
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
              Order {order.id}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <span className="font-body-sm text-body-sm text-secondary">
                Placed on {orderDate} at {orderTime} CET
              </span>
              <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label-sm text-label-sm">
                <span className={`w-1.5 h-1.5 rounded-full ${payment.dot}`}></span>
                {payment.label}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded font-label-sm text-label-sm font-medium">
                {fulfillment.label}
              </span>
            </div>
          </div>
          {/* Quick Action Bar */}
          <div className="flex items-center gap-1 pt-2 border-t border-surface-container/60 mt-1">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors font-label-sm text-label-sm shadow-sm"
              type="button"
            >
              <span className="material-symbols-outlined text-[15px] text-secondary">
                print
              </span>
              <span>Print Invoice / Receipt</span>
            </button>
            <button
              onClick={handleResend}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface-container hover:bg-surface-container-high text-on-surface transition-colors font-label-sm text-label-sm shadow-sm"
              type="button"
            >
              <span className="material-symbols-outlined text-[15px] text-secondary">
                mail
              </span>
              <span>Resend Confirmation Email</span>
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
          <OrderCustomerDelivery order={order} />
          <OrderLineItems order={order} />
          <OrderPaymentSummary order={order} />
          <OrderFulfillmentForm
            lifecycleStage={lifecycleStage || order.lifecycleStage}
            trackingNumber={trackingNumber || order.trackingNumber || ''}
            internalNotes={internalNotes || order.internalNotes}
            onLifecycleChange={setLifecycleStage}
            onTrackingChange={setTrackingNumber}
            onNotesChange={setInternalNotes}
          />
        </div>

        {/* Fixed Footer */}
        <div className="px-4 py-3 bg-surface-container-low flex items-center justify-between shrink-0 border-t border-surface-container">
          <span className="font-code-sm text-code-sm text-secondary flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-surface-container font-mono text-[10px]">
              Esc
            </kbd>
            <span>to close</span>
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors font-label-md text-label-md shadow-sm"
              type="button"
            >
              Cancel / Close
            </button>
            <button
              onClick={handleSave}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors font-label-md text-label-md shadow-sm"
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">check</span>
              <span>Update Order & Dispatch</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-2xl animate-in slide-in-from-bottom duration-200"
        >
          {toast.type === 'success' ? (
            <span className="material-symbols-outlined text-[18px] text-primary">
              check_circle
            </span>
          ) : (
            <span className="material-symbols-outlined text-[18px] text-error">
              error
            </span>
          )}
          <span className="font-body-sm text-body-sm text-on-surface">
            {toast.message}
          </span>
        </div>
      )}
    </>
  )
}
