import React from 'react'
import { ChevronDown, RefreshCw, Search } from 'lucide-react'

interface OrderFiltersProps {
  search: string
  status: string
  onSearchChange: (search: string) => void
  onStatusChange: (status: string) => void
  onReset: () => void
}

const STATUSES = [
  { value: 'all', label: 'All Statuses' },
  { value: 'awaiting_payment', label: 'Awaiting Payment' },
  { value: 'placed', label: 'Placed' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

/**
 * Server-backed filters: order-number search (debounced 350ms, matching the
 * products filter pattern) and order status. No decorative controls.
 */
export default function OrderFilters({
  search,
  status,
  onSearchChange,
  onStatusChange,
  onReset,
}: OrderFiltersProps) {
  const [input, setInput] = React.useState(search)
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
    <section className="bg-surface-container-lowest rounded-lg p-4 shadow-sm mb-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
      <div className="relative flex-1 min-w-[260px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[18px] pointer-events-none" />
        <input
          id="orderSearchInput"
          value={input}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder="Search by order number (e.g. #ORD-0001)..."
          className="w-full h-10 pl-9 pr-4 rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest transition-colors"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <div className="relative inline-block">
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            aria-label="Filter by order status"
            className="appearance-none h-10 pl-3 pr-8 rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none cursor-pointer hover:bg-surface-container-high transition-colors"
          >
            {STATUSES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 text-secondary text-[16px] pointer-events-none" />
        </div>
        <button
          onClick={handleReset}
          className="h-10 w-10 rounded bg-surface-container-low text-secondary hover:text-on-surface hover:bg-surface-container-high transition-colors flex items-center justify-center"
          title="Reset Filters"
          type="button"
        >
          <RefreshCw className="text-[18px]" />
        </button>
      </div>
    </section>
  )
}
