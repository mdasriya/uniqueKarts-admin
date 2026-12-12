import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type { User } from '@/features/users/types/user.types'

interface UserDetailsDrawerProps {
  open: boolean
  user: User | null
  onClose: () => void
  onSave: (values: Partial<User>) => void
}

const STATUS_BADGE: Record<
  User['status'],
  { label: string; dot: string }
> = {
  active: { label: 'Active', dot: 'bg-emerald-600' },
  inactive: { label: 'Inactive', dot: 'bg-outline' },
  draft: { label: 'Draft', dot: 'bg-outline-variant' },
}

const ROLE_BADGE: Record<
  User['role'],
  { label: string; dot: string }
> = {
  admin: { label: 'Administrator', dot: 'bg-primary' },
  editor: { label: 'Editor', dot: 'bg-tertiary-fixed' },
  viewer: { label: 'Viewer', dot: 'bg-secondary' },
  customer: { label: 'Customer', dot: 'bg-surface-container-low' },
}

const ROLE_DESC: Record<
  User['role'],
  string
> = {
  admin: 'Full access to all storefronts and settings',
  editor: 'Can manage catalog and orders',
  viewer: 'Read-only access to storefront data',
  customer: 'Registered customer account',
}

export default function UserDetailsDrawer({
  open,
  user,
  onClose,
  onSave,
}: UserDetailsDrawerProps) {
  const [status, setStatus] = useState<string>('')
  const [role, setRole] = useState<string>('')
  const [phone, setPhone] = useState<string>('')
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null)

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

  const statusInfo = STATUS_BADGE[user.status as User['status']]
  const roleInfo = ROLE_BADGE[user.role as User['role']]

  const handleSave = () => {
    onSave({
      status: status as User['status'],
      role: role as User['role'],
      phone,
    })
    setToast({ message: 'User updated successfully', type: 'success' })
    setTimeout(() => {
      setToast(null)
      onClose()
    }, 1200)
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
      <aside
        className="fixed top-0 right-0 h-full w-full max-w-[620px] bg-surface-container-lowest shadow-2xl z-50 flex flex-col justify-between overflow-hidden transition-transform duration-300 ease-out"
        style={{ transform: open ? 'translateX(0)' : 'translateX(100%)' }}
      >
        {/* Fixed Header */}
        <div className="px-4 py-3 bg-surface-container-low flex flex-col gap-1 shrink-0 border-b border-surface-container">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1">
              <span className="font-label-sm text-label-sm uppercase tracking-wider px-2 py-0.5 rounded bg-tertiary-fixed text-on-tertiary-fixed font-semibold">
                USER PROFILE • {user.id}
              </span>
              <span className="font-code-sm text-code-sm text-secondary truncate">
                node: eu-central-atelier-01
              </span>
            </div>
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
              <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label-sm text-label-sm">
                <span className={`w-1.5 h-1.5 rounded-full ${statusInfo.dot}`}></span>
                {statusInfo.label}
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded font-label-sm text-label-sm font-medium">
                {roleInfo.label}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3">
          {/* Section 01: Profile & Contact */}
          <section className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between pb-1 border-b border-surface-container">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Section 01 • Profile & Contact
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pt-1">
              <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-full flex items-center justify-center font-label-sm text-label-sm font-semibold shrink-0" style={{ backgroundColor: 'currentColor' }}>
                    {user.initials}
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
                <div className="flex items-center gap-1 font-code-sm text-code-sm text-secondary pl-0.5">
                  <span className="material-symbols-outlined text-[15px]">call</span>
                  <span>{user.phone}</span>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
                <div className="flex items-center gap-1.5 font-code-sm text-code-sm text-secondary pl-0.5">
                  <span className="material-symbols-outlined text-[15px]">location_on</span>
                  <span>
                    {user.address.street}, {user.address.city}, {user.address.country}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-surface-container flex flex-col gap-0.5">
                  <span className="font-code-sm text-code-sm text-secondary">
                    Joined {user.joinedDate}
                  </span>
                  {user.lastOrderDate && (
                    <span className="font-code-sm text-code-sm text-secondary">
                      Last order: {user.lastOrderDate}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* Section 02: Account Settings */}
          <section className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between pb-1 border-b border-surface-container">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Section 02 • Account Settings
              </span>
            </div>
            <div className="flex flex-col gap-1 pt-1">
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-label-md text-on-surface font-medium">
                  Account Status
                </label>
                <div className="relative">
                  <select
                    value={status || user.status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full h-10 px-3 pr-8 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                  >
                    {Object.entries(STATUS_BADGE).map(([key, val]) => (
                      <option key={key} value={key}>
                        {val.label}
                      </option>
                    ))}
                  </select>
                  <span
                    className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none text-[18px]"
                  >
                    unfold_more
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-label-md text-on-surface font-medium">
                  Role
                </label>
                <div className="relative">
                  <select
                    value={role || user.role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full h-10 px-3 pr-8 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                  >
                    {Object.entries(ROLE_BADGE).map(([key, val]) => (
                      <option key={key} value={key}>
                        {val.label}
                      </option>
                    ))}
                  </select>
                  <span
                    className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none text-[18px]"
                  >
                    unfold_more
                  </span>
                </div>
                <span className="font-code-sm text-code-sm text-secondary">
                  {ROLE_DESC[user.role as User['role']]}
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <label className="font-label-md text-label-md text-on-surface font-medium">
                  Phone Number
                </label>
                <input
                  value={phone || user.phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. +49 170 5829104"
                  className="h-10 px-3 rounded-lg bg-surface-container-low text-primary font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all"
                  type="text"
                />
              </div>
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
              onClick={handleSave}
              className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary transition-colors font-label-md text-label-md shadow-sm"
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">check</span>
              <span>Save Changes</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg bg-surface-container-lowest border border-outline-variant shadow-2xl animate-in slide-in-from-bottom duration-200"
        >
          {toast.type === 'success' ? (
            <span className="material-symbols-outlined text-[18px] text-primary">
              check_circle
            </span>
          ) : (
            <span className="material-symbols-outlined text-[18px] text-error">
              error
            </span>
          )}
          <span className="font-body-sm text-body-sm text-on-surface">
            {toast.message}
          </span>
        </div>
      )}
    </>
  )
}
