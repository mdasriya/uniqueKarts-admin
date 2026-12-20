import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { Layers, Package, Plus, PlusSquare, ShoppingBag, Users } from 'lucide-react'
import MetricCard from '@/components/dashboard/MetricCard'
import RecentOrders from '@/components/dashboard/RecentOrders'
import RevenueChart from '@/components/dashboard/RevenueChart'
import TopProducts from '@/components/dashboard/TopProducts'
import RecentCustomers from '@/components/dashboard/RecentCustomers'
import LowReserveNotice from '@/components/dashboard/LowReserveNotice'
import OrderDialog from '@/components/dashboard/OrderDialog'
import { dashboardService } from '@/features/dashboard/services/dashboardService'
import {
  formatChangePct,
  formatCount,
  orderStatusMeta,
  timeAgo,
  type BackendDashboard,
  type BackendRecentOrder,
  type DashboardOrderRow,
} from '@/features/dashboard/types/dashboard.types'
import {
  formatINR,
  getCustomerInitials,
} from '@/features/orders/types/order.types'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { getErrorMessage, notify } from '@/lib/notify'
import { formatInDisplayTimeZone } from '@/lib/dateTime'

function toOrderRow(
  order: BackendRecentOrder,
  serverTime?: string | null,
): DashboardOrderRow {
  const meta = orderStatusMeta(order)
  const location = [order.shipping_city, order.shipping_state]
    .filter(Boolean)
    .join(', ')
  return {
    id: order.order_number,
    customerName: order.customer_name,
    customerLocation: location || '—',
    customerInitials: getCustomerInitials(order.customer_name),
    timeAgo: timeAgo(order.created_at, serverTime),
    items: `${order.item_count} item${order.item_count === 1 ? '' : 's'}`,
    statusKey: meta.key,
    statusLabel: meta.label,
    total: formatINR(order.total_amount),
  }
}

