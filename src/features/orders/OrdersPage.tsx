import { useMemo, useState } from 'react'
import type { Order } from '@/features/orders/types/order.types'
import { ORDERS, ORDERS_COUNT } from '@/features/orders/data/orders.data'
import OrdersPageHeader from '@/features/orders/components/OrdersPageHeader'
import OrderMetrics from '@/features/orders/components/OrderMetrics'
import OrderFilters from '@/features/orders/components/OrderFilters'
import OrdersTable from '@/features/orders/components/OrdersTable'
import OrderPagination from '@/features/orders/components/OrderPagination'
import OrderDetailsDrawer from '@/features/orders/components/OrderDetailsDrawer'
import {
  AlertTriangle,
  CircleCheck,
  Package,
  Receipt,
} from 'lucide-react'

const INITIAL_FILTERS = {
  search: '',
  status: 'all',
  payment: 'all',
  dateRange: 'last30',
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>(ORDERS)
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [drawerOrder, setDrawerOrder] = useState<Order | null>(null)

  const closeAllMenus = () => {}

  const filtered = useMemo(() => {
    let result = orders.filter((o) => {
      if (filters.search) {
        const q = filters.search.toLowerCase()
        if (
          !o.id.toLowerCase().includes(q) &&
          !o.customerName.toLowerCase().includes(q) &&
          !o.customerEmail.toLowerCase().includes(q)
        )
          return false
      }
      if (filters.status !== 'all' && o.fulfillmentStatus !== filters.status)
        return false
      if (filters.payment !== 'all' && o.paymentStatus !== filters.payment)
        return false
      return true
    })
    switch (filters.dateRange) {
      default:
        break
    }
    return result
  }, [orders, filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, currentPage, pageSize])

  const handleFilterChange = (next: typeof filters) => {
    setFilters(next)
    setPage(1)
    closeAllMenus()
  }

  const handleExportCsv = () => {
    const headers = [
      'id',
      'date',
      'customerName',
      'customerEmail',
      'items',
      'total',
      'vat',
      'paymentStatus',
      'fulfillmentStatus',
    ]
    const rows = orders.map((o) =>
      [
        o.id,
        o.date,
        o.customerName,
        o.customerEmail,
        o.items,
        o.total,
        o.vat,
        o.paymentStatus,
        o.fulfillmentStatus,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(','),
    )
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'atelier-orders-export.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleFilterPresets = () => {
    // Placeholder for future implementation
  }

  const handleViewDetails = (order: Order) => {
    setDrawerOrder(order)
  }

  const handleSaveOrder = (values: Partial<Order>) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === drawerOrder?.id ? { ...o, ...values } : o,
      ),
    )
    setDrawerOrder(null)
  }

  return (
    <div className="flex flex-col w-full">
      <OrdersPageHeader
        onExportCsv={handleExportCsv}
        onFilterPresets={handleFilterPresets}
      />
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        <OrderMetrics
          label="Total Orders"
          value={orders.length.toLocaleString()}
          icon={Receipt}
          supportingText="Lifetime processed across storefronts"
          iconVariant="default"
        />
        <OrderMetrics
          label="Pending Fulfillment"
          value={orders.filter((o) => o.fulfillmentStatus === 'pending').length.toLocaleString()}
          chip="Urgent"
          chipVariant="urgent"
          supportingText="Action required • Ready to pack"
          icon={AlertTriangle}
          iconVariant="tertiary"
        />
        <OrderMetrics
          label="In Processing"
          value={orders.filter((o) => o.fulfillmentStatus === 'processing').length.toLocaleString()}
          supportingText="Active fulfillment & dispatch"
          icon={Package}
          iconVariant="secondary"
        />
        <OrderMetrics
          label="Delivered"
          value={orders.filter((o) => o.fulfillmentStatus === 'delivered').length.toLocaleString()}
          chip="96.0%"
          supportingText="96.0% successful fulfillment"
          icon={CircleCheck}
          iconVariant="surface-high"
          variant="delivered"
        />
      </section>
      <OrderFilters onFilterChange={handleFilterChange} />
      <section className="bg-surface-container-lowest rounded-lg shadow-sm overflow-hidden flex flex-col">
        <OrdersTable
          orders={paginated}
          selectedIds={selectedIds}
          onSelect={(id, checked) => {
            setSelectedIds((prev) =>
              checked ? [...prev, id] : prev.filter((i) => i !== id),
            )
          }}
          onSelectAll={(checked) => {
            setSelectedIds(
              checked ? paginated.map((o) => o.id) : [],
            )
          }}
          onViewDetails={handleViewDetails}
        />
        <OrderPagination
          totalCount={ORDERS_COUNT}
          page={currentPage}
          pageSize={pageSize}
          onPageChange={(p) => {
            setPage(p)
            closeAllMenus()
          }}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
            closeAllMenus()
          }}
        />
      </section>

      <OrderDetailsDrawer
        open={drawerOrder !== null}
        order={drawerOrder}
        onClose={() => setDrawerOrder(null)}
        onSave={handleSaveOrder}
      />
    </div>
  )
}
