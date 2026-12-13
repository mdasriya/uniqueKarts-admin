import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UserPaginationProps {
  totalCount: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

function getPageItems(page: number, totalPages: number): (number | 'ellipsis')[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1)
  }
  const windowPages = [page - 1, page, page + 1].filter(
    (p) => p > 1 && p < totalPages,
  )
  const items: (number | 'ellipsis')[] = [1]
  if (windowPages.length > 0 && windowPages[0] > 2) items.push('ellipsis')
  items.push(...windowPages)
  if (windowPages.length > 0 && windowPages[windowPages.length - 1] < totalPages - 1) {
    items.push('ellipsis')
  }
  items.push(totalPages)
  return items
}

export default function UserPagination({
  totalCount,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: UserPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const start = totalCount === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, totalCount)
  const pageItems = getPageItems(page, totalPages)

  const navButtonClass =
    'w-8 h-8 rounded bg-surface-container-lowest text-secondary hover:text-on-surface hover:bg-surface-container-high flex items-center justify-center transition-colors disabled:opacity-40'

  return (
    <div className="bg-surface-container-low px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-secondary font-body-sm text-body-sm">
      <div className="flex items-center gap-4 flex-wrap">
        <span>
          Showing <span className="text-on-surface font-medium">{start}</span>{' – '}
          <span className="text-on-surface font-medium">{end}</span> of{' '}
          <span className="text-on-surface font-medium">{totalCount.toLocaleString()}</span>{' '}
          users
        </span>
        <div className="h-3 w-px bg-surface-container-high hidden sm:block" />
        <div className="flex items-center gap-1.5">
          <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary" htmlFor="userRowsPerPage">
            Rows:
          </label>
          <div className="relative inline-block">
            <select
              id="userRowsPerPage"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="appearance-none pl-2 pr-6 py-1 rounded bg-surface-container-lowest text-on-surface font-code-sm text-code-sm focus:outline-none cursor-pointer"
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
            <ChevronDown className="absolute right-1.5 top-1/2 -translate-y-1/2 text-secondary text-[14px] pointer-events-none" />
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className={navButtonClass}
          aria-label="Previous page"
          type="button"
        >
          <ChevronLeft className="text-[16px]" />
        </button>
        {pageItems.map((item, idx) =>
          item === 'ellipsis' ? (
            <span key={`ellipsis-${idx}`} className="w-6 text-center text-secondary font-code-sm text-code-sm">
              …
            </span>
          ) : (
            <button
              key={item}
              onClick={() => onPageChange(item)}
              aria-current={item === page ? 'page' : undefined}
              className={cn(
                'w-8 h-8 rounded-md font-body-sm text-body-sm flex items-center justify-center transition-colors',
                item === page
                  ? 'bg-primary-container text-on-primary font-medium shadow-sm'
                  : 'text-on-surface hover:bg-surface-container',
              )}
              type="button"
            >
              {item}
            </button>
          ),
        )}
        <button
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className={navButtonClass}
          aria-label="Next page"
          type="button"
        >
          <ChevronRight className="text-[16px]" />
        </button>
      </div>
    </div>
  )
}
