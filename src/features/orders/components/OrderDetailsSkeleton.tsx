import { Skeleton } from '@/components/ui/skeleton'

/** Drawer body skeleton mirroring the real sections (customer, items, payment, status). */
export default function OrderDetailsSkeleton() {
  return (
    <div className="flex flex-col gap-3" role="status" aria-label="Loading order details">
      {/* Customer & Delivery */}
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-40" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
          <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className="w-9 h-9 rounded-full shrink-0" />
              <div className="flex flex-col gap-1.5 flex-1">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            </div>
            <Skeleton className="h-3 w-1/2" />
          </div>
          <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-1.5">
            <Skeleton className="h-4 w-28" />
            <Skeleton className="h-3 w-4/5" />
            <Skeleton className="h-3 w-3/5" />
          </div>
        </div>
      </div>
      {/* Line Items */}
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-36" />
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="p-1.5 rounded-xl bg-surface-container-low flex items-center gap-2">
            <Skeleton className="w-12 h-12 rounded-lg shrink-0" />
            <div className="flex flex-col gap-1.5 flex-1">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
      {/* Payment Summary */}
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-44" />
        <div className="p-2 rounded-xl bg-surface-container-low flex flex-col gap-2">
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-5 w-2/5" />
        </div>
      </div>
    </div>
  )
}
