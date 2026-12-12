import {
  MoreHorizontal,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Order } from '@/features/orders/types/order.types'

const PAYMENT_BADGE: Record<
  Order['paymentStatus'],
  { bg: string; text: string; label: string }
> = {
  paid: {
    bg: 'bg-surface-container-high',
    text: 'text-on-surface',
    label: 'Paid',
  },
  pending: {
    bg: 'bg-tertiary-fixed',
    text: 'text-on-tertiary-fixed',
    label: 'Pending',
  },
  refunded: {
    bg: 'bg-surface-container',
    text: 'text-secondary',
    label: 'Refunded',
  },
  failed: {
    bg: 'bg-surface-container-highest',
    text: 'text-secondary',
    label: 'Failed',
  },
}

const FULFILLMENT_BADGE: Record<
  Order['fulfillmentStatus'],
  { bg: string; text: string; label: string }
> = {
  processing: {
    bg: 'bg-tertiary-fixed',
    text: 'text-on-tertiary-fixed',
    label: 'Processing',
  },
  shipped: {
    bg: 'bg-secondary-fixed',
    text: 'text-on-secondary-fixed',
    label: 'Shipped',
  },
  delivered: {
    bg: 'bg-surface-container-high',
    text: 'text-on-surface',
    label: 'Delivered',
  },
  pending: {
    bg: 'bg-surface-container',
    text: 'text-secondary',
    label: 'Pending',
  },
  cancelled: {
    bg: 'bg-surface-container-high',
    text: 'text-secondary',
    label: 'Cancelled',
  },
}

interface OrdersTableProps {
  orders: Order[]
  selectedIds: string[]
  onSelect: (id: string, checked: boolean) => void
  onSelectAll: (checked: boolean) => void
  onViewDetails: (order: Order) => void
}

export default function OrdersTable({
  orders,
  selectedIds,
  onSelect,
  onSelectAll,
  onViewDetails,
}: OrdersTableProps) {
  const isAllSelected =
    orders.length > 0 && orders.every((o) => selectedIds.includes(o.id))

  return (
    <div className="bg-surface-container-lowest rounded-lg shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low">
              <th className="py-3 px-4 w-10 text-center">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  className="w-4 h-4 rounded bg-surface-container text-primary cursor-pointer accent-primary align-middle"
                  id="selectAllOrders"
                />
              </th>
              <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Order &amp; Date
              </th>
              <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Customer
              </th>
              <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Items
              </th>
              <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary text-right">
                Total Amount
              </th>
              <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Payment
              </th>
              <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Fulfillment
              </th>
              <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider text-secondary text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-0" id="ordersTableBody">
            {orders.map((order) => {
              const isSelected = selectedIds.includes(order.id)
              const paymentBadge = PAYMENT_BADGE[order.paymentStatus]
              const fulfillmentBadge =
                FULFILLMENT_BADGE[order.fulfillmentStatus]

              return (
                <tr
                  key={order.id}
                  className={cn(
                    'hover:bg-surface-container-low/60 transition-colors group',
                    order.paymentStatus === 'refunded'
                      ? 'bg-surface-container-lowest'
                      : '',
                  )}
                >
                  <td className="py-3.5 px-4 text-center">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => onSelect(order.id, e.target.checked)}
                      className="order-checkbox w-4 h-4 rounded bg-surface-container cursor-pointer accent-primary align-middle"
                    />
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col">
                      <span className="font-code-sm text-code-sm font-semibold text-primary">
                        {order.id}
                      </span>
                      <span className="font-body-sm text-body-sm text-secondary">
                        {order.date}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-secondary-container text-on-surface flex items-center justify-center font-label-sm text-label-sm font-semibold">
                        {order.customerInitials}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-body-sm text-body-sm font-medium text-on-surface truncate">
                          {order.customerName}
                        </span>
                        <span className="font-code-sm text-code-sm text-secondary truncate">
                          {order.customerEmail}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <div className="flex -space-x-1.5 overflow-hidden">
                        {order.itemImages.map((img, idx) => (
                          <img
                            key={idx}
                            src={img}
                            alt=""
                            className="inline-block w-7 h-7 rounded object-cover shadow-sm"
                            onError={(e) => {
                              ;(e.target as HTMLImageElement).src =
                                'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22 viewBox=%220 0 200 200%22><rect fill=%22%23efeeec%22 width=%22200%22 height=%22200%22/><text fill=%22%23615e59%22 font-size=%2214%22 x=%2250%22 y=%22100%22 text-anchor=%22middle%22>Image</text></svg>'
                            }}
                          />
                        ))}
                      </div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant font-medium">
                        {order.items} item{order.items !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="flex flex-col items-end">
                      <span className="font-code-sm text-code-sm font-semibold text-primary">
                        €{order.total.toFixed(2)}
                      </span>
                      {order.vat > 0 && (
                        <span className="font-code-sm text-code-sm text-secondary">
                          incl. VAT (€{order.vat.toFixed(2)})
                        </span>
                      )}
                      {order.paymentStatus === 'refunded' && (
                        <span className="font-code-sm text-code-sm text-secondary line-through">
                          Refund Issued
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label-sm text-label-sm',
                        paymentBadge.bg,
                        paymentBadge.text,
                      )}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        order.paymentStatus === 'paid'
                          ? 'bg-primary'
                          : order.paymentStatus === 'pending'
                            ? 'bg-secondary'
                            : 'bg-outline'
                      }`}></span>
                      {paymentBadge.label}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={cn(
                        'inline-flex items-center px-2.5 py-0.5 rounded font-label-sm text-label-sm font-medium',
                        fulfillmentBadge.bg,
                        fulfillmentBadge.text,
                      )}
                    >
                      {fulfillmentBadge.label}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        className="p-1 rounded text-secondary hover:text-primary hover:bg-surface-container-high transition-colors"
                        title="View Details"
                        type="button"
                        onClick={() => onViewDetails(order)}
                      >
                        <span className="material-symbols-outlined text-[18px]">visibility</span>
                      </button>
                      <button
                        className="p-1 rounded text-secondary hover:text-primary hover:bg-surface-container-high transition-colors"
                        title="More Options"
                        type="button"
                      >
                        <MoreHorizontal className="text-[18px]" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
