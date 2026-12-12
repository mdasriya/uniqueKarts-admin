import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface OrderPaginationProps {
  totalCount: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

export default function OrderPagination({
  totalCount,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: OrderPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const start = totalCount === 0 ? 0 : (page - 1) * pageSize + 1
  const end = Math.min(page * pageSize, totalCount)

  const canPrev = page > 1
  const canNext = page < totalPages

  return (
    <div className="bg-surface-container-low px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 font-body-sm text-body-sm text-secondary">
      <div className="flex items-center gap-4 flex-wrap">
        <span>
          Showing <span className="text-on-surface font-medium">{start}</span>{' – '}
          <span className="text-on-surface font-medium">{end}</span> of{' '}
          <span className="text-on-surface font-medium">{totalCount}</span>
          orders
        </span>
        <div className="flex items-center gap-1.5">
          <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary" htmlFor="rowsPerPage">
            Rows:
          </label>
          <div className="relative inline-block">
            <select
              id="rowsPerPage"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="appearance-none pl-2 pr-6 py-1 rounded bg-surface-container-lowest text-on-surface font-code-sm text-code-sm focus:outline-none cursor-pointer"
            >
              <option value="8">8</option>
              <option value="16">16</option>
              <option value="32">32</option>
              <option value="64">64</option>
            </select>
            <span className="material-symbols-outlined absolute right-1.5 top-1/2 -translate-y-1/2 text-secondary text-[14px] pointer-events-none">
              expand_more
            </span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          disabled={!canPrev}
          onClick={() => onPageChange(page - 1)}
          className={cn(
            'w-8 h-8 rounded bg-surface-container-lowest text-secondary hover:text-on-surface hover:bg-surface-container-high flex items-center justify-center transition-colors disabled:opacity-40',
          )}
          type="button"
        >
          <ChevronLeft className="text-[16px]" />
        </button>
        <button
          key={1}
          onClick={() => onPageChange(1)}
          className={cn(
            'w-8 h-8 rounded font-code-sm text-code-sm font-medium flex items-center justify-center transition-colors shadow-sm',
            page === 1
              ? 'bg-primary text-on-primary'
              : 'bg-surface-container-lowest text-on-surface hover:bg-surface-container-high',
          )}
          type="button"
        >
          1
        </button>
        {totalPages > 3 && page > 3 && (
          <span className="px-1 text-secondary font-code-sm text-code-sm">…</span>
        )}
        <button
          key={2}
          onClick={() => onPageChange(2)}
          className={cn(
            'w-8 h-8 rounded font-code-sm text-code-sm flex items-center justify-center transition-colors',
            page === 2
              ? 'bg-primary text-on-primary'
              : 'text-on-surface hover:bg-surface-container-high',
          )}
          type="button"
        >
          2
        </button>
        <button
          key={3}
          onClick={() => onPageChange(3)}
          className={cn(
            'w-8 h-8 rounded font-code-sm text-code-sm flex items-center justify-center transition-colors',
            page === 3
              ? 'bg-primary text-on-primary'
              : 'text-on-surface hover:bg-surface-container-high',
          )}
          type="button"
        >
          3
        </button>
        {totalPages > 3 && page < totalPages - 2 && (
          <span className="px-1 text-secondary font-code-sm text-code-sm">…</span>
        )}
        <button
          key={totalPages}
          onClick={() => onPageChange(totalPages)}
          className={cn(
            'w-8 h-8 rounded font-code-sm text-code-sm flex items-center justify-center transition-colors',
            page === totalPages
              ? 'bg-primary text-on-primary'
              : 'text-on-surface hover:bg-surface-container-high',
          )}
          type="button"
        >
          {totalPages}
        </button>
        <button
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
          className={cn(
            'w-8 h-8 rounded bg-surface-container-lowest text-secondary hover:text-on-surface hover:bg-surface-container-high flex items-center justify-center transition-colors disabled:opacity-40',
          )}
          type="button"
        >
          <ChevronRight className="text-[16px]" />
        </button>
      </div>
    </div>
  )
}
