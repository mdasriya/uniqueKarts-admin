import { cn } from '@/lib/utils'

export interface MetricCardProps {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  supportingText: string
  secondaryText: string
  /** Optional trend values rendered as a small sparkline. */
  sparkline?: number[]
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return null
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min
  const points = values
    .map((v, i) => {
      const x = (i / (values.length - 1)) * 100
      const y = range === 0 ? 50 : 92 - ((v - min) / range) * 84
      return `${x},${y}`
    })
    .join(' ')
  return (
    <svg
      viewBox="0 0 100 100"
      preserveAspectRatio="none"
      className="h-6 w-20 shrink-0 text-primary/50"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export default function MetricCard({
  label,
  value,
  icon: Icon,
  supportingText,
  secondaryText,
  sparkline,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'bg-surface-container-lowest px-4 py-3 rounded-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          {label}
        </span>
        <Icon className="text-secondary text-[20px]" />
      </div>
      <div className="my-2 flex items-end justify-between gap-2">
        <span className="font-headline-lg text-display-lg text-on-surface tracking-tight">
          {value}
        </span>
        {sparkline && <Sparkline values={sparkline} />}
      </div>
      <div className="flex items-center justify-between font-body-sm text-body-sm text-secondary">
        <span className="truncate">{supportingText}</span>
        <span className="font-code-sm text-code-sm text-on-surface font-medium shrink-0 ml-1">
          {secondaryText}
        </span>
      </div>
    </div>
  )
}
