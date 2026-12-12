
interface OrderFulfillmentFormProps {
  lifecycleStage: string
  trackingNumber: string
  internalNotes: string
  onLifecycleChange: (value: string) => void
  onTrackingChange: (value: string) => void
  onNotesChange: (value: string) => void
}

const LIFECYCLE_OPTIONS: { value: string; label: string }[] = [
  { value: 'processing', label: 'Processing (Ready to Pack)' },
  { value: 'shipped', label: 'Mark as Shipped' },
  { value: 'delivered', label: 'Mark as Delivered' },
  { value: 'hold', label: 'Place on Hold' },
]

export default function OrderFulfillmentForm({
  lifecycleStage,
  trackingNumber,
  internalNotes,
  onLifecycleChange,
  onTrackingChange,
  onNotesChange,
}: OrderFulfillmentFormProps) {
  return (
    <section className="flex flex-col gap-1.5 pb-2">
      <div className="flex items-center justify-between pb-1 border-b border-surface-container">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Section 04 • Fulfillment Status & Workflow
        </span>
      </div>
      <div className="flex flex-col gap-1 pt-1">
        <div className="flex flex-col gap-1">
          <label className="font-label-md text-label-md text-on-surface font-medium">
            Order Lifecycle Stage
          </label>
          <div className="relative">
            <select
              value={lifecycleStage}
              onChange={(e) => onLifecycleChange(e.target.value)}
              className="w-full h-10 px-3 pr-8 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all cursor-pointer"
            >
              {LIFECYCLE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span
              className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none text-[18px]"
            >
              unfold_more
            </span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <label className="font-label-md text-label-md text-on-surface font-medium flex items-center justify-between">
            <span>Carrier Tracking Number</span>
            <span className="font-code-sm text-code-sm text-secondary">
              Optional until dispatched
            </span>
          </label>
          <input
            value={trackingNumber}
            onChange={(e) => onTrackingChange(e.target.value)}
            placeholder="e.g. DHL-003404342890"
            className="h-10 px-3 rounded-lg bg-surface-container-low text-primary font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all"
            type="text"
          />
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label className="font-label-md text-label-md text-on-surface font-medium">
              Atelier Internal Notes
            </label>
            <span className="font-code-sm text-code-sm text-secondary">
              Staff only
            </span>
          </div>
          <textarea
            value={internalNotes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="Internal notes..."
            rows={2}
            className="p-2 rounded-lg bg-surface-container-low text-primary font-body-md text-body-md placeholder-secondary focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all resize-none"
          />
        </div>
      </div>
    </section>
  )
}
