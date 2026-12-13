import { useState } from 'react'
import { Link } from 'react-router'
import {
  Plus,
  PlusSquare,
} from 'lucide-react'
import {
  DASHBOARD_METRICS,
  DASHBOARD_ORDERS,
  type DashboardMetric,
} from '@/data/dashboard'
import MetricCard from '@/components/dashboard/MetricCard'
import RecentOrders from '@/components/dashboard/RecentOrders'
import QuickOperations from '@/components/dashboard/QuickOperations'
import CatalogHealth from '@/components/dashboard/CatalogHealth'
import LowReserveNotice from '@/components/dashboard/LowReserveNotice'
import OrderDialog from '@/components/dashboard/OrderDialog'
import { CATALOG_HEALTH_ITEMS } from '@/data/dashboard'

export default function Dashboard() {
  const [openOrder, setOpenOrder] = useState<{
    id: string
    customerName: string
    customerLocation: string
    items: string
    statusLabel: string
    total: string
    timeAgo: string
  } | null>(null)

  const handleExport = () => {
    const headers = ['Order ID', 'Customer', 'Location', 'Placed', 'Items', 'Status', 'Total']
    const csv = [
      headers.join(','),
      ...DASHBOARD_ORDERS.map((o) =>
        [o.id, o.customerName, o.customerLocation, o.timeAgo, o.items, o.statusLabel, o.total]
          .map((c) => `"${String(c).replace(/"/g, '""')}"`)
          .join(','),
      ),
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
              Zurich Vault Node • UTC+1
            </span>
          </div>
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
              Good morning, Christian
            </h1>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-surface-container-low shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
              <span className="font-label-sm text-label-sm text-on-surface-variant font-medium">
                Live Store Catalog • Operational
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

      {/* Key Metrics Matrix */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {DASHBOARD_METRICS.map((metric: DashboardMetric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </section>

      {/* Editorial Split: Ledger (8 cols) | Utility & Health Panel (4 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8">
          <RecentOrders
            onRefresh={() => {}}
            onExport={handleExport}
            onPrint={() => window.print()}
            onSelectOrder={setOpenOrder}
          />
        </div>
        <div className="lg:col-span-4 flex flex-col gap-6">
          <QuickOperations onPendingApprovals={() => {}} />
          <CatalogHealth items={CATALOG_HEALTH_ITEMS} />
          <LowReserveNotice />
        </div>
      </section>

      <OrderDialog
        open={!!openOrder}
        onClose={() => setOpenOrder(null)}
        order={openOrder}
      />
    </div>
  )
}
