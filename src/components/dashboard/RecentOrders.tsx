import React from 'react'
import { Link } from 'react-router'
import { RefreshCw } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  DASHBOARD_ORDERS,
  type DashboardOrder,
} from '@/data/dashboard'

const STATUS_VARIANTS: Record<
  string,
  { bg: string; text: string; dot: string }
> = {
  'paid-processing': {
    bg: 'bg-surface-container-high',
    text: 'text-on-surface',
    dot: 'bg-primary',
  },
  shipped: {
    bg: 'bg-secondary-container',
    text: 'text-on-surface-variant',
    dot: 'bg-secondary',
  },
  delivered: {
    bg: 'bg-surface-container-high',
    text: 'text-on-surface-variant',
    dot: 'bg-secondary',
  },
  'payment-pending': {
    bg: 'bg-error-container',
    text: 'text-on-error-container',
    dot: 'bg-error',
  },
}

const AVATAR_VARIANTS: Record<string, { bg: string; text: string }> = {
  CD: { bg: 'bg-tertiary-fixed', text: 'text-on-tertiary-fixed' },
  SL: { bg: 'bg-secondary-fixed-dim', text: 'text-on-surface' },
}

const avatarVariant = (initials: string) =>
  AVATAR_VARIANTS[initials] ?? {
    bg: 'bg-secondary-container',
    text: 'text-on-secondary-fixed',
  }

interface OrderRowProps {
  order: DashboardOrder
  onSelect: (order: DashboardOrder) => void
}

const OrderRow = ({ order, onSelect }: OrderRowProps) => {
  const variant = STATUS_VARIANTS[order.status] ?? STATUS_VARIANTS.delivered
  const avatar = avatarVariant(order.customerInitials)

  return (
    <tr
      onClick={() => onSelect(order)}
      className="hover:bg-surface-container-low/60 transition-colors group cursor-pointer"
    >
      <td className="py-3.5 px-3 font-code-sm text-code-sm font-medium text-on-surface group-hover:text-primary">
        {order.id}
      </td>
      <td className="py-3.5 px-3">
        <div className="flex items-center gap-2.5">
          <div
            className={cn(
              'w-7 h-7 rounded-full flex items-center justify-center font-code-sm text-code-sm font-semibold shrink-0',
              avatar.bg,
              avatar.text,
            )}
          >
            {order.customerInitials}
          </div>
          <div className="flex flex-col">
            <span className="font-medium text-on-surface leading-tight">
              {order.customerName}
            </span>
            <span className="font-code-sm text-[11px] text-secondary leading-tight">
              {order.customerLocation}
            </span>
          </div>
        </div>
      </td>
      <td className="py-3.5 px-3 text-secondary font-code-sm text-code-sm hidden sm:table-cell">
        {order.timeAgo}
      </td>
      <td className="py-3.5 px-3 text-secondary hidden md:table-cell">
        {order.items}
      </td>
      <td className="py-3.5 px-3">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-label-sm font-label-sm',
            variant.bg,
            variant.text,
          )}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${variant.dot}`}></span>
          {order.statusLabel}
        </span>
      </td>
      <td className="py-3.5 px-3 text-right font-headline-md text-[16px] text-on-surface">
        {order.total}
      </td>
    </tr>
  )
}

interface RecentOrdersProps {
  onRefresh: () => void
  onExport: () => void
  onPrint: () => void
  onSelectOrder: (order: DashboardOrder) => void
}

export default function RecentOrders({
  onRefresh,
  onExport,
  onPrint,
  onSelectOrder,
}: RecentOrdersProps) {
  const [isRefreshing, setIsRefreshing] = React.useState(false)

  const handleRefresh = () => {
    setIsRefreshing(true)
    onRefresh()
    setTimeout(() => setIsRefreshing(false), 750)
  }

  return (
    <div className="bg-surface-container-lowest rounded-lg shadow-sm p-4 flex flex-col gap-1.5">
      <div className="flex items-center justify-between pb-3">
        <div className="flex items-center gap-2">
          <h2 className="font-headline-md text-headline-sm text-on-surface font-medium">
            Recent Orders
          </h2>
          <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-code-sm text-code-sm">
            Live Stream
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleRefresh}
            className="p-1 text-secondary hover:text-on-surface transition-colors"
            title="Sync live updates"
            type="button"
          >
            <RefreshCw className={cn('text-[18px]', isRefreshing && 'animate-spin')} />
          </button>
          <Link to="/orders" className="font-body-sm text-body-sm text-secondary hover:text-on-surface transition-colors font-medium">
            View All (3,842)
          </Link>
        </div>
      </div>
      <div className="overflow-x-auto -mx-4 px-4">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-surface-container-low text-secondary font-label-sm text-label-sm uppercase tracking-wider">
              <th className="py-2.5 px-3 rounded-l" scope="col">
                Order ID
              </th>
              <th className="py-2.5 px-3" scope="col">
                Customer
              </th>
              <th className="py-2.5 px-3 hidden sm:table-cell" scope="col">
                Placed
              </th>
              <th className="py-2.5 px-3 hidden md:table-cell" scope="col">
                Items
              </th>
              <th className="py-2.5 px-3" scope="col">
                Status
              </th>
              <th className="py-2.5 px-3 text-right rounded-r" scope="col">
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y-0 text-on-surface font-body-sm text-body-sm">
            {DASHBOARD_ORDERS.map((order) => (
              <OrderRow key={order.id} order={order} onSelect={onSelectOrder} />
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between pt-3 bg-surface-container-lowest text-secondary font-body-sm text-body-sm">
        <span>Showing 5 most recent orders</span>
        <div className="flex items-center gap-2">
          <button
            onClick={onExport}
            className="px-2 py-1 rounded bg-surface-container-low text-secondary hover:text-on-surface text-label-sm font-label-sm"
            type="button"
          >
            Ledger Export
          </button>
          <button
            onClick={onPrint}
            className="px-2 py-1 rounded bg-surface-container-low text-secondary hover:text-on-surface text-label-sm font-label-sm"
            type="button"
          >
            Batch Print
          </button>
        </div>
      </div>
    </div>
  )
}
