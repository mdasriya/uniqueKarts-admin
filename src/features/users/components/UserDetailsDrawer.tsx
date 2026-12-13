import { useEffect, useState } from 'react'
import { Check, ChevronDown, Phone, X } from 'lucide-react'
import type { User, UserRole } from '@/features/users/types/user.types'
import {
  formatJoinedDate,
  formatUserRole,
  getUserInitials,
} from '@/features/users/types/user.types'
import { userService } from '@/features/users/services/userService'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { notify } from '@/lib/notify'
import { cn } from '@/lib/utils'

interface UserDetailsDrawerProps {
  open: boolean
  user: User | null
  onClose: () => void
  onUserUpdated: (user: User) => void
}

const ROLE_OPTIONS: Array<{ value: UserRole; label: string; description: string }> = [
  { value: 'SUPER_ADMIN', label: 'Super Admin', description: 'Full access, including admin and role management' },
  { value: 'ADMIN', label: 'Admin', description: 'Can manage customers, orders and catalog' },
  { value: 'USER', label: 'Customer', description: 'Registered customer account' },
]

const selectClassName =
  'w-full h-10 px-3 pr-8 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all cursor-pointer'

export default function UserDetailsDrawer({
  open,
  user,
  onClose,
  onUserUpdated,
}: UserDetailsDrawerProps) {
  const { user: actor } = useAuth()
  const isSuperAdmin = actor?.role === 'SUPER_ADMIN'

  const [statusValue, setStatusValue] = useState<'active' | 'inactive'>('active')
  const [roleValue, setRoleValue] = useState<UserRole>('USER')
  const [isSaving, setIsSaving] = useState(false)

  // Reset the form whenever a different user is opened.
  useEffect(() => {
    if (user) {
      setStatusValue(user.is_active ? 'active' : 'inactive')
      setRoleValue(user.role)
    }
  }, [user?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!open || !user) return null

  const statusChanged = (statusValue === 'active') !== user.is_active
  const roleChanged = isSuperAdmin && roleValue !== user.role
  const hasChanges = statusChanged || roleChanged
  const roleDescription =
    ROLE_OPTIONS.find((o) => o.value === user.role)?.description ?? ''

  const handleSave = async () => {
    if (!hasChanges || isSaving) return
    setIsSaving(true)
    try {
      let current = user
      if (roleChanged) {
        current = await userService.changeUserRole(user.id, roleValue)
        onUserUpdated(current)
      }
      if (statusChanged) {
        current = await userService.setUserStatus(current, statusValue === 'active')
        onUserUpdated(current)
      }
      notify.success('User updated successfully', 'user-save')
      onClose()
    } catch (err) {
      notify.error(err, 'Failed to update user', 'user-save')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 z-40 bg-primary/20 backdrop-blur-sm transition-opacity duration-300"
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside className="fixed top-0 right-0 h-full w-full max-w-[620px] bg-surface-container-lowest shadow-2xl z-50 flex flex-col justify-between overflow-hidden">
        {/* Fixed Header */}
        <div className="px-4 py-3 bg-surface-container-low flex flex-col gap-1 shrink-0 border-b border-surface-container">
          <div className="flex items-center justify-between">
            <span className="font-label-sm text-label-sm uppercase tracking-wider px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-semibold">
              User Profile
            </span>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-secondary hover:text-primary hover:bg-surface-container-high transition-colors cursor-pointer"
              aria-label="Close user drawer"
            >
              <X className="text-[20px]" />
            </button>
          </div>
          <div>
            <h2 className="font-headline-md text-headline-md text-primary tracking-tight">
              {user.name}
            </h2>
            <div className="flex flex-wrap items-center gap-1.5 mt-1">
              <span className="font-code-sm text-code-sm text-secondary font-mono">
                {user.email}
              </span>
              <span className="w-1 h-1 rounded-full bg-outline-variant" />
              <span
                className={cn(
                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label-sm text-label-sm',
                  user.is_active ? 'text-emerald-800' : 'text-secondary',
                )}
              >
                <span
                  className={cn(
                    'w-1.5 h-1.5 rounded-full',
                    user.is_active ? 'bg-emerald-600' : 'bg-outline',
                  )}
                />
                {user.is_active ? 'Active' : 'Inactive'}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-surface-container-high font-label-sm text-label-sm font-medium text-on-surface">
                {formatUserRole(user.role)}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
          {/* Section 01: Profile & Contact */}
          <section className="flex flex-col gap-1.5">
            <div className="pb-1 border-b border-surface-container">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Profile &amp; Contact
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1">
              <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full bg-secondary-container text-on-surface flex items-center justify-center font-label-sm text-label-sm font-semibold shrink-0">
                    {getUserInitials(user.name)}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-body-md text-body-md font-medium text-primary truncate">
                      {user.name}
                    </span>
                    <span className="font-code-sm text-code-sm text-secondary truncate">
                      {user.email}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 font-code-sm text-code-sm text-secondary pl-0.5">
                  <Phone className="text-[14px] shrink-0" />
                  <span>{user.phone ?? 'Not provided'}</span>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-surface-container-low flex flex-col justify-between text-body-sm text-secondary gap-1.5">
                <span className="font-code-sm text-code-sm">
                  Member since {formatJoinedDate(user.created_at)}
                </span>
                <span className="font-code-sm text-code-sm">
                  Last updated {formatJoinedDate(user.updated_at)}
                </span>
                {user.google_linked && (
                  <span className="font-code-sm text-code-sm">
                    Google account linked
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* Section 02: Account Settings */}
          <section className="flex flex-col gap-1.5">
            <div className="pb-1 border-b border-surface-container">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Account Settings
              </span>
            </div>
            <div className="flex flex-col gap-3 pt-1">
              <div className="flex flex-col gap-1">
                <label htmlFor="user-status" className="font-label-md text-label-md text-on-surface font-medium">
                  Account Status
                </label>
                <div className="relative">
                  <select
                    id="user-status"
                    value={statusValue}
                    onChange={(e) => setStatusValue(e.target.value as 'active' | 'inactive')}
                    className={selectClassName}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none text-[18px]" />
                </div>
              </div>

              {isSuperAdmin ? (
                <div className="flex flex-col gap-1">
                  <label htmlFor="user-role" className="font-label-md text-label-md text-on-surface font-medium">
                    Role
                  </label>
                  <div className="relative">
                    <select
                      id="user-role"
                      value={roleValue}
                      onChange={(e) => setRoleValue(e.target.value as UserRole)}
                      className={selectClassName}
                    >
                      {ROLE_OPTIONS.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none text-[18px]" />
                  </div>
                  <span className="font-code-sm text-code-sm text-secondary">
                    {ROLE_OPTIONS.find((o) => o.value === roleValue)?.description}
                  </span>
                </div>
              ) : (
                <p className="font-code-sm text-code-sm text-secondary">
                  {roleDescription}
                </p>
              )}
            </div>
          </section>
        </div>

        {/* Fixed Footer */}
        <div className="px-4 py-3 bg-surface-container-low flex items-center justify-between shrink-0 border-t border-surface-container">
          <span className="font-code-sm text-code-sm text-secondary flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 rounded bg-surface-container font-mono text-[10px]">
              Esc
            </kbd>
            <span>to close</span>
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container-lowest text-on-surface hover:bg-surface-container transition-colors font-label-md text-label-md shadow-sm"
              type="button"
            >
              Cancel / Close
            </button>
            <button
              onClick={() => void handleSave()}
              disabled={!hasChanges || isSaving}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors font-label-md text-label-md shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
            >
              <Check className="text-[16px]" />
              <span>{isSaving ? 'Saving…' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
