import {
  ChevronRight,
  MoreHorizontal,
  Trash2,
  X,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { cn } from '@/lib/utils'
import { categoryService } from '@/features/categories/services/categoryService'
import type { Category } from '@/features/categories/types/category.types'

const STATUS_BADGE_CONFIG: Record<
  string,
  { bg: string; text: string; dot: string; label: string }
> = {
  true: {
    bg: 'bg-surface-container font-label-sm text-label-sm text-on-surface',
    text: 'text-on-surface',
    dot: 'bg-primary',
    label: 'Active',
  },
  false: {
    bg: 'bg-surface-container-high font-label-sm text-label-sm text-secondary',
    text: 'text-secondary',
    dot: 'bg-secondary',
    label: 'Inactive',
  },
}

const TYPE_BADGE: Record<
  Category['type'],
  { bg: string; text: string; label: string }
> = {
  parent: {
    bg: 'bg-surface-container-high text-on-surface',
    text: 'text-on-surface',
    label: 'Parent Category',
  },
  subcategory: {
    bg: 'bg-surface-container text-secondary',
    text: 'text-secondary',
    label: 'Subcategory',
  },
}

interface CategoriesTableProps {
  categories: Category[]
  selectedIds: string[]
  onSelect: (id: string, checked: boolean) => void
  onSelectAll: (checked: boolean) => void
  onActivated?: (id: string) => void
  onDeactivated?: (id: string) => void
  onDeleted?: (id: string) => void
  onEdited?: (id: string) => void
}

export default function CategoriesTable({
  categories,
  selectedIds,
  onSelect,
  onSelectAll,
  onActivated,
  onDeactivated,
  onDeleted,
  onEdited,
}: CategoriesTableProps) {
  const isAllSelected =
    categories.length > 0 &&
    categories.every((c) => selectedIds.includes(c.id))

  const [dropdown, setDropdown] = useState<{
    categoryId: string
    categoryName: string
    top: number
    left: number
  } | null>(null)

  const [confirmAction, setConfirmAction] = useState<{
    id: string
    name: string
    action: 'activate' | 'deactivate' | 'delete'
  } | null>(null)

  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null)
  const [toast, setToast] = useState<{
    message: string
    type: 'success' | 'error'
  } | null>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdown && !(e.target as Node).closest?.('[data-dropdown-menu]')) {
        setDropdown(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [dropdown])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDropdown(null)
        setConfirmAction(null)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }, [])

  const handleOpenDropdown = useCallback(
    (category: Category, e: React.MouseEvent) => {
      e.stopPropagation()
      setDropdown({
        categoryId: category.id,
        categoryName: category.name,
        top: e.clientY + 8,
        left: e.clientX - 120,
      })
    },
    []
  )

  const handleConfirmAction = useCallback(async () => {
    if (!confirmAction) return
    const { id, name, action } = confirmAction
    setActionLoadingId(id)

    try {
      if (action === 'activate') {
        await categoryService.updateCategory(id, { is_active: true })
        showToast(`Category "${name}" activated successfully`, 'success')
        onActivated?.(id)
      } else if (action === 'deactivate') {
        await categoryService.updateCategory(id, { is_active: false })
        showToast(`Category "${name}" deactivated successfully`, 'success')
        onDeactivated?.(id)
      } else if (action === 'delete') {
        await categoryService.deleteCategory(id)
        showToast(`Category "${name}" deleted successfully`, 'success')
        onDeleted?.(id)
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Action failed. Please try again.',
        'error'
      )
    } finally {
      setActionLoadingId(null)
      setConfirmAction(null)
    }
  }, [confirmAction, onActivated, onDeactivated, onDeleted, showToast])

  const handleCancelAction = useCallback(() => {
    setConfirmAction(null)
  }, [])

  const handleActivateClick = useCallback(
    (category: Category) => {
      setConfirmAction({ id: category.id, name: category.name, action: 'activate' })
      setDropdown(null)
    },
    []
  )

  const handleDeactivateClick = useCallback(
    (category: Category) => {
      setConfirmAction({ id: category.id, name: category.name, action: 'deactivate' })
      setDropdown(null)
    },
    []
  )

  const handleDeleteClick = useCallback(
    (category: Category) => {
      setConfirmAction({ id: category.id, name: category.name, action: 'delete' })
      setDropdown(null)
    },
    []
  )

  const handleEditClick = useCallback(
    (category: Category) => {
      setDropdown(null)
      onEdited?.(category.id)
    },
    [onEdited]
  )

  return (
    <>
      <div
        className="bg-surface-container-lowest rounded-lg shadow-sm overflow-hidden flex flex-col"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-container-low text-secondary font-label-sm text-label-sm uppercase tracking-wider">
                <th className="py-3 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={(e) => onSelectAll(e.target.checked)}
                    className="w-4 h-4 rounded accent-primary cursor-pointer"
                  />
                </th>
                <th className="py-3 px-4">Category &amp; Slug</th>
                <th className="py-3 px-4">Type / Tier</th>
                <th className="py-3 px-4">Parent Category</th>
                <th className="py-3 px-4">Sort Order</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container font-body-md text-body-md text-on-surface">
              {categories.map((category) => {
                const isSelected = selectedIds.includes(category.id)
                const badge = STATUS_BADGE_CONFIG[String(category.is_active)]
                const typeBadge = TYPE_BADGE[category.type]
                return (
                  <tr
                    key={category.id}
                    className={cn(
                      'hover:bg-surface-container-low/60 transition-colors',
                      category.type === 'subcategory'
                        ? 'bg-surface-container-lowest'
                        : '',
                    )}
                  >
                    <td className="py-3 px-4">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => onSelect(category.id, e.target.checked)}
                        className="w-4 h-4 rounded accent-primary cursor-pointer"
                      />
                    </td>
                    <td className="py-3 px-4">
                      <div
                        className={cn(
                          'flex items-center gap-2',
                          category.type === 'subcategory' ? 'pl-4' : '',
                        )}
                      >
                        {category.type === 'subcategory' && (
                          <ChevronRight
                            className="text-secondary text-[16px]"
                            aria-hidden="true"
                          />
                        )}
                        <div className="relative w-11 h-11 rounded bg-surface-container overflow-hidden flex-shrink-0">
                          {category.image_url?.trim() && (
                            <img
                              src={category.image_url}
                              alt=""
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                ;(e.target as HTMLImageElement).src =
                                  'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22 viewBox=%220 0 200 200%22><rect fill=%22%23efeeec%22 width=%22200%22 height=%22200%22/><text fill=%22%23615e59%22 font-size=%2214%22 x=%2250%22 y=%22100%22 text-anchor=%22middle%22>Image</text></svg>'
                              }}
                            />
                          )}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-body-md text-body-md text-on-surface font-medium">
                            {category.name}
                          </span>
                          <span className="font-code-sm text-code-sm text-secondary font-normal">
                            {category.slug}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className={cn(
                        'font-label-sm text-label-sm uppercase px-2 py-0.5 rounded',
                        typeBadge.bg,
                      )}>
                        {typeBadge.label}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      {category.parentName ? (
                        <span className="font-body-sm text-body-sm text-on-surface font-medium">
                          <span className="text-secondary font-normal">→ </span>{' '}
                          {category.parentName}
                        </span>
                      ) : (
                        <span className="text-secondary font-body-sm text-body-sm">—</span>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-body-sm text-body-sm font-medium text-on-surface">
                        {category.sort_order}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={cn(
                          'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full',
                          badge.bg,
                        )}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                        {badge.label}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => handleOpenDropdown(category, e)}
                        className="p-1 rounded hover:bg-surface-container-high text-secondary hover:text-on-surface transition-colors"
                        type="button"
                        aria-label={`Actions for ${category.name}`}
                      >
                        <MoreHorizontal className="text-[18px]" />
                      </button>
                      {dropdown?.categoryId === category.id && (
                        <div
                          data-dropdown-menu
                          className="fixed z-50 mt-1 w-48 rounded-md border border-outline-variant bg-surface-container-lowest shadow-lg py-1"
                          style={{ top: dropdown.top, left: dropdown.left }}
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleEditClick(category)
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-body-sm text-body-sm text-on-surface hover:bg-surface-container-high transition-colors"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-[18px]">edit</span>
                            <span>Edit</span>
                          </button>
                          {category.is_active ? (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleDeactivateClick(category)
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-body-sm text-body-sm text-on-surface hover:bg-surface-container-high transition-colors"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[18px]">visibility_off</span>
                              <span>Deactivate</span>
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                handleActivateClick(category)
                              }}
                              className="flex w-full items-center gap-2 px-3 py-2 text-body-sm text-body-sm text-on-surface hover:bg-surface-container-high transition-colors"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-[18px]">visibility</span>
                              <span>Activate</span>
                            </button>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              handleDeleteClick(category)
                            }}
                            className="flex w-full items-center gap-2 px-3 py-2 text-body-sm text-body-sm text-error hover:bg-error-container/20 transition-colors"
                            type="button"
                          >
                            <Trash2 className="w-4 h-4" />
                            <span>Delete Category</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {confirmAction && (
        <>
          <div
            onClick={handleCancelAction}
            className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
          />
          <div className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[560px] max-w-[92%] bg-surface-container-lowest rounded-lg border border-outline-variant shadow-2xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                  {confirmAction.action === 'activate'
                    ? 'Activate Category'
                    : confirmAction.action === 'deactivate'
                      ? 'Deactivate Category'
                      : 'Delete Category'}
                </span>
                <span className="font-headline-md text-headline-sm text-on-surface mt-0.5 block">
                  {confirmAction.action === 'activate'
                    ? `Activate "${confirmAction.name}"?`
                    : confirmAction.action === 'deactivate'
                      ? `Deactivate "${confirmAction.name}"?`
                      : `Delete "${confirmAction.name}"?`}
                </span>
              </div>
              <button
                onClick={handleCancelAction}
                className="p-1 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
                aria-label="Close dialog"
              >
                <X className="text-[16px]" />
              </button>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface">
              {confirmAction.action === 'activate'
                ? 'This category will become active and available to customers according to the existing category visibility rules.'
                : confirmAction.action === 'deactivate'
                  ? 'This category will remain in the admin panel but will no longer be available to customers.'
                  : 'This category will be removed from the category list but retained in the database as a soft-deleted record. This action cannot be undone through the normal category interface.'}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={handleCancelAction}
                className="px-4 py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-medium"
                type="button"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmAction}
                disabled={actionLoadingId === confirmAction.id}
                className={cn(
                  'px-4 py-1.5 rounded-lg text-on-error hover:bg-error/90 transition-colors font-body-sm text-body-sm font-medium',
                  confirmAction.action === 'delete' ? 'bg-error' : 'bg-primary',
                )}
                type="button"
              >
                {actionLoadingId === confirmAction.id ? 'Processing…' : (
                  confirmAction.action === 'activate'
                    ? 'Activate'
                    : confirmAction.action === 'deactivate'
                      ? 'Deactivate'
                      : 'Delete Category'
                )}
              </button>
            </div>
          </div>
        </>
      )}

      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg border">
          {toast.type === 'success' ? (
            <div className="w-5 h-5 rounded-full bg-success flex items-center justify-center">
              <span className="text-[10px] text-on-success">✓</span>
            </div>
          ) : (
            <div className="w-5 h-5 rounded-full bg-error flex items-center justify-center">
              <span className="text-[10px] text-on-error">!</span>
            </div>
          )}
          <span className="font-body-sm text-body-sm text-on-surface">
            {toast.message}
          </span>
        </div>
      )}
    </>
  )
}
