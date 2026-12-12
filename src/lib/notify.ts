import toast from 'react-hot-toast'

/**
 * Centralized notification helpers for the admin panel (react-hot-toast).
 *
 * Error policy (see AGENTS.md / task decisions):
 * - Toasts are for user-initiated mutation outcomes, never for background GETs.
 * - Form validation (422 field errors) and login errors stay inline in the UI;
 *   callers use `notify.run` there so no duplicate error toast is shown.
 * - Callers that have no inline error UI use `notify.error` / `notify.promise`.
 * - Stable IDs prevent duplicate toasts for the same operation.
 */

type ApiErrorLike = {
  body?: { message?: unknown } | null
}

/** Extract a safe, user-facing message from an apiClient/network error. */
export function getErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'string' && error.trim()) return error

  if (error instanceof Error) {
    const bodyMessage = (error as Error & ApiErrorLike).body?.message
    if (typeof bodyMessage === 'string' && bodyMessage.trim()) return bodyMessage

    const message = error.message
    if (
      message.includes('Failed to fetch') ||
      message.includes('NetworkError') ||
      message.includes('Load failed')
    ) {
      return 'Network error. Please check your connection and try again.'
    }
    if (message === 'Unauthorized') {
      return 'Your session has expired. Please sign in again.'
    }
    if (message.trim() && !message.startsWith('Request failed')) return message
  }

  return fallback
}

export const notify = {
  success(message: string, id?: string) {
    return toast.success(message, id ? { id } : undefined)
  },

  error(error: unknown, fallback: string, id?: string) {
    return toast.error(getErrorMessage(error, fallback), id ? { id } : undefined)
  },

  loading(message: string, id?: string) {
    return toast.loading(message, id ? { id } : undefined)
  },

  dismiss(id?: string) {
    toast.dismiss(id)
  },

  /**
   * Run a mutation promise with a loading toast that morphs into success.
   * On failure the loading toast is dismissed and the error is rethrown so
   * the caller keeps its existing inline error handling (no error toast).
   */
  async run<T>(
    promise: Promise<T>,
    messages: { loading: string; success: string },
    id?: string,
  ): Promise<T> {
    const toastId = toast.loading(messages.loading, id ? { id } : undefined)
    try {
      const result = await promise
      toast.success(messages.success, { id: toastId })
      return result
    } catch (error) {
      toast.dismiss(toastId)
      throw error
    }
  },

  /** Standard toast.promise for operations without an inline error UI. */
  promise<T>(
    promise: Promise<T>,
    messages: {
      loading: string
      success: string
      error: string
    },
    id?: string,
  ) {
    return toast.promise(promise, messages, id ? { id } : undefined)
  },
}
