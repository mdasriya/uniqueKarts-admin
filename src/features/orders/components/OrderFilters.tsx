import React from 'react'
import { ChevronDown, RefreshCw, Search } from 'lucide-react'

interface OrderFiltersProps {
  onFilterChange: (filters: {
    search: string
    status: string
    payment: string
    dateRange: string
  }) => void
}

const STATUSES = [
  { value: 'all', label: 'All Statuses (1,842)' },
  { value: 'pending', label: 'Pending' },
  { value: 'processing', label: 'Processing' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

const PAYMENTS = [
  { value: 'all', label: 'All Payments' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'refunded', label: 'Refunded' },
  { value: 'failed', label: 'Failed' },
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
        className="appearance-none h-10 pl-3 pr-8 rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm focus:outline-none cursor-pointer hover:bg-surface-container-high transition-colors"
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

export default function OrderFilters({
  onFilterChange,
}: OrderFiltersProps) {
  const [search, setSearch] = React.useState('')
  const [status, setStatus] = React.useState('all')
  const [payment, setPayment] = React.useState('all')
  const [dateRange, setDateRange] = React.useState('last30')

  const handleReset = () => {
    setSearch('')
    setStatus('all')
    setPayment('all')
    setDateRange('last30')
    onFilterChange({
      search: '',
      status: 'all',
      payment: 'all',
      dateRange: 'last30',
    })
  }

  return (
    <section className="bg-surface-container-lowest rounded-lg p-4 shadow-sm mb-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
      <div className="relative flex-1 min-w-[260px]">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-[18px] pointer-events-none"
        />
        <input
          id="orderSearchInput"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            onFilterChange({
              search: e.target.value,
              status,
              payment,
              dateRange,
            })
          }}
          placeholder="Search by order number (e.g. ORD-2025-8491), customer name, or email..."
          className="w-full h-10 pl-9 pr-4 rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm placeholder:text-outline focus:outline-none focus:bg-surface-container-lowest transition-colors"
        />
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <Select
          options={STATUSES}
          value={status}
          onChange={(v) => {
            setStatus(v)
            onFilterChange({
              search,
              status: v,
              payment,
              dateRange,
            })
          }}
          icon={ChevronDown}
        />
        <Select
          options={PAYMENTS}
          value={payment}
          onChange={(v) => {
            setPayment(v)
            onFilterChange({
              search,
              status,
              payment: v,
              dateRange,
            })
          }}
          icon={ChevronDown}
        />
        <button
          onClick={() => {
            setDateRange('last30')
            onFilterChange({
              search,
              status,
              payment,
              dateRange: 'last30',
            })
          }}
          className="h-10 px-3 rounded bg-surface-container-low text-on-surface font-body-sm text-body-sm inline-flex items-center gap-1.5 hover:bg-surface-container-high transition-colors"
          type="button"
        >
          <span className="material-symbols-outlined text-[16px] text-secondary">
            calendar_today
          </span>
          <span>Last 30 Days</span>
          <span className="material-symbols-outlined text-[16px] text-secondary">
            expand_more
          </span>
        </button>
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
