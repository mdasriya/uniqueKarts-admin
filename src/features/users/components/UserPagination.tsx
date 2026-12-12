import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface UserPaginationProps {
  totalCount: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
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

  const canPrev = page > 1
  const canNext = page < totalPages

  return (
    <div className="bg-surface-container-low px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-secondary font-body-sm text-body-sm">
      <div className="flex items-center gap-4 flex-wrap">
        <span>
          Showing <span className="text-on-surface font-medium">{start}</span>{' – '}
          <span className="text-on-surface font-medium">{end}</span> of{' '}
          <span className="text-on-surface font-medium">{totalCount}</span>
          customers
        </span>
        <div className="h-3 w-px bg-surface-container-high hidden sm:block"></div>
        <div className="flex items-center gap-1.5">
          <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
            Rows:
          </span>
          <div className="relative">
            <select
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="appearance-none pl-2 pr-6 py-1 rounded bg-surface-container-lowest text-on-surface font-code-sm text-code-sm focus:outline-none cursor-pointer"
            >
              <option value="8">8</option>
              <option value="16">16</option>
              <option value="32">32</option>
              <option value="50">50</option>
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
            'p-1.5 rounded text-outline-variant hover:text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:pointer-events-none transition-colors',
            'title="Previous Page"',
          )}
          type="button"
        >
          <ChevronLeft className="text-[18px]" />
        </button>
        <div className="flex items-center gap-1">
          <button
            key={1}
            onClick={() => onPageChange(1)}
            className={cn(
              'w-8 h-8 rounded-md bg-primary-container text-on-primary font-body-sm text-body-sm font-medium flex items-center justify-center shadow-sm',
            )}
            type="button"
          >
            1
          </button>
          {totalPages > 3 && page > 3 && (
            <span className="w-6 text-center text-secondary font-code-sm text-code-sm">…</span>
          )}
          <button
            key={2}
            onClick={() => onPageChange(2)}
            className={cn(
              'w-8 h-8 rounded-md text-on-surface hover:bg-surface-container font-body-sm text-body-sm transition-colors flex items-center justify-center',
              page === 2 ? 'bg-primary-container text-on-primary' : '',
            )}
            type="button"
          >
            2
          </button>
          <button
            key={3}
            onClick={() => onPageChange(3)}
            className={cn(
              'w-8 h-8 rounded-md text-on-surface hover:bg-surface-container font-body-sm text-body-sm transition-colors flex items-center justify-center',
              page === 3 ? 'bg-primary-container text-on-primary' : '',
            )}
            type="button"
          >
            3
          </button>
          {totalPages > 3 && page < totalPages - 2 && (
            <span className="w-6 text-center text-secondary font-code-sm text-code-sm">…</span>
          )}
          <button
            key={totalPages}
            onClick={() => onPageChange(totalPages)}
            className={cn(
              'w-8 h-8 rounded-md text-on-surface hover:bg-surface-container font-body-sm text-body-sm transition-colors flex items-center justify-center',
              page === totalPages ? 'bg-primary-container text-on-primary' : '',
            )}
            type="button"
          >
            {totalPages}
          </button>
        </div>
        <button
          disabled={!canNext}
          onClick={() => onPageChange(page + 1)}
          className={cn(
            'p-1.5 rounded text-secondary hover:text-on-surface hover:bg-surface-container disabled:opacity-40 disabled:pointer-events-none transition-colors',
          )}
          type="button"
        >
          <ChevronRight className="text-[18px]" />
        </button>
      </div>
    </div>
  )
}
