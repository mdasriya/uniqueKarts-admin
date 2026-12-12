import { Skeleton } from '@/components/ui/skeleton'

const ROW_COUNT = 6

export default function ProductsTableSkeleton() {
  return (
    <div className="overflow-x-auto w-full" role="status" aria-label="Loading products">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low text-secondary">
            <th className="py-3 pl-4 pr-1 w-10" scope="col" />
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Product
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Category
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              SKU
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Stock
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Price
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Status
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Last Updated
            </th>
            <th className="py-3 pl-2 pr-4 text-right font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container font-body-sm text-body-sm text-on-surface">
          {Array.from({ length: ROW_COUNT }).map((_, index) => (
            <tr key={index} className="hover:bg-surface-container-low/50 transition-colors group">
              <td className="py-3.5 pl-4 pr-1">
                <Skeleton className="w-4 h-4 rounded bg-surface-container-high" />
              </td>
              <td className="py-3.5 px-2 min-w-[280px]">
                <div className="flex items-start gap-2">
                  <div className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container-high shadow-inner">
                    <Skeleton className="w-full h-full rounded-none" />
                  </div>
                  <div className="flex flex-col min-w-0 max-w-[240px]">
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="mt-1 h-3 w-1/2" />
                    <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                      <Skeleton className="h-6 w-12 rounded-full px-1.5 py-0.5" />
                      <Skeleton className="h-6 w-14 rounded-full px-1.5 py-0.5" />
                      <Skeleton className="h-6 w-14 rounded-full px-1.5 py-0.5" />
                    </div>
                  </div>
                </div>
              </td>
              <td className="py-3.5 px-2 whitespace-nowrap">
                <Skeleton className="h-6 px-2 py-0.5 rounded-full" />
              </td>
              <td className="py-3.5 px-2 whitespace-nowrap">
                <Skeleton className="h-6 w-14 rounded-full" />
              </td>
              <td className="py-3.5 px-2 whitespace-nowrap">
                <Skeleton className="h-6 w-16 rounded-full" />
              </td>
              <td className="py-3.5 px-2 whitespace-nowrap">
                <Skeleton className="h-6 w-20 rounded-full" />
              </td>
              <td className="py-3.5 px-2 whitespace-nowrap">
                <Skeleton className="h-6 w-16 rounded-full px-2 py-0.5" />
              </td>
              <td className="py-3.5 px-2 whitespace-nowrap">
                <Skeleton className="h-6 w-20 rounded-full" />
              </td>
              <td className="py-3.5 pl-2 pr-4 text-right whitespace-nowrap">
                <Skeleton className="h-6 w-16 rounded-full" />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
