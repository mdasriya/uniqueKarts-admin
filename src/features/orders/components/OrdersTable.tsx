import { Eye } from 'lucide-react'
import type { BackendOrder } from '@/features/orders/types/order.types'
import {
  formatINR,
  formatOrderDate,
  getCustomerInitials,
  getItemCount,
} from '@/features/orders/types/order.types'
import OrderStatusBadge from '@/features/orders/components/OrderStatusBadge'
import PaymentStatusBadge from '@/features/orders/components/PaymentStatusBadge'

interface OrdersTableProps {
  orders: BackendOrder[]
  onViewDetails: (orderId: string) => void
}

const IMAGE_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22 viewBox=%220 0 200 200%22><rect fill=%22%23efeeec%22 width=%22200%22 height=%22200%22/><text fill=%22%23615e59%22 font-size=%2214%22 x=%2250%22 y=%22100%22 text-anchor=%22middle%22>Image</text></svg>'

export default function OrdersTable({ orders, onViewDetails }: OrdersTableProps) {
  return (
    <div className="overflow-x-auto w-full">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low">
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary" scope="col">
              Order &amp; Date
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary" scope="col">
              Customer
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary" scope="col">
              Items
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary text-right" scope="col">
              Total Amount
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary" scope="col">
              Payment
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary" scope="col">
              Status
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary text-right" scope="col">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/40">
          {orders.map((order) => {
            const customerName = order.customer_name ?? order.shipping_name
            const itemCount = getItemCount(order)
            const thumbnails = order.items
              .map((item) => item.image_url)
              .filter((url): url is string => Boolean(url))
              .slice(0, 3)

            return (
              <tr key={order.id} className="hover:bg-surface-container-low/60 transition-colors">
                <td className="py-3.5 px-4">
                  <div className="flex flex-col">
                    <span className="font-code-sm text-code-sm font-semibold text-primary">
                      {order.order_number}
                    </span>
                    <span className="font-body-sm text-body-sm text-secondary">
                      {formatOrderDate(order.created_at)}
                    </span>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-secondary-container text-on-surface flex items-center justify-center font-label-sm text-label-sm font-semibold shrink-0">
                      {getCustomerInitials(customerName)}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <span className="font-body-sm text-body-sm font-medium text-on-surface truncate">
                        {customerName}
                      </span>
                      <span className="font-code-sm text-code-sm text-secondary truncate">
                        {order.customer_email ?? '—'}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    {thumbnails.length > 0 && (
                      <div className="flex -space-x-1.5 overflow-hidden">
                        {thumbnails.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt=""
                            className="inline-block w-7 h-7 rounded object-cover shadow-sm"
                            onError={(e) => {
                              ;(e.target as HTMLImageElement).src = IMAGE_FALLBACK
                            }}
                          />
                        ))}
                      </div>
                    )}
                    <span className="font-body-sm text-body-sm text-on-surface-variant font-medium">
                      {itemCount} item{itemCount !== 1 ? 's' : ''}
                    </span>
                  </div>
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <span className="font-code-sm text-code-sm font-semibold text-primary tabular-nums">
                    {formatINR(order.total_amount)}
                  </span>
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <PaymentStatusBadge status={order.payment_status} />
                </td>
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <OrderStatusBadge status={order.status} />
                </td>
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <button
                    className="p-1.5 rounded text-secondary hover:text-primary hover:bg-surface-container-high transition-colors"
                    title="View Details"
                    aria-label={`View details for order ${order.order_number}`}
                    type="button"
                    onClick={() => onViewDetails(order.id)}
                  >
                    <Eye className="text-[18px]" />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
