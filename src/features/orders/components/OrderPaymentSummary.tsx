import type { Order } from '@/features/orders/types/order.types'

interface OrderPaymentSummaryProps {
  order: Order
}

export default function OrderPaymentSummary({
  order,
}: OrderPaymentSummaryProps) {
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between pb-1 border-b border-surface-container">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Section 03 • Payment & Financial Breakdown
        </span>
        <span className="font-code-sm text-code-sm text-secondary">
          EUR Currency
        </span>
      </div>
      <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-1 shadow-sm font-body-sm text-body-sm">
        <div className="flex items-center justify-between text-secondary">
          <span>Subtotal</span>
          <span className="font-code-sm text-code-sm text-on-surface">
            €{order.subtotal.toFixed(2)}
          </span>
        </div>
        <div className="flex items-center justify-between text-secondary">
          <span>Shipping & Handling (Express)</span>
          <span className="font-code-sm text-code-sm text-on-surface">
            Free (€0.00 / Tier Promo)
          </span>
        </div>
        <div className="flex items-center justify-between text-secondary">
          <span>VAT (19% German MwSt included)</span>
          <span className="font-code-sm text-code-sm text-on-surface">
            €{order.vat.toFixed(2)}
          </span>
        </div>
        <div className="pt-1 border-t border-surface-container flex items-center justify-between font-medium text-primary">
          <span className="font-body-md text-body-md">Total Paid</span>
          <span className="font-headline-sm text-headline-sm text-primary font-semibold">
            €{order.total.toFixed(2)}
          </span>
        </div>
        <div className="pt-1 flex items-center gap-1 font-code-sm text-code-sm text-secondary">
          <span className="material-symbols-outlined text-[16px] text-primary">
            credit_card
          </span>
          <span>
            {order.paymentMethod} via {order.paymentProvider} •{' '}
            {order.paymentAuthStatus}
          </span>
        </div>
      </div>
    </section>
  )
}
