import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProductPaginationProps {
  totalCount: number
  page: number
  page_size: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

export default function ProductPagination({
  totalCount,
  page,
  page_size,
  onPageChange,
  onPageSizeChange,
}: ProductPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / page_size))
  const start = totalCount === 0 ? 0 : (page - 1) * page_size + 1
  const end = Math.min(page * page_size, totalCount)

  const canPrev = page > 1
  const canNext = page < totalPages

  const visiblePages: (number | string)[] = []
  const maxVisible = 5
  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) visiblePages.push(i)
  } else {
    const push = (n: number | string) => visiblePages.push(n)
    let left = Math.max(1, page - 2)
    let right = Math.min(totalPages, page + 2)
    if (left > 1) {
      push(1)
      if (left > 2) push('...')
    }
    for (let i = left; i <= right; i++) push(i)
    if (right < totalPages) {
      if (right < totalPages - 1) push('...')
      push(totalPages)
    }
  }

  return (
    <div className="px-4 py-3.5 bg-surface-container-lowest flex flex-col sm:flex-row items-center justify-between gap-3">
      <div className="flex items-center gap-4 flex-wrap">
        <span className="font-body-sm text-body-sm text-secondary">
          Showing <span className="font-medium text-on-surface">{start}</span>{' – '}
          <span className="font-medium text-on-surface">{end}</span> of{' '}
          <span className="font-medium text-on-surface">{totalCount}</span>
          products
        </span>
        <div className="flex items-center gap-1 text-secondary font-body-sm text-body-sm">
          <span>Rows per page:</span>
          <select
            value={page_size}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="bg-surface-container-low text-on-surface font-code-sm text-code-sm rounded px-2 py-1 focus:outline-none cursor-pointer"
          >
            <option value="12">12</option>
            <option value="20">20</option>
            <option value="50">50</option>
          </select>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          disabled={!canPrev}
          onClick={() => onPageChange(page - 1)}
          className={cn(
            'flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-body-sm font-body-sm transition-colors',
            !canPrev
              ? 'text-secondary opacity-40 cursor-not-allowed'
              : 'text-on-surface hover:bg-surface-container-high',
          )}
          type="button"
        >
          <ChevronLeft className="text-[16px]" />
          <span className="hidden sm:inline">Previous</span>
        </button>
        <div className="flex items-center gap-1 font-body-sm text-body-sm">
          {visiblePages.map((p) => {
            if (p === '...') {
              return (
                <span key="ellipsis" className="w-6 text-center text-secondary">
                  …
                </span>
              )
            }
            const isActive = p === page
            return (
              <button
                key={p}
                onClick={() => onPageChange(p as number)}
                className={cn(
                  'w-8 h-8 rounded-lg flex items-center justify-center transition-colors',
                  isActive
                    ? 'bg-primary-container text-on-primary font-medium'
                    : 'text-on-surface hover:bg-surface-container-high',
                )}
                type="button"
              >
                {p}
              </button>
            )
          })}
        </div>
        <button
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
          className={cn(
            'flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-body-sm font-body-sm transition-colors',
            !canNext
              ? 'text-secondary opacity-40 cursor-not-allowed'
              : 'text-on-surface hover:bg-surface-container-high',
          )}
          type="button"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="text-[16px]" />
        </button>
      </div>
    </div>
  )
}
