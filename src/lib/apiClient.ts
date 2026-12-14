import type { ApiResponse } from '@/features/products/types/product.types'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

export type RefreshHandlers = {
  getAccessToken?: () => string | null
  getRefreshToken: () => string | null
  onTokensRefreshed: (accessToken: string, refreshToken: string) => void
  onAuthFailed: () => void
}

class ApiClient {
  private baseURL: string
  private handlers: RefreshHandlers | null = null
  private refreshPromise: Promise<string | null> | null = null

  constructor(baseURL: string) {
    this.baseURL = baseURL
  }

  setAuthHandlers(handlers: RefreshHandlers) {
    this.handlers = handlers
  }

  private getAuthHeaders(): HeadersInit {
    // Access token is memory-only (held by the auth provider); the refresh
    // token never touches JS storage — it travels as an HttpOnly cookie.
    const token = this.handlers?.getAccessToken?.() ?? null
    return token ? { Authorization: `Bearer ${token}` } : {}
  }

  /** Silent session restore on app start: rotate via the refresh cookie
   * (or a transition body token) and resolve to the new access token. */
  async silentRefresh(): Promise<string | null> {
    return this.refreshAccessToken()
  }

  private buildHeaders(options: RequestInit, accessToken?: string): Record<string, string> {
    const isFormData = options.body instanceof FormData
    const headers: Record<string, string> = {
      ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
      ...(accessToken
        ? { Authorization: `Bearer ${accessToken}` }
        : ((this.getAuthHeaders() as unknown) as Record<string, string>)),
      ...((options.headers as Record<string, string>) ?? {}),
    }
    return headers
  }

  /**
   * Rotate the access token using the stored refresh token. Resolves to the
   * new access token on success, or null when the refresh session is invalid,
   * expired, or revoked. Only one refresh flight is in flight at a time.
   */
  private async refreshAccessToken(): Promise<string | null> {
    if (this.refreshPromise) return this.refreshPromise

    this.refreshPromise = (async () => {
      try {
        const refreshToken = this.handlers?.getRefreshToken?.()

        // Cookie-first: credentials:'include' sends the HttpOnly refresh
        // cookie when present; the JSON body token remains as a fallback
        // for sessions minted before cookie transport was enabled.
        const response = await fetch(`${this.baseURL}/auth/refresh`, {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refresh_token: refreshToken }),
        })

        if (!response.ok) return null

        const body = (await response.json()) as any
        if (!body?.success || !body?.data?.access_token) return null

        const { access_token, refresh_token } = body.data
        this.handlers?.onTokensRefreshed?.(access_token, refresh_token || '')
        return access_token
      } catch {
        return null
      } finally {
        this.refreshPromise = null
      }
    })()

    return this.refreshPromise
  }

  private async requestEnvelope(endpoint: string, options: RequestInit = {}): Promise<{
    response: Response
    body: any
  }> {
    const url = `${this.baseURL}${endpoint}`

    let response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers: this.buildHeaders(options) as HeadersInit,
    })
    let body = (await response.json().catch(() => ({}))) as any

    // Auth entry points must surface the backend's own error (e.g. the
    // generic "Invalid email or password" on login) instead of triggering
    // the refresh flow / a bare "Unauthorized" throw that masks it.
    const isAuthEntryPoint = /^\/auth\/(login|refresh|google)/.test(endpoint)

    if (response.status === 401 && !isAuthEntryPoint) {
      const newAccessToken = await this.refreshAccessToken()
      if (newAccessToken) {
        response = await fetch(url, {
          ...options,
          credentials: 'include',
          headers: this.buildHeaders(options, newAccessToken) as HeadersInit,
        })
        body = (await response.json().catch(() => ({}))) as any
      } else {
        this.handlers?.onAuthFailed?.()
        throw new Error('Unauthorized')
      }
    }

    return { response, body }
  }

  private async handleResponse<T>(response: Response, body: any): Promise<T> {
    if (!response.ok || !body.success) {
      const err = new Error(body.message || `Request failed: ${response.status}`)
      ;(err as any).status = response.status
      ;(err as any).body = body
      throw err
    }

    return body.data as T
  }

  async getEnvelope<T>(endpoint: string, options?: RequestInit): Promise<ApiResponse<T>> {
    const { response, body } = await this.requestEnvelope(endpoint, options ?? {})

    if (!response.ok || !body.success) {
      const err = new Error(body.message || `Request failed: ${response.status}`)
      ;(err as any).status = response.status
      ;(err as any).body = body
      throw err
    }

    return body as ApiResponse<T>
  }

  async get<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' })
  }

  async post<T>(endpoint: string, body?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  async upload<T>(endpoint: string, formData: FormData): Promise<T> {
    return this.request<T>(endpoint, { method: 'POST', body: formData })
  }

  async patch<T>(endpoint: string, body?: unknown, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    })
  }

  async delete<T>(endpoint: string, options?: RequestInit): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' })
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const { response, body } = await this.requestEnvelope(endpoint, options)
    return this.handleResponse<T>(response, body)
  }
}

export const apiClient = new ApiClient(API_BASE_URL)
