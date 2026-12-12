import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import LoginForm from '@/features/auth/components/LoginForm'

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface px-4 sm:px-6 lg:px-8 py-20 sm:py-24">
      <div className="max-w-md w-full">
        <div className="flex items-center gap-2 mb-8">
          <Link
            to="/"
            className="flex items-center gap-1 text-secondary hover:text-on-surface transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="font-label-sm text-label-sm uppercase tracking-wider">
              Back to console
            </span>
          </Link>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}
