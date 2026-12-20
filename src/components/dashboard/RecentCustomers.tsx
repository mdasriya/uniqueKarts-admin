import { Link } from 'react-router'
import { getCustomerInitials } from '@/features/orders/types/order.types'
import {
  timeAgo,
  type RecentCustomerItem,
} from '@/features/dashboard/types/dashboard.types'

interface RecentCustomersProps {
  customers: RecentCustomerItem[]
  loading: boolean
  serverTime?: string | null
}

export default function RecentCustomers({ customers, loading, serverTime }: RecentCustomersProps) {
  return (
    <div className="bg-surface-container-lowest rounded-lg shadow-sm p-4 flex flex-col gap-1.5">
      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Recent Customers
        </span>
        <Link
          to="/users"
          className="font-body-sm text-body-sm text-secondary hover:text-on-surface transition-colors font-medium"
        >
          View All
        </Link>
      </div>
      {loading ? (
        <div className="flex flex-col gap-2 pt-2" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-11 animate-pulse rounded bg-surface-container-low" />
          ))}
        </div>
      ) : customers.length === 0 ? (
        <p className="font-body-sm text-body-sm text-secondary py-3">
          No customers yet. New registrations will appear here.
        </p>
      ) : (
        <div className="flex flex-col divide-y divide-surface-container-low">
          {customers.map((customer) => (
            <div key={customer.id} className="flex items-center gap-2.5 py-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary-container text-on-secondary-fixed font-code-sm text-code-sm font-semibold">
                {getCustomerInitials(customer.name)}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-medium text-on-surface leading-tight">
                  {customer.name}
                </span>
                <span className="truncate font-code-sm text-[11px] text-secondary leading-tight">
                  {customer.email}
                </span>
              </div>
              <div className="flex shrink-0 flex-col items-end">
                <span className="font-code-sm text-code-sm text-on-surface">
                  {customer.order_count} order{customer.order_count === 1 ? '' : 's'}
                </span>
                <span className="font-code-sm text-[11px] text-secondary">
                  {timeAgo(customer.created_at, serverTime)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
