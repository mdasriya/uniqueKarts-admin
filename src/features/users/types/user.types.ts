/**
 * Types mirroring the backend UserResponse whitelist
 * (fastapi-image-upload/app/modules/user/schema.py). Sensitive auth
 * fields (password_hash, google_sub) are never returned by the API.
 */

export type UserRole = 'SUPER_ADMIN' | 'ADMIN' | 'USER'

export interface BackendUser {
  id: string
  name: string
  email: string
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
  password_updated_at: string | null
  phone: string | null
  date_of_birth: string | null
  gender: string | null
  google_linked: boolean
  has_password: boolean
}

/** UI shape used across the Users feature (mirrors BackendUser). */
export type User = BackendUser

export interface UserStats {
  total_users: number
  active_users: number
  inactive_users: number
  admin_users: number
}

export interface UserPaginationMeta {
  page: number
  page_size: number
  total_records: number
  total_pages: number
}

export function getUserInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  return (
    parts
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || '?'
  )
}

export function formatJoinedDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatUserRole(role: string): string {
  switch (role) {
    case 'SUPER_ADMIN':
      return 'Super Admin'
    case 'ADMIN':
      return 'Admin'
    case 'USER':
      return 'Customer'
    default:
      return role
  }
}

export function isStaffRole(role: string): boolean {
  return role === 'SUPER_ADMIN' || role === 'ADMIN'
}
