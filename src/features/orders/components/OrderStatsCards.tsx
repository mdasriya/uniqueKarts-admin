import { Clock, IndianRupee, PackageCheck, Receipt } from 'lucide-react'
import type { OrderStats } from '@/features/orders/types/order.types'
import { formatINR } from '@/features/orders/types/order.types'
import ProductMetrics from '@/features/products/components/ProductMetrics'
import { Skeleton } from '@/components/ui/skeleton'

interface OrderStatsCardsProps {
  stats: OrderStats | null
  isLoading: boolean
}

const GRID_CLASS = 'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6'

function StatsCardSkeleton() {
  return (
    <div className="relative overflow-hidden bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="w-8 h-8 rounded-lg" />
      </div>
      <Skeleton className="h-7 w-20 mt-3" />
    </div>
  )
}

/**
 * The four order summary cards. Values come from GET /admin/orders/stats
 * (e.g. revenue = SUM(total_amount) over delivered orders, computed in SQL
 * on the backend) — never derived from the visible table page.
 * On fetch failure values render as "—" (no placeholder numbers).
 */
export default function OrderStatsCards({ stats, isLoading }: OrderStatsCardsProps) {
  if (isLoading) {
    return (
      <div className={GRID_CLASS} role="status" aria-label="Loading order statistics">
        {Array.from({ length: 4 }).map((_, i) => (
          <StatsCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  const count = (value: number | undefined) =>
    value !== undefined ? value.toLocaleString('en-IN') : '—'

  return (
    <section className={GRID_CLASS} aria-label="Order summary statistics">
      <ProductMetrics
        label="Total Orders"
        value={count(stats?.total_orders)}
        icon={Receipt}
      />
      <ProductMetrics
        label="Total Revenue"
        value={stats ? formatINR(stats.total_revenue) : '—'}
        icon={IndianRupee}
      />
      <ProductMetrics
        label="Delivered Orders"
        value={count(stats?.delivered_orders)}
        icon={PackageCheck}
      />
      <ProductMetrics
        label="Pending Orders"
        value={count(stats?.pending_orders)}
        icon={Clock}
      />
    </section>
  )
}
