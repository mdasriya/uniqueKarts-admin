import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface CategoryPaginationProps {
  totalCount: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

/**
 * Build the list of page numbers to render, inserting ellipsis markers
 * when the range is too large. Never emits a page number greater than
 * totalPages, so redundant/duplicate controls cannot appear.
 */
function buildPageList(current: number, total: number): Array<number | '…'> {
  if (total <= 0) return []
  if (total === 1) return [1]
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const pages: Array<number | '…'> = [1]
  const left = Math.max(2, current - 1)
  const right = Math.min(total - 1, current + 1)

  if (left > 2) pages.push('…')
  for (let i = left; i <= right; i += 1) pages.push(i)
  if (right < total - 1) pages.push('…')
  pages.push(total)

  return pages
}

export default function CategoryPagination({
  totalCount,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: CategoryPaginationProps) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  const currentPage = Math.min(Math.max(1, page), totalPages)
  const start = totalCount === 0 ? 0 : (currentPage - 1) * pageSize + 1
  const end = Math.min(currentPage * pageSize, totalCount)

  const canPrev = currentPage > 1
  const canNext = currentPage < totalPages
  const pageList = buildPageList(currentPage, totalPages)

  return (
    <div className="px-4 py-3 bg-surface-container-low flex flex-col sm:flex-row items-center justify-between gap-3 font-body-sm text-body-sm text-secondary">
      <div className="flex items-center gap-4 flex-wrap">
        <span>
          Showing <span className="text-on-surface font-medium">{start}</span>{' – '}
          <span className="text-on-surface font-medium">{end}</span> of{' '}
          <span className="text-on-surface font-medium">{totalCount}</span> categories
        </span>
        <span className="text-secondary/50">•</span>
        <div className="flex items-center gap-1">
          <span>Rows per page:</span>
          <select
            value={pageSize}
            onChange={(e) => onPageSizeChange(Number(e.target.value))}
            className="bg-transparent text-on-surface font-medium cursor-pointer focus:outline-none"
          >
            <option value="8">8</option>
            <option value="16">16</option>
            <option value="24">24</option>
            <option value="48">48</option>
          </select>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <button
          disabled={!canPrev}
          onClick={() => onPageChange(currentPage - 1)}
          aria-label="Previous page"
          className={cn(
            'p-1.5 rounded hover:bg-surface-container-high text-secondary hover:text-on-surface disabled:opacity-30 disabled:pointer-events-none transition-colors',
          )}
          type="button"
        >
          <ChevronLeft className="text-[18px]" />
        </button>
        <div className="flex items-center gap-1">
          {pageList.map((item, index) =>
            item === '…' ? (
              <span
                key={`ellipsis-${index}`}
                className="w-7 h-7 flex items-center justify-center text-secondary"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                onClick={() => onPageChange(item)}
                aria-current={currentPage === item ? 'page' : undefined}
                className={cn(
                  'w-7 h-7 rounded font-medium flex items-center justify-center transition-colors',
                  currentPage === item
                    ? 'bg-primary text-on-primary'
                    : 'text-on-surface hover:bg-surface-container-high',
                )}
                type="button"
              >
                {item}
              </button>
            ),
          )}
        </div>
        <button
          disabled={!canNext}
          onClick={() => onPageChange(currentPage + 1)}
          aria-label="Next page"
          className={cn(
            'p-1.5 rounded hover:bg-surface-container-high text-secondary hover:text-on-surface disabled:opacity-30 disabled:pointer-events-none transition-colors',
          )}
          type="button"
        >
          <ChevronRight className="text-[18px]" />
        </button>
      </div>
    </div>
  )
}