export interface UserResponse {
  id: string
  name: string
  email: string
  role: 'SUPER_ADMIN' | 'ADMIN' | 'USER'
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AuthResponse {
  access_token: string
  /** @deprecated Refresh tokens are cookie-only now; never returned in bodies. */
  refresh_token?: string
  token_type: string
  expires_in: number
  user: UserResponse
}

export interface LoginRequest {
  email: string
  password: string
}

export interface AuthState {
  user: UserResponse | null
  token: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  isLoading: boolean
}
