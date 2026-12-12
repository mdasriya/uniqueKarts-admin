import { cn } from '@/lib/utils'

export interface MetricCardProps {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  supportingText: string
  secondaryText: string
}

export default function MetricCard({
  label,
  value,
  icon: Icon,
  supportingText,
  secondaryText,
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'bg-surface-container-lowest p-4 rounded-lg shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          {label}
        </span>
        <Icon className="text-secondary text-[20px]" />
      </div>
      <div className="my-3">
        <span className="font-headline-lg text-display-lg text-on-surface tracking-tight">
          {value}
        </span>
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
