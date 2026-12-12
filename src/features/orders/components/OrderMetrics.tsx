import { cn } from '@/lib/utils'

interface MetricCardProps {
  label: string
  value: string
  icon: React.ComponentType<{ className?: string }>
  supportingText?: string
  chip?: string
  chipVariant?: 'urgent' | 'default'
  description?: string
  variant?: 'default' | 'delivered' | 'processing' | 'pending'
  iconVariant?: 'default' | 'primary' | 'secondary' | 'tertiary' | 'surface-high'
}

const ICON_STYLE: Record<string, { bg: string; text: string }> = {
  default: { bg: 'bg-surface-container-low', text: 'text-on-surface-variant' },
  primary: { bg: 'bg-primary', text: 'text-on-primary' },
  secondary: { bg: 'bg-secondary-container', text: 'text-on-secondary-container' },
  tertiary: { bg: 'bg-tertiary-fixed', text: 'text-on-tertiary-fixed' },
  'surface-high': { bg: 'bg-surface-container-high', text: 'text-on-surface' },
}

const CHIP_STYLE: Record<string, { bg: string; text: string }> = {
  default: { bg: 'bg-surface-container-low', text: 'text-on-surface-variant' },
  urgent: { bg: 'bg-tertiary-fixed', text: 'text-on-tertiary-fixed' },
}

export default function OrderMetrics({
  label,
  value,
  icon: Icon,
  supportingText,
  chip,
  chipVariant = 'default',
  description,
  variant = 'default',
  iconVariant = 'default',
}: MetricCardProps) {
  const { bg: iconBg, text: iconText } = ICON_STYLE[iconVariant]
  const { bg: chipBg, text: chipText } = CHIP_STYLE[chipVariant]

  const isDelivered = variant === 'delivered'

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
        <div className={cn(
          'w-8 h-8 rounded flex items-center justify-center text-[18px]',
          iconBg,
        )}
        >
          <Icon className={cn(iconText, isDelivered && 'text-primary')} />
        </div>
      </div>
      <div className="my-3 flex flex-col">
        <div className="flex items-baseline gap-1">
          <span className="font-headline-lg text-headline-lg text-primary leading-tight">
            {value}
          </span>
          {chip && (
            <span
              className={cn(
                'font-label-sm text-label-sm px-1.5 py-0.5 rounded font-medium',
                chipBg,
                chipText,
              )}
            >
              {chip}
            </span>
          )}
        </div>
        {supportingText && (
          <p className="font-body-sm text-body-sm text-secondary mt-1">
            {supportingText}
          </p>
        )}
        {description && (
          <span className="font-body-sm text-body-sm text-secondary block mt-0.5">
            {description}
          </span>
        )}
      </div>
    </div>
  )
}
