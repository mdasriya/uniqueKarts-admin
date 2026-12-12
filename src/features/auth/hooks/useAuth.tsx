import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useNavigate } from 'react-router'
import { authService } from '@/features/auth/services/authService'
import { apiClient } from '@/lib/apiClient'
import type { AuthState, UserResponse } from '@/features/auth/types/auth.types'

export interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
}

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
