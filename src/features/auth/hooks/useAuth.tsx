import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router'
import { authService } from '@/features/auth/services/authService'
import { apiClient } from '@/lib/apiClient'
import type { AuthState, UserResponse } from '@/features/auth/types/auth.types'

export interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

const STAFF_ROLES: string[] = ['SUPER_ADMIN', 'ADMIN']

export function isStaffRole(role: string | undefined | null): boolean {
  return role !== null && role !== undefined && STAFF_ROLES.includes(role)
}

export const FORBIDDEN_MESSAGE =
  "You don't have permission to access the admin panel."

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: true,
  })

  const navigate = useNavigate()

  const initializeAuth = useCallback(async () => {
    const token = localStorage.getItem('access_token')
    const refreshToken = localStorage.getItem('refresh_token')
    const userStr = localStorage.getItem('user')

    if (token && userStr) {
      try {
        const user = JSON.parse(userStr) as UserResponse
        // Legacy sessions for non-staff accounts are not valid here.
        if (!isStaffRole(user.role)) {
          localStorage.removeItem('access_token')
          localStorage.removeItem('refresh_token')
          localStorage.removeItem('user')
          setState({ user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false })
          return
        }
        setState({
          user,
          token,
          refreshToken,
          isAuthenticated: true,
          isLoading: false,
        })
      } catch {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        setState({ user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false })
      }
    } else {
      setState({ user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false })
    }
  }, [])

  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  useEffect(() => {
    apiClient.setAuthHandlers({
      getRefreshToken: () => localStorage.getItem('refresh_token'),
      onTokensRefreshed: (accessToken, refreshToken) => {
        localStorage.setItem('access_token', accessToken)
        if (refreshToken) {
          localStorage.setItem('refresh_token', refreshToken)
        }
        setState((prev) => ({ ...prev, token: accessToken, refreshToken }))
      },
      onAuthFailed: () => {
        localStorage.removeItem('access_token')
        localStorage.removeItem('refresh_token')
        localStorage.removeItem('user')
        setState({ user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false })
        navigate('/login')
      },
    })
  }, [navigate])

  const login = useCallback(async (email: string, password: string) => {
    setState((prev) => ({ ...prev, isLoading: true }))
    try {
      const response = await authService.login({ email, password })
      // Admin panel gate: only staff roles may establish a session here.
      // (Backend admin endpoints enforce this too via StaffUser; this stops
      // non-admin tokens from ever being stored in the admin panel.)
      if (!isStaffRole(response.user.role)) {
        await authService.logout(response.refresh_token)
        const forbidden = new Error(FORBIDDEN_MESSAGE) as Error & { status?: number }
        forbidden.status = 403
        throw forbidden
      }
      localStorage.setItem('access_token', response.access_token)
      localStorage.setItem('refresh_token', response.refresh_token)
      localStorage.setItem('user', JSON.stringify(response.user))
      setState({
        user: response.user,
        token: response.access_token,
        refreshToken: response.refresh_token,
        isAuthenticated: true,
        isLoading: false,
      })
      navigate('/')
    } catch (error) {
      setState((prev) => ({ ...prev, isLoading: false }))
      throw error
    }
  }, [navigate])

  const logout = useCallback(async () => {
    try {
      await authService.logout(state.refreshToken ?? undefined)
    } catch {
      // Ignore errors — clear local state regardless
    }
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    setState({ user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false })
    navigate('/login')
  }, [navigate, state.refreshToken])

  return (
    <AuthContext.Provider value={{ ...state, login, logout } as AuthContextValue}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
