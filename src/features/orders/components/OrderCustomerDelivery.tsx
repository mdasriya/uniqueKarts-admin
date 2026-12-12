import { Mail, Phone } from 'lucide-react'
import type { BackendOrder } from '@/features/orders/types/order.types'
import { getCustomerInitials } from '@/features/orders/types/order.types'

interface OrderCustomerDeliveryProps {
  order: BackendOrder
}

export default function OrderCustomerDelivery({ order }: OrderCustomerDeliveryProps) {
  const customerName = order.customer_name ?? order.shipping_name

  return (
    <section className="flex flex-col gap-1.5">
      <div className="pb-1 border-b border-surface-container">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Customer &amp; Delivery
        </span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1">
        {/* Customer Profile Card */}
        <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-secondary-container text-on-surface flex items-center justify-center font-label-sm text-label-sm font-semibold shrink-0">
              {getCustomerInitials(customerName)}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="font-body-md text-body-md font-medium text-primary truncate">
                {customerName}
              </span>
              <span className="font-code-sm text-code-sm text-secondary truncate">
                {order.customer_email ?? '—'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 font-code-sm text-code-sm text-secondary pl-0.5">
            <Phone className="text-[14px] shrink-0" />
            <span>{order.shipping_phone}</span>
            {order.customer_email && (
              <>
                <Mail className="text-[14px] shrink-0 ml-2" />
                <span className="truncate">{order.customer_email}</span>
              </>
            )}
          </div>
        </div>
        {/* Shipping Address Card (order-time snapshot) */}
        <div className="p-2 rounded-xl bg-surface-container-low flex flex-col text-body-sm text-secondary gap-1.5">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-semibold block">
            Shipping Address
          </span>
          <div>
            <p className="font-body-sm text-body-sm text-on-surface leading-tight">
              {order.shipping_name}
            </p>
            <p className="leading-tight">{order.shipping_address}</p>
            {order.shipping_landmark && (
              <p className="leading-tight">Landmark: {order.shipping_landmark}</p>
            )}
            <p className="leading-tight">
              {order.shipping_city}, {order.shipping_state} — {order.shipping_pincode}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
