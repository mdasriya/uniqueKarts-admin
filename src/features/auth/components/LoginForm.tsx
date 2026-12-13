import { useState } from 'react'
import { Link } from 'react-router'
import { Eye, EyeOff, Mail, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { FORBIDDEN_MESSAGE, useAuth } from '@/features/auth/hooks/useAuth'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type ApiErrorShape = {
  status?: number
  message?: string
  body?: { message?: string; errors?: Record<string, string[]> }
}

/**
 * Maps any login failure to a safe, user-facing message. Credential errors
 * stay generic (never reveals whether an account exists); raw backend
 * messages like "Unauthorized" are never shown.
 */
function getServerErrorMessage(err: unknown): string {
  const e = err as ApiErrorShape
  if (e?.status === 401) {
    return 'Invalid email or password. Please try again.'
  }
  if (e?.status === 403) {
    if (e.body?.message === 'Account is deactivated') {
      return 'This account has been deactivated. Please contact the administrator.'
    }
    return FORBIDDEN_MESSAGE
  }
  if (e?.status === 503 && e.body?.message?.includes('not configured')) {
    return 'Admin access is not configured. Please contact the administrator.'
  }
  if (
    err instanceof TypeError ||
    /failed to fetch|networkerror|load failed/i.test(e?.message ?? '')
  ) {
    return 'Unable to connect. Please check your internet connection.'
  }
  return 'Something went wrong. Please try again later.'
}

interface LoginFormProps {
  onLoginSuccess?: () => void
}

export default function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [emailError, setEmailError] = useState<string | null>(null)
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (isLoading) return
    setError(null)
    setEmailError(null)
    setPasswordError(null)

    const trimmedEmail = email.trim()
    let valid = true
    if (!trimmedEmail) {
      setEmailError('Please enter your email address.')
      valid = false
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      setEmailError('Please enter a valid email address.')
      valid = false
    }
    if (!password) {
      setPasswordError('Please enter your password.')
      valid = false
    }
    if (!valid) return

    setIsLoading(true)
    try {
      await login(trimmedEmail, password)
      onLoginSuccess?.()
    } catch (err) {
      const apiError = err as ApiErrorShape
      const fieldErrors = apiError?.status === 422 ? apiError.body?.errors : undefined
      if (fieldErrors) {
        if (fieldErrors.email) setEmailError('Please enter a valid email address.')
        if (fieldErrors.password) {
          setPasswordError(fieldErrors.password[0] ?? 'Please enter your password.')
        }
        if (!fieldErrors.email && !fieldErrors.password) {
          setError('Please check your details and try again.')
        }
      } else {
        setError(getServerErrorMessage(err))
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <div className="w-8 h-8 rounded bg-primary flex items-center justify-center">
            <Mail className="text-on-primary text-[14px]" />
          </div>
          <span className="font-headline-md text-headline-md text-on-surface tracking-tight">
            UniqueKarts Admin
          </span>
        </div>
        <CardTitle className="text-2xl font-semibold text-on-surface">
          Sign in to your account
        </CardTitle>
        <CardDescription className="text-sm text-on-surface-variant">
          Enter your credentials to access the admin console
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[16px]" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                aria-invalid={emailError !== null}
                aria-describedby={emailError ? 'email-error' : undefined}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setEmailError(null)
                  setError(null)
                }}
                placeholder="name@uniquekarts.com"
                className="pl-10"
              />
            </div>
            {emailError && (
              <p id="email-error" role="alert" className="text-xs text-error">
                {emailError}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Password</Label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-xs text-secondary hover:text-on-surface transition-colors p-1"
                aria-label="Toggle password visibility"
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            <div>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                aria-invalid={passwordError !== null}
                aria-describedby={passwordError ? 'password-error' : undefined}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setPasswordError(null)
                  setError(null)
                }}
                placeholder="••••••••"
                className="pr-10"
              />
              {passwordError && (
                <p id="password-error" role="alert" className="text-xs text-error mt-2">
                  {passwordError}
                </p>
              )}
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-md bg-error/10 px-3 py-2 text-sm text-error border border-error/20"
            >
              {error}
            </div>
          )}

          <Button
            type="submit"
            className="w-full h-11 bg-primary text-on-primary hover:bg-primary/90 shadow-sm"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4 text-on-primary"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 2 5.373 2 12h4zm2 5.303V4.698h4.603v9.304z"
                    ></path>
                  </svg>
                  Signing in…
                </span>
              </>
            ) : (
              <>
                Sign in <ArrowRight className="ml-1 w-4 h-4" />
              </>
            )}
          </Button>

          <p className="text-xs text-center text-secondary">
            Don't have an account?{' '}
            <Link to="/signup" className="text-primary hover:underline font-medium">
              Contact administrator
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
