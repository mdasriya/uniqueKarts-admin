import type { Order } from '@/features/orders/types/order.types'

interface OrderCustomerDeliveryProps {
  order: Order
}

export default function OrderCustomerDelivery({
  order,
}: OrderCustomerDeliveryProps) {
  return (
    <section className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between pb-1 border-b border-surface-container">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Section 01 • Customer & Delivery
        </span>
        <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-medium">
          Returning Customer ({order.items} orders)
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1">
        {/* Customer Profile Card */}
        <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-secondary-container text-on-surface flex items-center justify-center font-label-sm text-label-sm font-semibold shrink-0">
              {order.customerInitials}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-body-md text-body-md font-medium text-primary truncate">
                {order.customerName}
              </span>
              <span className="font-code-sm text-code-sm text-secondary truncate">
                {order.customerEmail}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1 font-code-sm text-code-sm text-secondary pl-0.5">
            <span className="material-symbols-outlined text-[15px]">call</span>
            <span>{order.customerPhone}</span>
          </div>
        </div>
        {/* Shipping Address Card */}
        <div className="p-2 rounded-xl bg-surface-container-low flex flex-col justify-between text-body-sm text-secondary gap-1.5">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-semibold block mb-0.5">
              Shipping Address
            </span>
            <p className="font-body-sm text-body-sm text-on-surface leading-tight">
              {order.customerAddress.name}
            </p>
            <p className="leading-tight">{order.customerAddress.street}</p>
            <p className="leading-tight">
              {order.customerAddress.postalCode} {order.customerAddress.city} •{' '}
              {order.customerAddress.country}
            </p>
          </div>
          <div className="pt-1.5 border-t border-surface-container flex flex-col gap-0.5">
            <span className="font-code-sm text-code-sm text-primary font-medium flex items-center gap-1">
              <span className="material-symbols-outlined text-[14px] text-secondary">
                local_shipping
              </span>
              {order.carrier} • Signature Required
            </span>
            <span className="font-code-sm text-code-sm text-secondary">
              Tracking: {order.trackingStatus}
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}
