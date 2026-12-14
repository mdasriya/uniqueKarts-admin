import { apiClient } from '@/lib/apiClient'
import type { BackendDashboard } from '@/features/dashboard/types/dashboard.types'

export const dashboardService = {
  /** Consolidated dashboard analytics (summary, revenue series, lists). */
  async getDashboard(days: number): Promise<BackendDashboard> {
    const response = await apiClient.getEnvelope<BackendDashboard>(
      `/admin/dashboard?days=${days}`,
    )
    if (!response.data) {
      throw new Error('Dashboard data unavailable')
    }
    return response.data
  },
}
