import { cn } from '@/lib/utils'

interface MetricCardProps {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  supportingText?: string
  chip?: string
  description?: string
  variant?: 'default' | 'alert' | 'draft'
}

const VARIANT_STYLE: Record<string, { dot: string; chip: string }> = {
  default: { dot: 'bg-primary', chip: 'bg-surface-container-low' },
  alert: {
    dot: 'bg-error',
    chip: 'bg-error-container/40',
  },
  draft: { dot: 'bg-surface-container-low', chip: 'bg-surface-container-low' },
}

export default function ProductMetrics({
  label,
  value,
  icon: Icon,
  supportingText,
  chip,
  description,
  variant = 'default',
}: MetricCardProps) {
  const { dot, chip: chipBg } = VARIANT_STYLE[variant]
  return (
    <div
      className={cn(
        'relative overflow-hidden bg-surface-container-lowest rounded-xl p-4 shadow-sm flex flex-col justify-between',
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          {label}
        </span>
        <span
          className={cn(
            'w-8 h-8 rounded-lg flex items-center justify-center text-[18px]',
            chipBg,
          )}
        >
          <Icon className={cn('text-secondary', variant === 'alert' && 'text-error')} />
        </span>
      </div>
      <div className="my-2 flex flex-col">
        <div className="flex items-baseline gap-1">
          <span className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-normal">
            {value}
          </span>
          {chip && (
            <span
              className={cn(
                'font-code-sm text-code-sm text-on-surface-container font-medium px-1.5 py-0.5 rounded',
                variant === 'alert'
                  ? 'bg-error-container text-error'
                  : 'bg-secondary-container text-on-secondary-container',
              )}
            >
              {chip}
            </span>
          )}
        </div>
        {supportingText && (
          <div className="flex items-center gap-1 mt-0.5">
            <span className={`w-1.5 h-1.5 rounded-full ${dot}`}></span>
            <span className="font-body-sm text-body-sm text-secondary">
              {supportingText}
            </span>
          </div>
        )}
        {description && (
          <span className="font-body-sm text-body-sm text-secondary mt-0.5 block">
            {description}
          </span>
        )}
      </div>
    </div>
  )
}
