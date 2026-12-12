import { Banknote } from 'lucide-react'
import type { BackendOrder } from '@/features/orders/types/order.types'
import { formatINR, formatPaymentMethod } from '@/features/orders/types/order.types'
import PaymentStatusBadge from '@/features/orders/components/PaymentStatusBadge'

interface OrderPaymentSummaryProps {
  order: BackendOrder
}

export default function OrderPaymentSummary({ order }: OrderPaymentSummaryProps) {
  return (
    <section className="flex flex-col gap-1.5">
      <div className="pb-1 border-b border-surface-container">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Payment &amp; Price Breakdown
        </span>
      </div>
      <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-1 shadow-sm font-body-sm text-body-sm">
        <div className="flex items-center justify-between text-secondary">
          <span>Subtotal</span>
          <span className="font-code-sm text-code-sm text-on-surface tabular-nums">
            {formatINR(order.subtotal)}
          </span>
        </div>
        <div className="flex items-center justify-between text-secondary">
          <span>Shipping</span>
          <span className="font-code-sm text-code-sm text-on-surface tabular-nums">
            {formatINR(order.shipping_fee)}
          </span>
        </div>
        <div className="pt-1 border-t border-surface-container flex items-center justify-between font-medium text-primary">
          <span className="font-body-md text-body-md">Total</span>
          <span className="font-headline-sm text-headline-sm text-primary font-semibold tabular-nums">
            {formatINR(order.total_amount)}
          </span>
        </div>
        <div className="pt-1 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-code-sm text-code-sm text-secondary">
            <Banknote className="text-secondary text-[16px]" />
            {formatPaymentMethod(order.payment_method)}
          </span>
          <PaymentStatusBadge status={order.payment_status} />
        </div>
      </div>
    </section>
  )
}
