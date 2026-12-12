import { X } from 'lucide-react'

interface OrderDialogProps {
  open: boolean
  onClose: () => void
  order: {
    id: string
    customerName: string
    customerLocation: string
    items: string
    statusLabel: string
    total: string
    timeAgo: string
  } | null
}

export default function OrderDialog({
  open,
  onClose,
  order,
}: OrderDialogProps) {
  if (!open || !order) return null

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
      />
      <div className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[560px] max-w-[92%] bg-surface-container-lowest rounded-lg border border-outline-variant shadow-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Order Details
            </span>
            <span className="font-headline-md text-headline-sm text-on-surface mt-0.5 block">
              {order.id}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
            aria-label="Close dialog"
          >
            <X className="text-[16px]" />
          </button>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex flex-col gap-0.5">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Customer
            </span>
            <span className="text-on-surface">{order.customerName}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Location
            </span>
            <span className="text-on-surface">{order.customerLocation}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Placed
            </span>
            <span className="text-on-surface">{order.timeAgo}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Items
            </span>
            <span className="text-on-surface">{order.items}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Status
            </span>
            <span className="text-on-surface">{order.statusLabel}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Total
            </span>
            <span className="font-headline-md text-[16px] text-on-surface">
              {order.total}
            </span>
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </>
  )
}
