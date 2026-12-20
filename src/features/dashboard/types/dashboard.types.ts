import { formatInDisplayTimeZone } from '@/lib/dateTime'

/** Backend mirror types for GET /admin/dashboard (see backend dashboard schemas). Money is string Decimals.
 */

export interface DashboardSummary {
  total_revenue: string
  revenue_change_pct: number | null
  total_orders: number
  orders_change_pct: number | null
  pending_orders: number
  delivered_orders: number
  total_customers: number
  customers_change_pct: number | null
  total_products: number
  products_change_pct: number | null
  total_categories: number
  low_stock_products: number
}

export interface RevenuePoint {
  date: string
  revenue: string
  orders: number
}

export interface BackendRecentOrder {
  id: string
  order_number: string
  customer_name: string
  shipping_city: string | null
  shipping_state: string | null
  created_at: string
  item_count: number
  total_amount: string
  payment_method: string
  payment_status: string
  status: string
}

export interface TopProductItem {
  product_id: string
  product_name: string
  image_url: string | null
  quantity_sold: number
  sales_amount: string
}

export interface RecentCustomerItem {
  id: string
  name: string
  email: string
  created_at: string
  order_count: number
}

export interface BackendDashboard {
  days: number
  server_time?: string
  summary: DashboardSummary
  revenue_series: RevenuePoint[]
  recent_orders: BackendRecentOrder[]
  top_products: TopProductItem[]
  recent_customers: RecentCustomerItem[]
}

/** Row shape rendered by the Recent Orders table. */
export interface DashboardOrderRow {
  id: string
  customerName: string
  customerLocation: string
  customerInitials: string
  timeAgo: string
  items: string
  statusKey: string
  statusLabel: string
  total: string
}

export function formatCount(value: number): string {
  return value.toLocaleString('en-IN')
}

/** Growth chip text; null means no comparable previous period. */
export function formatChangePct(pct: number | null): string {
  if (pct === null) return '—'
  return pct >= 0 ? `+${pct}%` : `${pct}%`
}

/** Human relative time from a real ISO timestamp ("14 mins ago").
 * `nowIso` should be the backend's server_time when available so a wrong
 * laptop wall clock cannot skew the result. */
export function timeAgo(iso: string, nowIso?: string | null): string {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const nowMs = nowIso ? new Date(nowIso).getTime() : Date.now()
  const diffMs = (Number.isNaN(nowMs) ? Date.now() : nowMs) - then
  if (diffMs < 60_000) return 'just now'
  const mins = Math.floor(diffMs / 60_000)
  if (mins < 60) return `${mins} min${mins === 1 ? '' : 's'} ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`
  return formatInDisplayTimeZone(iso, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const STATUS_LABELS: Record<string, string> = {
  placed: 'Placed',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  awaiting_payment: 'Awaiting Payment',
}

/** Badge variant key + label from the real order/payment statuses. */
export function orderStatusMeta(order: Pick<BackendRecentOrder, 'status' | 'payment_status'>): {
  key: string
  label: string
} {
  const status = order.status
  if (status === 'cancelled') return { key: 'payment-pending', label: 'Cancelled' }
  if (status === 'awaiting_payment') return { key: 'payment-pending', label: 'Awaiting Payment' }
  if (status === 'delivered') return { key: 'delivered', label: 'Delivered' }
  if (status === 'shipped') return { key: 'shipped', label: 'Shipped' }
  if (status === 'processing') {
    return {
      key: 'paid-processing',
      label: order.payment_status === 'paid' ? 'Paid & Processing' : 'Processing',
    }
  }
  // placed
  return {
    key: 'paid-processing',
    label:
      STATUS_LABELS[status] ??
      (order.payment_status === 'paid' ? 'Paid & Placed' : 'Placed'),
  }
}
