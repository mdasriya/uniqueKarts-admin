import React from 'react'
import { ChevronDown, RefreshCw, Search } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UserFiltersProps {
  search: string
  status: string
  role: string
  onSearchChange: (search: string) => void
  onStatusChange: (status: string) => void
  onRoleChange: (role: string) => void
  onReset: () => void
}

const STATUSES = [
  { value: 'all', label: 'All Accounts' },
  { value: 'active', label: 'Active Only' },
  { value: 'inactive', label: 'Inactive Only' },
]

const ROLES = [
  { value: 'all', label: 'All Roles' },
  { value: 'SUPER_ADMIN', label: 'Super Admin' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'USER', label: 'Customer' },
]

const Select = ({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
  label: string
}) => (
  <div className="relative inline-block">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-label={label}
      className="appearance-none h-10 pl-3 pr-8 rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm font-medium focus:outline-none cursor-pointer hover:bg-surface-container-high transition-colors"
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
    <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary text-[16px] pointer-events-none" />
  </div>
)

/**
 * Server-backed filters: name/email search (debounced 350ms, same pattern
 * as Orders/Products), account status, and role. No decorative controls.
 */
export default function UserFilters({
  search,
  status,
  role,
  onSearchChange,
  onStatusChange,
  onRoleChange,
  onReset,
}: UserFiltersProps) {
  const [input, setInput] = React.useState(search)
  const [isSearchFocused, setIsSearchFocused] = React.useState(false)
  const debounceRef = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  const handleSearch = (value: string) => {
    setInput(value)
    if (debounceRef.current) clearTimeout(debounceRef.current)
    debounceRef.current = setTimeout(() => onSearchChange(value), 350)
  }

  const handleReset = () => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    setInput('')
    onReset()
  }

  return (
    <section
      className={cn(
        'bg-surface-container-lowest rounded-lg p-4 shadow-sm mb-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between',
        isSearchFocused && 'ring-1 ring-primary',
      )}
    >
      <div className="relative flex-1 min-w-[260px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[18px] pointer-events-none" />
        <input
          id="userSearchInput"
          value={input}
          onChange={(e) => handleSearch(e.target.value)}
          onFocus={() => setIsSearchFocused(true)}
          onBlur={() => setIsSearchFocused(false)}
          placeholder="Search by name or email..."
          className="w-full h-10 pl-9 pr-4 rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest transition-colors"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0 sm:flex-nowrap">
        <Select options={STATUSES} value={status} onChange={onStatusChange} label="Filter by account status" />
        <Select options={ROLES} value={role} onChange={onRoleChange} label="Filter by role" />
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
