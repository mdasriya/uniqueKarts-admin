import { cn } from '@/lib/utils'

interface MetricCardProps {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  supportingText?: string
  variant?: 'default' | 'active'
}

export default function CategoryMetrics({
  label,
  value,
  icon: Icon,
  supportingText,
  variant = 'default',
}: MetricCardProps) {
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-surface-container-lowest rounded-lg p-4 shadow-sm flex flex-col justify-between',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          {label}
        </span>
        <span
          className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center text-[18px]',
            'bg-surface-container-low',
          )}
        >
          <Icon className={cn('text-secondary', variant === 'active' && 'text-primary')} />
        </span>
      </div>
      <div className="mt-4 flex flex-col">
        <div className="flex items-baseline gap-1">
          <span className="font-headline-md text-headline-md text-on-surface font-normal">
            {value}
          </span>
        </div>
        {supportingText && (
          <div className="flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
            <span className="font-body-sm text-body-sm text-secondary">
              {supportingText}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
