import { apiClient } from '@/lib/apiClient'
import type { AuthResponse, LoginRequest, UserResponse } from '@/features/auth/types/auth.types'

export const authService = {
  async login(data: LoginRequest): Promise<AuthResponse> {
    return apiClient.post<AuthResponse>('/auth/login', data)
  },

  async logout(refreshToken?: string): Promise<void> {
    try {
      await apiClient.post('/auth/logout', refreshToken ? { refresh_token: refreshToken } : undefined)
    } catch {
      // Ignore errors on logout — clear local state regardless
    }
  },

  async getMe(): Promise<UserResponse> {
    return apiClient.get<UserResponse>('/auth/me')
  },
}
