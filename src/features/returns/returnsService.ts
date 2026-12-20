import { apiClient } from '@/lib/apiClient'

export interface AdminReturn {
  id: string
  order_id: string
  user_id: string
  status: 'requested' | 'approved' | 'rejected' | 'refunded'
  reason: string
  description: string | null
  refund_amount: string
  refund_reference: string | null
  admin_note: string | null
  order_number: string | null
  created_at: string
  updated_at: string
}

export const returnsService = {
  async listReturns(status?: string): Promise<AdminReturn[]> {
    const query = new URLSearchParams({ page: '1', page_size: '100' })
    if (status && status !== 'all') query.set('status', status)
    const envelope = await apiClient.getEnvelope<AdminReturn[]>(
      `/admin/returns/?${query.toString()}`,
    )
    return envelope.data ?? []
  },

  async updateReturn(
    id: string,
    data: {
      status: 'approved' | 'rejected' | 'refunded'
      admin_note?: string | null
      refund_reference?: string | null
    },
  ): Promise<AdminReturn> {
    return apiClient.patch<AdminReturn>(`/admin/returns/${id}`, data)
  },
}
