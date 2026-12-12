import { Skeleton } from '@/components/ui/skeleton'

const ROW_COUNT = 6

/** Mirrors ProductsTableSkeleton: real column headers + per-cell blocks. */
export default function OrdersTableSkeleton() {
  return (
    <div className="overflow-x-auto w-full" role="status" aria-label="Loading orders">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low text-secondary">
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Order &amp; Date
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Customer
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Items
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium text-right" scope="col">
              Total Amount
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Payment
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Status
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium text-right" scope="col">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/40 font-body-sm text-body-sm text-on-surface">
          {Array.from({ length: ROW_COUNT }).map((_, index) => (
            <tr key={index} className="hover:bg-surface-container-low/50 transition-colors">
              <td className="py-3.5 px-4">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="mt-1.5 h-3 w-32" />
              </td>
              <td className="py-3.5 px-4">
                <div className="flex items-center gap-2.5">
                  <Skeleton className="w-8 h-8 rounded-full shrink-0" />
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-28" />
                    <Skeleton className="h-3 w-36" />
                  </div>
                </div>
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-1.5">
                    <Skeleton className="w-7 h-7 rounded-full" />
                    <Skeleton className="w-7 h-7 rounded-full" />
                  </div>
                  <Skeleton className="h-4 w-14" />
                </div>
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <Skeleton className="h-4 w-20 ml-auto" />
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <Skeleton className="h-6 w-20 rounded-full" />
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <Skeleton className="h-6 w-24 rounded" />
              </td>
              <td className="py-3.5 px-4 text-right whitespace-nowrap">
                <Skeleton className="h-6 w-8 rounded ml-auto" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
