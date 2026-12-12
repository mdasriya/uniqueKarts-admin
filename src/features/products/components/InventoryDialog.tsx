import React from 'react'
import { Minus, Plus, X } from 'lucide-react'
import type { Product } from '@/features/products/types/product.types'

interface InventoryDialogProps {
  open: boolean
  onClose: () => void
  product: Product | null
  onUpdateStock: (stock: number) => void
}

export default function InventoryDialog({
  open,
  onClose,
  product,
  onUpdateStock,
}: InventoryDialogProps) {
  const [adjustment, setAdjustment] = React.useState('')

  if (!open || !product) return null

  const applyAdjustment = (delta: number) => {
    const next = Math.max(0, product.stock + delta)
    onUpdateStock(next)
    onClose()
  }

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
      />
      <div className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[440px] max-w-[92%] bg-surface-container-lowest rounded-lg border border-outline-variant shadow-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Manage Inventory
            </span>
            <span className="font-headline-md text-headline-sm text-on-surface mt-0.5 block">
              {product.name}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
            aria-label="Close dialog"
          >
            <X className="text-[16px]" />
          </button>
        </div>
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Current Stock
            </span>
            <span className="font-headline-md text-[16px] text-on-surface">
              {product.stock} units
            </span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Adjustment (+/-)
            </span>
            <input
              value={adjustment}
              onChange={(e) => setAdjustment(e.target.value.replace(/[^0-9-]/g, ''))}
              placeholder="0"
              className="h-9 rounded bg-surface-container-low border border-outline-variant pl-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => applyAdjustment(-1)}
              className="px-3 py-1.5 rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-medium"
              type="button"
            >
              <Minus className="text-[14px]" /> −1
            </button>
            <button
              onClick={() => applyAdjustment(1)}
              className="px-3 py-1.5 rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-medium"
              type="button"
            >
              <Plus className="text-[14px]" /> +1
            </button>
            <button
              onClick={() => {
                const val = parseInt(adjustment, 10)
                if (!isNaN(val)) {
                  applyAdjustment(val)
                }
              }}
              className="px-4 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors font-body-sm text-body-sm font-medium"
              type="button"
            >
              Apply
            </button>
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-surface-container-low text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </>
  )
}
