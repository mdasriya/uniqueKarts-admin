import { apiClient } from '@/lib/apiClient'
import type {
  BackendUser,
  UserPaginationMeta,
  UserRole,
  UserStats,
} from '@/features/users/types/user.types'

export interface ListUsersParams {
  page?: number
  pageSize?: number
  search?: string
  status?: string
  role?: string
}

export interface UserListResult {
  items: BackendUser[]
  pagination: UserPaginationMeta
}

const DEFAULT_PAGINATION: UserPaginationMeta = {
  page: 1,
  page_size: 20,
  total_records: 0,
  total_pages: 0,
}

export const userService = {
  /** Unified admin directory: staff + customers, server-paginated/filtered. */
  async listUsers(params: ListUsersParams = {}): Promise<UserListResult> {
    const query = new URLSearchParams()
    query.set('page', String(params.page ?? 1))
    query.set('page_size', String(params.pageSize ?? 20))
    if (params.search?.trim()) query.set('search', params.search.trim())
    if (params.status === 'active' || params.status === 'inactive') {
      query.set('is_active', String(params.status === 'active'))
    }
    if (params.role && params.role !== 'all') query.set('role', params.role)

    const response = await apiClient.getEnvelope<BackendUser[]>(
      `/admin/users/?${query.toString()}`,
    )
    return {
      items: response.data ?? [],
      pagination: (response.meta ?? DEFAULT_PAGINATION) as UserPaginationMeta,
    }
  },

  /** Catalog-wide counts computed by the backend (single aggregate query). */
  async getUserStats(): Promise<UserStats> {
    return apiClient.get<UserStats>('/admin/users/stats')
  },

  /** Activate/deactivate via the endpoint matching the target's role group. */
  async setUserStatus(user: BackendUser, isActive: boolean): Promise<BackendUser> {
    const path =
      user.role === 'USER'
        ? `/admin/customers/${user.id}/status`
        : `/admin/admins/${user.id}/status`
    return apiClient.patch<BackendUser>(path, { is_active: isActive })
  },

  /** Promote/demote any account (Super Admin only, enforced by the backend). */
  async changeUserRole(id: string, role: UserRole): Promise<BackendUser> {
    return apiClient.patch<BackendUser>(`/admin/users/${id}/role`, { role })
  },
}
