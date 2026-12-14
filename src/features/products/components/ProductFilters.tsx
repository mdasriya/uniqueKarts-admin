import React from 'react'
import {
  ChevronDown,
  Search,
} from 'lucide-react'
import type { SortOption } from '@/features/products/types/product.types'
import { cn } from '@/lib/utils'

export interface ProductFilterPayload {
  search: string
  category_slug: string
  status: string
  is_featured: boolean
  is_new_arrival: boolean
  is_bestseller: boolean
  sort: SortOption
}

interface ProductFiltersProps {
  totalCount: number
  filteredCount: number
  categories: Array<{ id: string; name: string; slug: string }>
  onFilterChange: (filters: ProductFilterPayload) => void
}

const STATUSES = [
  { value: 'all', label: 'Status: All' },
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft' },
  { value: 'archived', label: 'Archived' },
]

const SORTS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Sort: Newest First' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'name_asc', label: 'Name: A to Z' },
  { value: 'name_desc', label: 'Name: Z to A' },
  { value: 'featured', label: 'Sort: Featured' },
  { value: 'bestselling', label: 'Sort: Bestselling' },
]

const FLAGS: { key: 'is_featured' | 'is_new_arrival' | 'is_bestseller'; label: string }[] = [
  { key: 'is_featured', label: 'Featured' },
  { key: 'is_new_arrival', label: 'New Arrival' },
  { key: 'is_bestseller', label: 'Bestseller' },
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
    <div className="relative min-w-[120px]">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 pl-3 pr-8 appearance-none bg-surface-container-low rounded-lg font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer transition-colors"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon
        className="absolute right-2.5 top-2.5 text-[18px] text-secondary pointer-events-none"
      />
    </div>
  )
}

const SEARCH_DEBOUNCE_MS = 350

