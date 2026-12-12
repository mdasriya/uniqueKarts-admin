import { cn } from '@/lib/utils'

const PAYMENT_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  paid: { bg: 'bg-surface-container-high', text: 'text-on-surface', label: 'Paid' },
  pending: { bg: 'bg-tertiary-fixed', text: 'text-on-tertiary-fixed', label: 'Pending' },
  failed: { bg: 'bg-error-container', text: 'text-error', label: 'Failed' },
}

function prettify(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

/** Payment status pill. Unknown backend values fall back gracefully. */
export default function PaymentStatusBadge({ status }: { status: string }) {
  const style: { bg: string; text: string; label: string } =
    PAYMENT_STYLE[status] ?? {
      bg: 'bg-surface-container',
      text: 'text-secondary',
      label: prettify(status),
    }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label-sm text-label-sm whitespace-nowrap',
        style.bg,
        style.text,
      )}
    >
      <span
        className={cn(
          'w-1.5 h-1.5 rounded-full',
          status === 'paid' ? 'bg-primary' : status === 'pending' ? 'bg-secondary' : 'bg-outline',
        )}
      />
      {style.label}
    </span>
  )
}
