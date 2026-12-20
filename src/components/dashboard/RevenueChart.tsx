import { useState } from 'react'
import { cn } from '@/lib/utils'
import { formatInDisplayTimeZone } from '@/lib/dateTime'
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
  // Backend buckets are IST calendar dates; anchor at UTC midnight so the
  // labelled date is identical in every browser timezone.
  const formatted = formatInDisplayTimeZone(`${iso}T00:00:00Z`, {
    day: 'numeric',
    month: 'short',
  })
  return formatted || iso
}

export default function RevenueChart({
  series,
  totalRevenue,
  revenueChangePct,
  days,
  onDaysChange,
  loading,
}: RevenueChartProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)

  const values = series.map((point) => Number(point.revenue) || 0)
  const maxRevenue = values.reduce((max, v) => Math.max(max, v), 0)
  const hasData = maxRevenue > 0

  // Normalized polyline points in a 100x100 viewBox (y inverted).
  const points = values
    .map((value, i) => {
      const x = series.length <= 1 ? 50 : (i / (series.length - 1)) * 100
      const y = hasData ? 100 - (value / maxRevenue) * 92 - 4 : 96
      return `${x},${y}`
    })
    .join(' ')
  const areaPoints = hasData && series.length > 0 ? `0,100 ${points} 100,100` : ''

  const first = series[0]
  const middle = series[Math.floor(series.length / 2)]
  const last = series[series.length - 1]
  const active = activeIndex !== null ? series[activeIndex] : undefined

  return (
    <section className="animate-fade-up bg-surface-container-lowest rounded-lg shadow-sm p-4 flex flex-col gap-4">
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
          <div className="relative h-44" onMouseLeave={() => setActiveIndex(null)}>
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label="Daily revenue chart"
            >
              {[25, 50, 75].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="100"
                  y1={y}
                  y2={y}
                  className="stroke-surface-container-high"
                  strokeWidth="1"
                  strokeDasharray="3 3"
                  vectorEffect="non-scaling-stroke"
                />
              ))}
              {hasData && (
                <>
                  <polygon points={areaPoints} className="fill-primary/10" />
                  <polyline
                    points={points}
                    fill="none"
                    className="stroke-primary"
                    strokeWidth="1.8"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                  />
                </>
              )}
            </svg>
            {/* Hover columns + tooltip */}
            <div className="absolute inset-0 flex">
              {series.map((point, i) => (
                <button
                  key={point.date}
                  type="button"
                  aria-label={`${formatDayLabel(point.date)}: ${formatINR(point.revenue)}, ${point.orders} orders`}
                  className={cn(
                    'h-full flex-1 cursor-crosshair',
                    activeIndex === i && 'bg-primary/5',
                  )}
                  onMouseEnter={() => setActiveIndex(i)}
                  onFocus={() => setActiveIndex(i)}
                />
              ))}
            </div>
            {active && activeIndex !== null && (
              <div
                className="pointer-events-none absolute top-0 z-10 -translate-y-1 rounded-lg bg-primary px-3 py-2 text-on-primary shadow-lg"
                style={{
                  left: `${series.length <= 1 ? 50 : (activeIndex / (series.length - 1)) * 100}%`,
                  transform:
                    activeIndex === 0
                      ? 'translateX(0)'
                      : activeIndex === series.length - 1
                        ? 'translateX(-100%)'
                        : 'translateX(-50%)',
                }}
              >
                <div className="whitespace-nowrap font-body-sm text-body-sm font-semibold">
                  {formatINR(active.revenue)}
                </div>
                <div className="whitespace-nowrap text-[11px] opacity-80">
                  {formatDayLabel(active.date)} · {active.orders} order
                  {active.orders === 1 ? '' : 's'}
                </div>
              </div>
            )}
            {!hasData && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="font-body-sm text-body-sm text-secondary">
                  No collected revenue in this period yet.
                </span>
              </div>
            )}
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
