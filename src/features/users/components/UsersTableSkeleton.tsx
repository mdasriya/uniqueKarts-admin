import { Skeleton } from '@/components/ui/skeleton'

const ROW_COUNT = 6

/** Mirrors ProductsTableSkeleton: real column headers + per-cell blocks. */
export default function UsersTableSkeleton() {
  return (
    <div className="overflow-x-auto w-full" role="status" aria-label="Loading users">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low text-secondary">
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Customer
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Email
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Phone
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Role
            </th>
            <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
              Joined Date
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
                <div className="flex items-center gap-3">
                  <Skeleton className="w-9 h-9 rounded-full shrink-0" />
                  <div className="flex flex-col gap-1.5">
                    <Skeleton className="h-4 w-32" />
                    <Skeleton className="h-3 w-20" />
                  </div>
                </div>
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <Skeleton className="h-4 w-44" />
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <Skeleton className="h-4 w-28" />
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <Skeleton className="h-6 w-20 rounded-full" />
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <Skeleton className="h-4 w-24" />
              </td>
              <td className="py-3.5 px-4 whitespace-nowrap">
                <Skeleton className="h-6 w-20 rounded-full" />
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
