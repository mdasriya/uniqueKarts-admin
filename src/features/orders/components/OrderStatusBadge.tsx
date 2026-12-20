import { cn } from '@/lib/utils'

const STATUS_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  awaiting_payment: { bg: 'bg-surface-container', text: 'text-secondary', label: 'Awaiting payment' },
  placed: { bg: 'bg-tertiary-fixed', text: 'text-on-tertiary-fixed', label: 'Placed' },
  processing: { bg: 'bg-secondary-fixed', text: 'text-on-secondary-fixed', label: 'Processing' },
  shipped: { bg: 'bg-secondary-container', text: 'text-on-secondary-container', label: 'Shipped' },
  out_for_delivery: { bg: 'bg-tertiary-fixed', text: 'text-on-tertiary-fixed', label: 'Out for Delivery' },
  delivered: { bg: 'bg-surface-container-high', text: 'text-on-surface', label: 'Delivered' },
  cancelled: { bg: 'bg-surface-container-high', text: 'text-secondary', label: 'Cancelled' },
}

function prettify(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

/** Order status pill. Unknown backend values fall back gracefully. */
export default function OrderStatusBadge({ status }: { status: string }) {
  const style: { bg: string; text: string; label: string } =
    STATUS_STYLE[status] ?? {
      bg: 'bg-surface-container',
      text: 'text-secondary',
      label: prettify(status),
    }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded font-label-sm text-label-sm font-medium whitespace-nowrap',
        style.bg,
        style.text,
      )}
    >
      {style.label}
    </span>
  )
}
