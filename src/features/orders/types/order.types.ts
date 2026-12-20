import { formatInDisplayTimeZone } from '@/lib/dateTime'

/**
 * Types mirroring the backend order Pydantic schemas
 * (fastapi-image-upload/app/modules/order/schema.py).
 * Money fields are Decimal in Python and serialize as strings ("140.00").
 */

export type OrderStatus =
  | 'awaiting_payment'
  | 'placed'
  | 'processing'
  | 'shipped'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'

export interface BackendOrderStatusHistory {
  id: string
  order_id: string
  previous_status: string | null
  new_status: string
  changed_by_type: string
  changed_by_id: string | null
  reason: string | null
  created_at: string
}

export type PaymentStatus = 'pending' | 'paid' | 'failed'

export interface BackendOrderItem {
  id: string
  order_id: string
  product_id: string
  variant_id: string | null
  product_name: string
  price: string
  quantity: number
  total_price: string
  image_url: string | null
  created_at: string
}

export interface BackendOrder {
  id: string
  user_id: string
  order_number: string
  status: string
  payment_method: string
  payment_status: string
  subtotal: string
  shipping_fee: string
  total_amount: string
  shipping_name: string
  shipping_phone: string
  shipping_address: string
  shipping_city: string
  shipping_state: string
  shipping_pincode: string
  shipping_landmark: string | null
  items: BackendOrderItem[]
  created_at: string
  updated_at: string
  customer_name: string | null
  customer_email: string | null
  expected_delivery_date?: string | null
  status_history?: BackendOrderStatusHistory[]
}

/**
 * GET /admin/orders/stats — catalog-wide aggregates.
 * total_revenue sums total_amount over DELIVERED orders only.
 */
export interface OrderStats {
  total_orders: number
  total_revenue: string
  delivered_orders: number
  pending_orders: number
}

export interface OrderPaginationMeta {
  page: number
  page_size: number
  total_records: number
  total_pages: number
}

/** ₹ with Indian digit grouping; numeric value preserved as stored. */
export function formatINR(value: string | number): string {
  const amount = typeof value === 'string' ? Number(value) : value
  if (!Number.isFinite(amount)) return '₹0.00'
  return `₹${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

/** e.g. "12 Dec 2026, 5:35 pm" — graceful for invalid input.
 * Backend instants are UTC; always render in the display timezone
 * (Asia/Kolkata by default), never the laptop's timezone. */
export function formatOrderDate(iso: string): string {
  const formatted = formatInDisplayTimeZone(iso, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
  return formatted || iso
}

export function getCustomerInitials(name: string | null | undefined): string {
  if (!name?.trim()) return '?'
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function getItemCount(order: BackendOrder): number {
  return order.items.reduce((sum, item) => sum + item.quantity, 0)
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  cash_on_delivery: 'Cash on Delivery',
}

export function formatPaymentMethod(method: string): string {
  return PAYMENT_METHOD_LABELS[method] ?? method.replace(/_/g, ' ')
}
