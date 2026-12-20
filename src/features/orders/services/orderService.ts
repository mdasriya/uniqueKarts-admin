import { apiClient } from '@/lib/apiClient'
import type {
  BackendOrder,
  OrderPaginationMeta,
  OrderStats,
  OrderStatus,
} from '@/features/orders/types/order.types'

export interface ListOrdersParams {
  page?: number
  pageSize?: number
  status?: string
  search?: string
}

export interface OrderListResult {
  items: BackendOrder[]
  pagination: OrderPaginationMeta
}

const DEFAULT_PAGINATION: OrderPaginationMeta = {
  page: 1,
  page_size: 20,
  total_records: 0,
  total_pages: 0,
}

export const orderService = {
  /** Admin order list: order-number search + status filter, server-paginated. */
  async listOrders(params: ListOrdersParams = {}): Promise<OrderListResult> {
    const query = new URLSearchParams()
    query.set('page', String(params.page ?? 1))
    query.set('page_size', String(params.pageSize ?? 20))
    if (params.status && params.status !== 'all') query.set('status', params.status)
    if (params.search?.trim()) query.set('search', params.search.trim())

    const response = await apiClient.getEnvelope<BackendOrder[]>(
      `/admin/orders/?${query.toString()}`,
    )
    return {
      items: response.data ?? [],
      pagination: (response.meta ?? DEFAULT_PAGINATION) as OrderPaginationMeta,
    }
  },

  /** Catalog-wide summary statistics (not derived from the visible page). */
  async getOrderStats(): Promise<OrderStats> {
    return apiClient.get<OrderStats>('/admin/orders/stats')
  },

  async getOrder(id: string): Promise<BackendOrder> {
    return apiClient.get<BackendOrder>(`/admin/orders/${id}`)
  },

  async updateOrderStatus(
    id: string,
    status: OrderStatus,
    expectedDeliveryDate?: string | null,
  ): Promise<BackendOrder> {
    return apiClient.patch<BackendOrder>(
      `/admin/orders/${id}/status?status=${encodeURIComponent(status)}`,
      { status, expected_delivery_date: expectedDeliveryDate ?? null },
    )
  },

  /** Confirm cash collection for a delivered COD order (payment_status → paid). */
  async confirmPaymentCollected(id: string): Promise<BackendOrder> {
    return apiClient.patch<BackendOrder>(`/admin/orders/${id}/payment`, {
      payment_status: 'paid',
    })
  },
}
