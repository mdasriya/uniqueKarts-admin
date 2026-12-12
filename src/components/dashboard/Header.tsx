import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Bell, ChevronDown, ChevronRight, LayoutDashboard, LogOut, Menu, User } from 'lucide-react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { cn } from '@/lib/utils'

interface HeaderProps {
  onToggleSidebar: () => void
}

function getInitials(name?: string | null): string {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return ''
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

function formatRole(role?: string | null): string {
  if (!role) return ''
  const words = role.split('_').filter(Boolean)
  return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const displayName = user?.name?.trim() || user?.email || ''
  const displayEmail = user?.email || ''
  const displayRole = formatRole(user?.role)
  const initials = getInitials(user?.name || user?.email)

  useEffect(() => {
    if (!isDropdownOpen) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsDropdownOpen(false)
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isDropdownOpen])

  useEffect(() => {
    if (!isDropdownOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isDropdownOpen])

  const handleLogout = async () => {
    setIsLoggingOut(true)
    try {
      await logout()
    } finally {
      setIsLoggingOut(false)
      setIsDropdownOpen(false)
    }
  }

  return (
    <header
      className="fixed top-0 right-0 z-40 h-16 bg-surface/90 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.04)] flex items-center justify-between px-6 lg:left-[260px] left-0"
    >
      <div className="flex items-center gap-1 lg:pl-4 pl-2">
        <button
          onClick={onToggleSidebar}
          className="p-1.5 text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors lg:hidden"
          aria-label="Toggle navigation"
        >
          <Menu className="text-[20px]" />
        </button>
        <div className="hidden lg:flex items-center gap-1">
          <span className="font-body-sm text-body-sm text-secondary">Console</span>
          <ChevronRight className="text-secondary text-[16px]" />
          <span className="font-body-md text-body-md font-medium text-on-surface">
            Dashboard Overview
          </span>
        </div>
        <div className="flex items-center gap-1 lg:hidden">
          <LayoutDashboard className="text-secondary text-[16px]" />
          <span className="font-body-md text-body-md font-medium text-on-surface">
            Dashboard Overview
          </span>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-container-high">
          <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
          <span className="font-label-sm text-label-sm text-on-surface">
            Store Live • Synced
          </span>
        </div>
        <button
          className="relative p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
          type="button"
          aria-label="Notifications"
        >
          <Bell className="text-[20px]" />
          <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-error"></span>
        </button>
        {isLoading ? (
          <div className="w-8 h-8 rounded-full bg-surface-container-high animate-pulse" aria-hidden="true" />
        ) : isAuthenticated && user ? (
          <div className="relative" ref={dropdownRef}>
            <button
              className="flex items-center gap-2 pl-2 group rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              type="button"
              onClick={() => setIsDropdownOpen((open) => !open)}
              aria-haspopup="menu"
              aria-expanded={isDropdownOpen}
              aria-controls="user-menu"
            >
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center group-hover:scale-105 transition-transform">
                {initials ? (
                  <span className="text-on-primary text-[13px] font-semibold tracking-tight">
                    {initials}
                  </span>
                ) : (
                  <User className="text-on-primary text-[18px]" />
                )}
              </div>
              <div className="hidden sm:flex flex-col text-left">
                <span className="font-body-sm text-body-sm font-medium text-on-surface leading-tight">
                  {displayName}
                </span>
                <span className="font-label-sm text-label-sm text-secondary leading-tight">
                  {displayRole}
                </span>
              </div>
              <ChevronDown
                className={cn('text-secondary text-[16px] transition-transform', isDropdownOpen && 'rotate-180')}
              />
            </button>
            {isDropdownOpen && (
              <div
                id="user-menu"
                role="menu"
                className="absolute right-0 top-full mt-2 w-64 rounded-xl bg-surface border border-input shadow-lg z-50"
              >
                <div className="px-4 py-3 border-b border-input">
                  <p className="font-body-md text-body-md font-medium text-on-surface">{displayName}</p>
                  {displayEmail ? (
                    <p className="font-body-sm text-body-sm text-secondary mt-0.5 truncate">{displayEmail}</p>
                  ) : null}
                  {displayRole ? (
                    <p className="font-label-sm text-label-sm text-on-surface-variant mt-1">{displayRole}</p>
                  ) : null}
                </div>
                <button
                  className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-error hover:bg-error/10 transition-colors rounded-b-xl"
                  type="button"
                  role="menuitem"
                  disabled={isLoggingOut}
                  onClick={handleLogout}
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        ) : (
          <Link
            to="/login"
            className="flex items-center gap-2 pl-2 group rounded-lg text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
            aria-label="Login"
          >
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center group-hover:scale-105 transition-transform">
              <User className="text-on-primary text-[18px]" />
            </div>
            <span className="hidden sm:inline font-body-sm text-body-sm font-medium leading-tight">
              Login
            </span>
          </Link>
        )}
      </div>
    </header>
  )
}
