import { cn } from '@/lib/utils'
import { formatINR } from '@/features/orders/types/order.types'
import {
  formatChangePct,
  type RevenuePoint,
} from '@/features/dashboard/types/dashboard.types'

interface RevenueChartProps {
  series: RevenuePoint[]
  totalRevenue: string
  revenueChangePct: number | null
  days: number
  onDaysChange: (days: number) => void
  loading: boolean
}

const RANGE_OPTIONS = [
  { value: 7, label: '7D' },
  { value: 30, label: '30D' },
  { value: 90, label: '90D' },
]

function formatDayLabel(iso: string): string {
  const date = new Date(`${iso}T00:00:00`)
  return Number.isNaN(date.getTime())
    ? iso
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
}

export default function RevenueChart({
  series,
  totalRevenue,
  revenueChangePct,
  days,
  onDaysChange,
  loading,
}: RevenueChartProps) {
  const maxRevenue = series.reduce(
    (max, point) => Math.max(max, Number(point.revenue) || 0),
    0,
  )
  const first = series[0]
  const middle = series[Math.floor(series.length / 2)]
  const last = series[series.length - 1]

  return (
    <section className="bg-surface-container-lowest rounded-lg shadow-sm p-4 flex flex-col gap-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
            Revenue
          </span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="font-headline-lg text-display-lg text-on-surface tracking-tight">
              {loading ? '—' : formatINR(totalRevenue)}
            </span>
            {!loading && (
              <span className="text-label-sm font-label-sm text-secondary">
                {revenueChangePct !== null
                  ? `${formatChangePct(revenueChangePct)} vs previous ${days} days`
                  : 'No prior period data'}
              </span>
            )}
          </div>
          <span className="font-body-sm text-body-sm text-secondary">
            Collected payments, last {days} days (IST)
          </span>
        </div>
        <div className="flex items-center gap-1" role="group" aria-label="Revenue range">
          {RANGE_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onDaysChange(option.value)}
              aria-pressed={days === option.value}
              className={cn(
                'px-2.5 py-1 rounded text-label-sm font-label-sm transition-colors',
                days === option.value
                  ? 'bg-primary text-on-primary'
                  : 'bg-surface-container-low text-secondary hover:text-on-surface',
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded bg-surface-container-low" aria-hidden="true" />
      ) : (
        <>
          <div className="flex h-44 items-end gap-[3px]" role="img" aria-label="Daily revenue chart">
            {series.map((point) => {
              const value = Number(point.revenue) || 0
              const heightPct = maxRevenue > 0 ? (value / maxRevenue) * 100 : 0
              return (
                <div
                  key={point.date}
                  className={cn(
                    'flex-1 rounded-t transition-colors',
                    value > 0 ? 'bg-primary/80 hover:bg-primary' : 'bg-surface-container-high',
                  )}
                  style={{ height: `${Math.max(heightPct, value > 0 ? 2 : 1.5)}%` }}
                  title={`${formatDayLabel(point.date)}: ${formatINR(point.revenue)} · ${point.orders} order${point.orders === 1 ? '' : 's'}`}
                />
              )
            })}
          </div>
          <div className="flex justify-between text-secondary font-code-sm text-code-sm">
            <span>{first ? formatDayLabel(first.date) : ''}</span>
            <span>{middle ? formatDayLabel(middle.date) : ''}</span>
            <span>{last ? formatDayLabel(last.date) : ''}</span>
          </div>
        </>
      )}
    </section>
  )
}
