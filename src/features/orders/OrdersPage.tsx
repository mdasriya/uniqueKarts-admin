import { useCallback, useEffect, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import type {
  BackendOrder,
  OrderPaginationMeta,
  OrderStats,
} from '@/features/orders/types/order.types'
import { orderService } from '@/features/orders/services/orderService'
import OrdersPageHeader from '@/features/orders/components/OrdersPageHeader'
import OrderFilters from '@/features/orders/components/OrderFilters'
import OrdersTable from '@/features/orders/components/OrdersTable'
import OrdersTableSkeleton from '@/features/orders/components/OrdersTableSkeleton'
import OrderStatsCards from '@/features/orders/components/OrderStatsCards'
import OrderPagination from '@/features/orders/components/OrderPagination'
import OrderDetailsDrawer from '@/features/orders/components/OrderDetailsDrawer'

const DEFAULT_META: OrderPaginationMeta = {
  page: 1,
  page_size: 20,
  total_records: 0,
  total_pages: 0,
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<BackendOrder[]>([])
  const [meta, setMeta] = useState<OrderPaginationMeta>(DEFAULT_META)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [drawerOrderId, setDrawerOrderId] = useState<string | null>(null)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState<OrderStats | null>(null)
  const [isStatsLoading, setIsStatsLoading] = useState(true)

  const fetchOrders = useCallback(async () => {
    setIsFetching(true)
    try {
      const result = await orderService.listOrders({
        page,
        pageSize,
        status,
        search,
      })
      setOrders(result.items)
      setMeta(result.pagination)
      setError(null)
      if (result.pagination.total_pages > 0 && page > result.pagination.total_pages) {
        setPage(result.pagination.total_pages)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load orders')
    } finally {
      setIsFetching(false)
      setIsInitialLoading(false)
    }
  }, [page, pageSize, status, search])

  useEffect(() => {
    void fetchOrders()
  }, [fetchOrders])

  const fetchStats = useCallback(async () => {
    try {
      setStats(await orderService.getOrderStats())
    } catch {
      // Graceful degradation: cards show "—" instead of placeholder values.
      setStats(null)
    } finally {
      setIsStatsLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchStats()
  }, [fetchStats])

  const hasActiveFilters = search.trim() !== '' || status !== 'all'

  const handleResetFilters = () => {
    setSearch('')
    setStatus('all')
    setPage(1)
  }

  const handleStatusUpdated = (updated: BackendOrder) => {
    setOrders((prev) => {
      if (status !== 'all' && updated.status !== status) {
        return prev.filter((o) => o.id !== updated.id)
      }
      return prev.map((o) => (o.id === updated.id ? updated : o))
    })
    void fetchOrders()
    void fetchStats()
  }

  return (
    <div className="flex flex-col w-full">
      <OrdersPageHeader />
      <OrderStatsCards stats={stats} isLoading={isStatsLoading} />
      <OrderFilters
        search={search}
        status={status}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        onStatusChange={(value) => {
          setStatus(value)
          setPage(1)
        }}
        onReset={handleResetFilters}
      />

      {error && orders.length > 0 && (
        <div className="rounded-md bg-error/10 px-4 py-3 text-sm text-error border border-error/20 mb-4 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            onClick={() => void fetchOrders()}
            className="inline-flex items-center gap-1.5 font-medium shrink-0 hover:underline"
            type="button"
          >
            <RefreshCw className="text-[14px]" /> Retry
          </button>
        </div>
      )}

      <section className="bg-surface-container-lowest rounded-lg shadow-sm overflow-hidden flex flex-col">
        {isInitialLoading ? (
          <OrdersTableSkeleton />
        ) : error && orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[320px] gap-4 px-4">
            <p className="font-body-md text-body-md text-error text-center">{error}</p>
            <button
              onClick={() => void fetchOrders()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-medium shadow-sm hover:bg-primary/90 transition-colors"
              type="button"
            >
              <RefreshCw className="text-[16px]" /> Retry
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[320px] gap-2 px-4 text-center">
            <p className="font-headline-sm text-headline-sm text-on-surface">No orders found</p>
            <p className="font-body-sm text-body-sm text-secondary max-w-md">
              {hasActiveFilters
                ? 'No orders match your search or filters.'
                : 'Orders will appear here once customers complete checkout.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="mt-2 px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm font-medium shadow-sm hover:bg-surface-container transition-colors"
                type="button"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div
            aria-busy={isFetching}
            className={isFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}
          >
            <OrdersTable orders={orders} onViewDetails={setDrawerOrderId} />
          </div>
        )}
        {!isInitialLoading && (
          <OrderPagination
            totalCount={meta.total_records}
            page={meta.page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setPage(1)
            }}
          />
        )}
      </section>

      <OrderDetailsDrawer
        orderId={drawerOrderId}
        onClose={() => setDrawerOrderId(null)}
        onStatusUpdated={handleStatusUpdated}
      />
    </div>
  )
}
