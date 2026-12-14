import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react'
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

/**
 * Cookie-only admin session:
 * - The refresh token lives ONLY in the backend's HttpOnly cookie. It is
 *   never read from response bodies and never persisted in JS storage.
 * - The access token lives in MEMORY only (ref + state) — a page reload
 *   silently refreshes via the cookie and revalidates with GET /auth/me.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    refreshToken: null,
    isAuthenticated: false,
    isLoading: true,
  })
  const tokenRef = useRef<string | null>(null)

  const navigate = useNavigate()

  const clearSession = useCallback(() => {
    tokenRef.current = null
    // One-time cleanup of pre-migration localStorage tokens.
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')
    setState({ user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false })
  }, [])

  // Register apiClient handlers BEFORE initializeAuth runs (effect order),
  // so silent refresh during init has its callbacks wired.
  useEffect(() => {
    apiClient.setAuthHandlers({
      getAccessToken: () => tokenRef.current,
      getRefreshToken: () => null,
      onTokensRefreshed: (accessToken) => {
        tokenRef.current = accessToken
        setState((prev) => ({ ...prev, token: accessToken, refreshToken: null }))
      },
      onAuthFailed: () => {
        clearSession()
        navigate('/login')
      },
    })
  }, [clearSession, navigate])

  const initializeAuth = useCallback(async () => {
    // Drop any legacy localStorage tokens from the pre-cookie flow.
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem('user')

    const accessToken = await apiClient.silentRefresh()
    if (!accessToken) {
      setState({ user: null, token: null, refreshToken: null, isAuthenticated: false, isLoading: false })
      return
    }
    try {
      // Revalidate against the server — never trust locally stored roles.
      const user = await authService.getMe()
      if (!isStaffRole(user.role)) {
        await authService.logout()
        clearSession()
        return
      }
      tokenRef.current = accessToken
      setState({
        user,
        token: accessToken,
        refreshToken: null,
        isAuthenticated: true,
        isLoading: false,
      })
    } catch {
      clearSession()
    }
  }, [clearSession])

  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])

  const login = useCallback(async (email: string, password: string) => {
    setState((prev) => ({ ...prev, isLoading: true }))
    try {
      const response = await authService.login({ email, password })
      // Admin panel gate: only staff roles may establish a session here.
      // (Backend admin endpoints enforce this too via StaffUser; this stops
      // non-admin sessions from being established in the admin panel. The
      // cookie just set by login is revoked via logout below.)
      if (!isStaffRole(response.user.role)) {
        await authService.logout()
        const forbidden = new Error(FORBIDDEN_MESSAGE) as Error & { status?: number }
        forbidden.status = 403
        throw forbidden
      }
      tokenRef.current = response.access_token
      setState({
        user: response.user,
        token: response.access_token,
        refreshToken: null,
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
      await authService.logout()
    } catch {
      // Ignore errors — clear local state regardless
    }
    clearSession()
    navigate('/login')
  }, [clearSession, navigate])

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