function greetingForHour(hour: number): string {
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard() {
  const { user } = useAuth()
  const [days, setDays] = useState(30)
  const [data, setData] = useState<BackendDashboard | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [openOrder, setOpenOrder] = useState<DashboardOrderRow | null>(null)

  const load = useCallback(async (rangeDays: number) => {
    setLoading(true)
    try {
      const dashboard = await dashboardService.getDashboard(rangeDays)
      setData(dashboard)
      setError(null)
    } catch (err) {
      const message = getErrorMessage(err, 'Unable to load dashboard data')
      setError(message)
      notify.error(err, 'Unable to load dashboard data', 'dashboard-load')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load(days)
  }, [days, load])

  const recentRows = useMemo(
    () =>
      (data?.recent_orders ?? []).map((o) => toOrderRow(o, data?.server_time)),
    [data],
  )

  const handleExport = () => {
    if (!data) return
    const headers = ['Order ID', 'Customer', 'Location', 'Placed', 'Items', 'Status', 'Total']
    const csv = [
      headers.join(','),
      ...data.recent_orders.map((o) => {
        const location = [o.shipping_city, o.shipping_state].filter(Boolean).join(', ')
        return [
          o.order_number,
          o.customer_name,
          location,
          formatInDisplayTimeZone(o.created_at),
          o.item_count,
          orderStatusMeta(o).label,
          formatINR(o.total_amount),
        ]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(',')
      }),
    ].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'uniquekarts-orders-export.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const firstName = user?.name?.split(' ')[0] ?? ''
  const todayLabel = formatInDisplayTimeZone(new Date(), {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const summary = data?.summary

  return (
    <div className="flex flex-col w-full gap-6">
      {/* Executive Header & Action Bar */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-1">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Operational Briefing
            </span>
            <span className="text-secondary/40 text-[10px]">•</span>
            <span className="font-code-sm text-code-sm text-secondary">
              {todayLabel}
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              {greetingForHour(
                Number(
                  formatInDisplayTimeZone(new Date(), {
                    hour: 'numeric',
                    hourCycle: 'h23',
                  }),
                ) || 0,
              )}
              {firstName ? `, ${firstName}` : ''}
            </h1>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container-low shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                Live Store Data
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 self-start lg:self-auto">
          <Link
            to="/categories"
            className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-low transition-all duration-150"
          >
            <Plus className="text-secondary text-[18px] group-hover:text-on-surface" />
            <span className="font-body-sm text-body-sm font-medium">
              New Category
            </span>
          </Link>
          <Link
            to="/products"
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary shadow-sm hover:bg-primary-container transition-all duration-150"
          >
            <PlusSquare className="text-[18px]" />
            <span className="font-body-sm text-body-sm font-medium">
              Add Product
            </span>
          </Link>
        </div>
      </section>

      {error && !data ? (
        <section className="bg-surface-container-lowest rounded-lg shadow-sm p-8 flex flex-col items-center gap-3 text-center">
          <p className="font-body-sm text-body-sm text-on-surface font-medium">
            Unable to load dashboard data
          </p>
          <p className="font-body-sm text-body-sm text-secondary">{error}</p>
          <button
            type="button"
            onClick={() => void load(days)}
            className="px-4 py-2 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-medium hover:bg-primary-container transition-colors"
          >
            Retry
          </button>
        </section>
      ) : (
        <>
          {/* Key Metrics Matrix */}
          <section className="animate-fade-up grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {loading && !summary
              ? [0, 1, 2, 3].map((i) => (
                  <div
                    key={i}
                    className="bg-surface-container-lowest p-4 rounded-lg shadow-sm h-[118px] animate-pulse"
                    aria-hidden="true"
                  />
                ))
              : summary && (
                  <>
                    <MetricCard
                      label="Total Products"
                      value={formatCount(summary.total_products)}
                      icon={Package}
                      supportingText={`${summary.low_stock_products} low-stock`}
                      secondaryText={formatChangePct(summary.products_change_pct)}
                    />
                    <MetricCard
                      label="Total Categories"
                      value={formatCount(summary.total_categories)}
                      icon={Layers}
                      supportingText="Active collections"
                      secondaryText=""
                    />
                    <MetricCard
                      label="Total Customers"
                      value={formatCount(summary.total_customers)}
                      icon={Users}
                      supportingText="Registered customers"
                      secondaryText={formatChangePct(summary.customers_change_pct)}
                    />
                    <MetricCard
                      label="Total Orders"
                      value={formatCount(summary.total_orders)}
                      icon={ShoppingBag}
                      supportingText={`${summary.pending_orders} pending fulfillment`}
                      secondaryText={formatChangePct(summary.orders_change_pct)}
                      sparkline={(data?.revenue_series ?? []).map((p) => p.orders)}
                    />
                  </>
                )}
          </section>

          <RevenueChart
            series={data?.revenue_series ?? []}
            totalRevenue={summary?.total_revenue ?? '0.00'}
            revenueChangePct={summary?.revenue_change_pct ?? null}
            days={days}
            onDaysChange={setDays}
            loading={loading && !data}
          />

          {/* Editorial Split: Ledger (8 cols) | Utility Panel (4 cols) */}
          <section className="animate-fade-up grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8">
              <RecentOrders
                orders={recentRows}
                totalOrders={summary?.total_orders ?? 0}
                loading={loading}
                onRefresh={() => void load(days)}
                onExport={handleExport}
                onPrint={() => window.print()}
                onSelectOrder={setOpenOrder}
              />
            </div>
            <div className="lg:col-span-4 flex flex-col gap-6">
              <TopProducts products={data?.top_products ?? []} loading={loading && !data} />
              <RecentCustomers customers={data?.recent_customers ?? []} loading={loading && !data} serverTime={data?.server_time} />
              <LowReserveNotice count={summary?.low_stock_products ?? 0} loading={loading && !data} />
            </div>
          </section>
        </>
      )}

      <OrderDialog
        open={!!openOrder}
        onClose={() => setOpenOrder(null)}
        order={openOrder}
      />
    </div>
  )
}
