export type UserStatus = 'active' | 'inactive' | 'draft'

export type UserRole = 'admin' | 'editor' | 'viewer' | 'customer'

export type UserAvatarColor =
  | 'admin'
  | 'editor'
  | 'viewer'
  | 'customer'
  | 'secondary'
  | 'tertiary'
  | 'primary-fixed'
  | 'surface'
  | 'surface-container-high'
  | 'primary'

export interface UserAddress {
  street: string
  postalCode: string
  city: string
  country: string
}

export interface User {
  id: string
  name: string
  email: string
  phone: string
  initials: string
  avatarColor: UserAvatarColor
  role: UserRole
  status: UserStatus
  joinedDate: string
  orders: number
  totalSpent: number
  address: UserAddress
  lastOrderDate: string | null
}

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'name_asc'
  | 'name_desc'
  | 'orders_asc'
  | 'orders_desc'
  | 'spend_asc'
  | 'spend_desc'

export interface FilterState {
  search: string
  status: string
  role: string
  dateRange: string
  sort: SortOption
}

export interface PaginationState {
  page: number
  pageSize: number
}