export default function ProductFilters({
  totalCount,
  filteredCount,
  categories,
  onFilterChange,
}: ProductFiltersProps) {
  const [search, setSearch] = React.useState('')
  const [category_slug, setCategory] = React.useState('all')
  const [status, setStatus] = React.useState('all')

  const categoryOptions = React.useMemo(
    () => [
      { value: 'all', label: 'All Categories' },
      ...categories.map((c) => ({ value: c.slug, label: c.name })),
    ],
    [categories],
  )
  const [is_featured, setFeatured] = React.useState(false)
  const [is_new_arrival, setNewArrival] = React.useState(false)
  const [is_bestseller, setBestseller] = React.useState(false)
  const [sort, setSort] = React.useState<SortOption>('newest')
  const [isSearchFocused, setIsSearchFocused] = React.useState(false)
  const searchTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null)

  React.useEffect(() => {
    return () => {
      if (searchTimer.current) clearTimeout(searchTimer.current)
    }
  }, [])

  const buildPayload = (
    overrides: Partial<ProductFilterPayload> = {},
  ): ProductFilterPayload => ({
    search,
    category_slug: category_slug === 'all' ? '' : category_slug,
    status: status === 'all' ? '' : status,
    is_featured,
    is_new_arrival,
    is_bestseller,
    sort,
    ...overrides,
  })

  const emit = (overrides: Partial<ProductFilterPayload> = {}) => {
    onFilterChange(buildPayload(overrides))
  }

  const emitSearchDebounced = (value: string) => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => {
      onFilterChange(buildPayload({ search: value }))
    }, SEARCH_DEBOUNCE_MS)
  }

  const hasActiveFilters =
    search !== '' ||
    category_slug !== 'all' ||
    status !== 'all' ||
    is_featured ||
    is_new_arrival ||
    is_bestseller ||
    sort !== 'newest'

  const handleReset = () => {
    if (searchTimer.current) clearTimeout(searchTimer.current)
    setSearch('')
    setCategory('all')
    setStatus('all')
    setFeatured(false)
    setNewArrival(false)
    setBestseller(false)
    setSort('newest')
    onFilterChange({
      search: '',
      category_slug: '',
      status: '',
      is_featured: false,
      is_new_arrival: false,
      is_bestseller: false,
      sort: 'newest',
    })
  }

  return (
    <section
      className={cn(
        'bg-surface-container-lowest rounded-xl shadow-sm p-4 flex flex-col gap-3',
        isSearchFocused ? 'ring-1 ring-primary' : '',
      )}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">
        <div className="lg:col-span-4 relative flex items-center">
          <Search
            className="absolute left-3 text-[18px] text-secondary pointer-events-none"
          />
          <input
            id="productSearchInput"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              emitSearchDebounced(e.target.value)
            }}
            onFocus={() => setIsSearchFocused(true)}
            onBlur={() => setIsSearchFocused(false)}
            placeholder="Search by product title or SKU (e.g., EAR-, FRM-)..."
            className="w-full h-10 pl-9 pr-8 bg-surface-container-low rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all"
          />
          {search.length > 0 && (
            <button
              onClick={() => {
                if (searchTimer.current) clearTimeout(searchTimer.current)
                setSearch('')
                emit({ search: '' })
              }}
              className="absolute right-2.5 text-secondary hover:text-on-surface text-[16px]"
              type="button"
              aria-label="Clear search"
            >
              <ChevronDown className="rotate-90" />
            </button>
          )}
        </div>
        <div className="lg:col-span-8 flex flex-wrap items-start gap-1 sm:gap-2 justify-start lg:justify-end">
          <Select
            options={categoryOptions}
            value={category_slug}
            onChange={(v) => {
              setCategory(v)
              emit({ category_slug: v === 'all' ? '' : v })
            }}
            icon={ChevronDown}
          />
          <Select
            options={STATUSES}
            value={status}
            onChange={(v) => {
              setStatus(v)
              emit({ status: v === 'all' ? '' : v })
            }}
            icon={ChevronDown}
          />
          <Select
            options={SORTS}
            value={sort}
            onChange={(v) => {
              setSort(v as SortOption)
              emit({ sort: v as SortOption })
            }}
            icon={ChevronDown}
          />
        </div>
      </div>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          {FLAGS.map((flag) => {
            const active =
              flag.key === 'is_featured'
                ? is_featured
                : flag.key === 'is_new_arrival'
                  ? is_new_arrival
                  : is_bestseller
            return (
              <button
                key={flag.key}
                type="button"
                onClick={() => {
                  const next = !active
                  if (flag.key === 'is_featured') setFeatured(next)
                  if (flag.key === 'is_new_arrival') setNewArrival(next)
                  if (flag.key === 'is_bestseller') setBestseller(next)
                  emit({ [flag.key]: next } as Partial<ProductFilterPayload>)
                }}
                aria-pressed={active}
                className={cn(
                  'px-2.5 h-6 rounded-md text-[11px] leading-none font-medium border transition-colors',
                  active
                    ? 'bg-primary-container text-on-primary border-primary'
                    : 'bg-surface-container-low text-on-surface-variant border-outline-variant/60 hover:bg-surface-container-high',
                )}
              >
                {flag.label}
              </button>
            )
          })}
        </div>
        {hasActiveFilters && (
          <button
            onClick={handleReset}
            className="font-body-sm text-body-sm text-secondary hover:text-on-surface underline underline-offset-4 decoration-outline-variant hover:decoration-on-surface transition-colors cursor-pointer"
            type="button"
          >
            Reset filters
          </button>
        )}
      </div>
      <div className="flex items-center justify-between pt-2 border-t border-outline-variant/40">
        <span className="font-code-sm text-code-sm text-on-surface-variant">
          <span className="font-medium text-on-surface">
            {filteredCount} products on this page
          </span>{' '}
          of{' '}
          <span className="font-medium text-on-surface">{totalCount}</span>{' '}
          total
        </span>
      </div>
    </section>
  )
}
