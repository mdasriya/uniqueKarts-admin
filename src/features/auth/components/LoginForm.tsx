import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import { useAuth } from '@/features/auth/hooks/useAuth'

interface LoginFormProps {
  onLoginSuccess?: () => void
}

export default function LoginForm({ onLoginSuccess }: LoginFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setIsLoading(true)

    try {
      await login(email, password)
      onLoginSuccess?.()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Invalid email or password. Please try again.',
      )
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
            Atelier Admin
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
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[16px]" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@atelier.com"
                className="pl-10"
              />
            </div>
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
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="pr-10"
            />
          </div>

          {error && (
            <div className="rounded-md bg-error/10 px-3 py-2 text-sm text-error border border-error/20">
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
