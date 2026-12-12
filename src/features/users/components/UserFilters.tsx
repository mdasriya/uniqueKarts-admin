import React from 'react'
import { ChevronDown, RefreshCw, Search } from 'lucide-react'
import type { SortOption } from '@/features/users/types/user.types'
import { cn } from '@/lib/utils'

interface UserFiltersProps {
  onFilterChange: (filters: {
    search: string
    status: string
    role: string
    dateRange: string
    sort: SortOption
  }) => void
}

const STATUSES = [
  { value: 'all', label: 'All Accounts (486)' },
  { value: 'active', label: 'Active Only (462)' },
  { value: 'inactive', label: 'Inactive / Dormant (24)' },
]

const ROLES = [
  { value: 'all', label: 'All Roles' },
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
  { value: 'customer', label: 'Customer' },
]

const DATE_RANGES = [
  { value: 'all', label: 'All Time' },
  { value: 'quarter', label: 'This Quarter' },
  { value: 'ytd', label: 'Year to Date' },
  { value: '12mo', label: 'Past 12 Months' },
]

const SORTS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Sort: Newest Joined' },
  { value: 'oldest', label: 'Sort: Oldest Joined' },
  { value: 'name_asc', label: 'Sort: Alphabetical A-Z' },
  { value: 'name_desc', label: 'Sort: Alphabetical Z-A' },
  { value: 'orders_asc', label: 'Sort: Fewest Orders' },
  { value: 'orders_desc', label: 'Sort: Most Orders' },
  { value: 'spend_asc', label: 'Sort: Lowest Spend' },
  { value: 'spend_desc', label: 'Sort: Highest Spend' },
]

const Select = ({
  options,
  value,
  onChange,
  icon,
}: {
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  icon: React.ComponentType<{ className?: string }>
}) => {
  const Icon = icon
  return (
    <div className="relative inline-block">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none h-10 pl-3 pr-8 rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm font-medium focus:outline-none cursor-pointer hover:bg-surface-container-high transition-colors"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary text-[16px] pointer-events-none"
      />
    </div>
  )
}

export default function UserFilters({
  onFilterChange,
}: UserFiltersProps) {
  const [search, setSearch] = React.useState('')
  const [status, setStatus] = React.useState('all')
  const [role, setRole] = React.useState('all')
  const [dateRange, setDateRange] = React.useState('all')
  const [sort, setSort] = React.useState<SortOption>('newest')
  const [isSearchFocused, setIsSearchFocused] = React.useState(false)

  const handleReset = () => {
    setSearch('')
    setStatus('all')
    setRole('all')
    setDateRange('all')
    setSort('newest')
    onFilterChange({
      search: '',
      status: 'all',
      role: 'all',
      dateRange: 'all',
      sort: 'newest',
    })
  }

  return (
    <section
      className={cn(
        'bg-surface-container-lowest rounded-lg p-4 shadow-sm mb-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between',
        isSearchFocused ? 'ring-1 ring-primary' : '',
      )}
    >
      <div className="relative flex-1 min-w-[260px]">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[18px] pointer-events-none"
        />
        <input
          id="userSearchInput"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            onFilterChange({
              search: e.target.value,
              status,
              role,
              dateRange,
              sort,
            })
          }}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          placeholder="Search by customer name, email address, or phone number..."
          className="w-full h-10 pl-9 pr-4 rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest transition-colors"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0 sm:flex-nowrap">
        <Select
          options={STATUSES}
          value={status}
          onChange={(v) => {
            setStatus(v)
            onFilterChange({
              search,
              status: v,
              role,
              dateRange,
              sort,
            })
          }}
          icon={ChevronDown}
        />
        <Select
          options={ROLES}
          value={role}
          onChange={(v) => {
            setRole(v)
            onFilterChange({
              search,
              status,
              role: v,
              dateRange,
              sort,
            })
          }}
          icon={ChevronDown}
        />
        <Select
          options={DATE_RANGES}
          value={dateRange}
          onChange={(v) => {
            setDateRange(v)
            onFilterChange({
              search,
              status,
              role,
              dateRange: v,
              sort,
            })
          }}
          icon={ChevronDown}
        />
        <Select
          options={SORTS}
          value={sort}
          onChange={(v) => {
            setSort(v as SortOption)
            onFilterChange({
              search,
              status,
              role,
              dateRange,
              sort: v as SortOption,
            })
          }}
          icon={ChevronDown}
        />
        <button
          onClick={handleReset}
          className="p-2 rounded-lg bg-surface-container-low text-secondary hover:text-on-surface hover:bg-surface-container-high transition-colors flex items-center justify-center"
          title="Reset filters"
          type="button"
        >
          <RefreshCw className="text-[18px]" />
        </button>
      </div>
    </section>
  )
}
