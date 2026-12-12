import { createPortal } from 'react-dom'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import {
  Archive,
  Edit,
  ShoppingBag,
  Trash2,
  View,
} from 'lucide-react'

type RowAction =
  | 'view'
  | 'edit'
  | 'inventory'
  | 'archive'
  | 'permanent-delete'

const ACTION_LABELS: Record<RowAction, string> = {
  view: 'View Details',
  edit: 'Edit Product',
  inventory: 'Manage Inventory',
  archive: 'Archive / Delete',
  'permanent-delete': 'Permanently Delete',
}

const ACTION_ICONS: Record<RowAction, React.ComponentType<{ className?: string }>> =
  {
    view: View,
    edit: Edit,
    inventory: ShoppingBag,
    archive: Archive,
    'permanent-delete': Trash2,
  }

interface ProductRowActionsProps {
  status: 'active' | 'draft' | 'archived'
  isOpen: boolean
  onAction: (action: RowAction) => void
  onClose: () => void
}

const MENU_WIDTH = 176 // w-44 = 11rem
const MENU_MARGIN = 4 // mt-1 = 0.25rem
const VIEWPORT_MARGIN = 8
const MENU_VERTICAL_PADDING = 8 // py-1
const MENU_ITEM_HEIGHT = 32 // py-1.5 + text line

export default function ProductRowActions({
  status,
  isOpen,
  onAction,
  onClose,
}: ProductRowActionsProps) {
  const actions: RowAction[] = [
    'view',
    'edit',
    'inventory',
    'archive',
    'permanent-delete',
  ]
  const archiveLabel =
    status === 'archived' ? 'Restore Product' : 'Archive / Delete'
  const anchorRef = useRef<HTMLSpanElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null)

  useLayoutEffect(() => {
    if (!isOpen) return
    const updatePosition = () => {
      const anchor = anchorRef.current
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const menuHeight = MENU_VERTICAL_PADDING * 2 + actions.length * MENU_ITEM_HEIGHT
      let top = rect.bottom + MENU_MARGIN
      if (top + menuHeight > window.innerHeight - VIEWPORT_MARGIN) {
        top = rect.top - menuHeight - MENU_MARGIN
      }
      top = Math.max(VIEWPORT_MARGIN, top)
      const left = Math.max(
        VIEWPORT_MARGIN,
        Math.min(
          rect.right - MENU_WIDTH,
          window.innerWidth - MENU_WIDTH - VIEWPORT_MARGIN,
        ),
      )
      setPosition({ top, left })
    }
    updatePosition()
    window.addEventListener('scroll', updatePosition, true)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('scroll', updatePosition, true)
      window.removeEventListener('resize', updatePosition)
    }
  }, [isOpen, actions.length])

  useEffect(() => {
    if (!isOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      const anchor = anchorRef.current
      if (!anchor) return
      const triggerWrapper = anchor.parentElement
      if (triggerWrapper?.contains(event.target as Node)) return
      if (menuRef.current?.contains(event.target as Node)) return
      onClose()
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  return (
    <>
      <span
        ref={anchorRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />
      {createPortal(
        <div
          ref={menuRef}
          className="fixed z-50 flex w-44 flex-col rounded-xl bg-surface-container-lowest py-1 text-left shadow-xl"
          style={{ top: position?.top ?? 0, left: position?.left ?? 0 }}
        >
          {actions.map((action) => {
            const Icon = ACTION_ICONS[action]
            const disabled = action === 'archive' && status === 'archived'
            return (
              <button
                key={action}
                onClick={(e) => {
                  e.stopPropagation()
                  onAction(action)
                  onClose()
                }}
                disabled={disabled}
                className={cn(
                  'flex items-center gap-2 w-full px-3 py-1.5 text-left text-body-sm font-body-sm transition-colors',
                  disabled
                    ? 'text-secondary/50 cursor-not-allowed hover:bg-transparent'
                    : 'text-on-surface hover:bg-surface-container-low',
                )}
              >
                <Icon className="text-[16px] text-secondary" />
                <span>
                  {action === 'archive' ? archiveLabel : ACTION_LABELS[action]}
                </span>
              </button>
            )
          })}
        </div>,
        document.body,
      )}
    </>
  )
}