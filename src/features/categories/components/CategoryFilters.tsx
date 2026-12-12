import React from 'react'
import { ChevronDown, RefreshCw, Search } from 'lucide-react'
import type { SortOption } from '@/features/categories/types/category.types'
import { cn } from '@/lib/utils'

interface CategoryFiltersProps {
  totalCount: number
  filteredCount: number
  onFilterChange: (filters: {
    search: string
    type: string
    status: string
    sort: SortOption
  }) => void
}

const STATUSES = [
  { value: 'all', label: 'All Statuses' },
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

const SORTS: Array<{ value: SortOption; label: string }> = [
  { value: 'newest', label: 'Newest (Default Sort)' },
  { value: 'name_asc', label: 'Name A-Z' },
  { value: 'name_desc', label: 'Name Z-A' },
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
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full appearance-none pl-3 pr-8 py-2 text-body-sm font-body-sm text-on-surface bg-surface-container-low rounded-lg focus:outline-none cursor-pointer transition-colors"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[16px] text-secondary pointer-events-none"
      />
    </div>
  )
}

export default function CategoryFilters({
  onFilterChange,
}: CategoryFiltersProps) {
  const [search, setSearch] = React.useState('')
  const [type, setType] = React.useState('all')
  const [status, setStatus] = React.useState('all')
  const [sort, setSort] = React.useState<SortOption>('newest')

  const handleReset = () => {
    setSearch('')
    setType('all')
    setStatus('all')
    setSort('newest')
    onFilterChange({
      search: '',
      type: 'all',
      status: 'all',
      sort: 'newest',
    })
  }

  return (
    <section
      className={cn(
        'bg-surface-container-lowest p-3 rounded-lg shadow-sm flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3',
      )}
    >
      <div className="relative flex-1">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[18px] pointer-events-none"
        />
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            onFilterChange({
              search: e.target.value,
              type,
              status,
              sort,
            })
          }}
          placeholder="Search categories by name or slug..."
          className="w-full pl-9 pr-4 py-2 text-body-sm font-body-sm bg-surface-container-low text-on-surface placeholder:text-secondary rounded-lg focus:outline-none focus:bg-surface-container-lowest transition-colors"
        />
      </div>
      <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
        <Select
          options={[
            { value: 'all', label: 'All Types' },
            { value: 'parent', label: 'Parent Categories' },
            { value: 'subcategory', label: 'Subcategories' },
          ]}
          value={type}
          onChange={(v) => {
            setType(v)
            onFilterChange({
              search,
              type: v,
              status,
              sort,
            })
          }}
          icon={ChevronDown}
        />
        <Select
          options={STATUSES}
          value={status}
          onChange={(v) => {
            setStatus(v)
            onFilterChange({
              search,
              type,
              status: v,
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
              type,
              status,
              sort: v as SortOption,
            })
          }}
          icon={ChevronDown}
        />
        <button
          onClick={handleReset}
          className="px-3 py-2 text-body-sm font-body-sm text-secondary hover:text-on-surface hover:bg-surface-container-low rounded-lg transition-colors flex items-center gap-1"
          type="button"
        >
          <RefreshCw className="text-[16px]" />
          <span>Reset</span>
        </button>
      </div>
    </section>
  )
}