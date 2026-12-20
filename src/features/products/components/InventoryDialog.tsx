import { useCallback, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import type {
  BackendVariant,
  Product,
} from '@/features/products/types/product.types'
import { productService } from '@/features/products/services/productService'
import { getErrorMessage, notify } from '@/lib/notify'

interface InventoryDialogProps {
  open: boolean
  onClose: () => void
  product: Product | null
  /** Called after a successful adjustment so the page can refetch. */
  onAdjusted?: () => void | Promise<void>
}

/**
 * Per-variant stock adjustments backed by
 * POST /admin/products/{id}/variants/{variantId}/stock-adjustments.
 * The backend locks the variant row and writes an audit movement;
 * adjustments that would drive stock negative are rejected.
 */
export default function InventoryDialog({
  open,
  onClose,
  product,
  onAdjusted,
}: InventoryDialogProps) {
  const [variants, setVariants] = useState<BackendVariant[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [deltas, setDeltas] = useState<Record<string, string>>({})
  const [reason, setReason] = useState('')
  const [applyingId, setApplyingId] = useState<string | null>(null)
  const [rowError, setRowError] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!product) return
    setIsLoading(true)
    setLoadError(null)
    try {
      const detail = await productService.getProduct(product.id)
      setVariants(detail.variants ?? [])
    } catch (err) {
      setLoadError(getErrorMessage(err, 'Failed to load variants'))
      setVariants([])
    } finally {
      setIsLoading(false)
    }
  }, [product])

  useEffect(() => {
    if (open && product) {
      void load()
    }
  }, [open, product, load])

  if (!open || !product) return null

  const applyAdjustment = async (variant: BackendVariant) => {
    const delta = parseInt(deltas[variant.id] ?? '', 10)
    if (Number.isNaN(delta) || delta === 0) {
      setRowError('Enter a non-zero adjustment for each variant.')
      return
    }
    setApplyingId(variant.id)
    setRowError(null)
    try {
      const result = await productService.adjustVariantStock(
        product.id,
        variant.id,
        { delta, reason: reason.trim() || null },
      )
      setVariants((prev) =>
        prev.map((v) =>
          v.id === variant.id ? { ...v, stock_quantity: result.stock_after } : v,
        ),
      )
      setDeltas((prev) => ({ ...prev, [variant.id]: '' }))
      notify.success(
        `${result.sku}: ${result.stock_before} → ${result.stock_after}`,
      )
      await onAdjusted?.()
    } catch (err) {
      setRowError(getErrorMessage(err, 'Failed to adjust stock'))
    } finally {
      setApplyingId(null)
    }
  }

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
      />
      <div className="fixed top-1/2 left-1/2 z-50 flex max-h-[90vh] w-[560px] max-w-[92%] -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-y-auto rounded-lg border border-outline-variant bg-surface-container-lowest p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Manage Inventory
            </span>
            <span className="mt-0.5 block font-headline-md text-headline-sm text-on-surface">
              {product.name}
            </span>
          </div>
          <button
            onClick={onClose}
            className="rounded p-1 text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface"
            aria-label="Close dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="inventory-reason"
            className="font-label-sm text-label-sm uppercase tracking-wider text-secondary"
          >
            Reason (optional, applied to all adjustments)
          </label>
          <input
            id="inventory-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            maxLength={255}
            placeholder="e.g. Restock received, damaged units"
            className="h-9 rounded border border-outline-variant bg-surface-container-low px-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {rowError && (
          <p className="text-sm font-medium text-error">{rowError}</p>
        )}

        {isLoading ? (
          <p className="py-6 text-center text-sm text-secondary">
            Loading variants…
          </p>
        ) : loadError ? (
          <p className="text-sm font-medium text-error">{loadError}</p>
        ) : variants.length === 0 ? (
          <p className="py-6 text-center text-sm text-secondary">
            This product has no variants to adjust.
          </p>
        ) : (
          <ul className="divide-y divide-outline-variant">
            {variants.map((variant) => (
              <li key={variant.id} className="flex items-center gap-2 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-on-surface">
                    {variant.title ?? variant.sku}
                  </p>
                  <p className="text-xs text-secondary">
                    {variant.sku} · {variant.stock_quantity} in stock
                    {variant.stock_quantity <= variant.low_stock_threshold &&
                      ' · low'}
                  </p>
                </div>
                <input
                  value={deltas[variant.id] ?? ''}
                  onChange={(e) =>
                    setDeltas((prev) => ({
                      ...prev,
                      [variant.id]: e.target.value.replace(/[^0-9-]/g, ''),
                    }))
                  }
                  placeholder="+/-"
                  aria-label={`Adjustment for ${variant.sku}`}
                  className="h-9 w-20 rounded border border-outline-variant bg-surface-container-low px-2 text-center font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                />
                <button
                  type="button"
                  disabled={applyingId === variant.id}
                  onClick={() => void applyAdjustment(variant)}
                  className="rounded-lg bg-primary px-3 py-1.5 font-body-sm text-body-sm font-medium text-on-primary transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {applyingId === variant.id ? 'Applying…' : 'Apply'}
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="rounded-lg border border-outline-variant px-4 py-1.5 font-body-sm text-body-sm font-medium text-on-surface transition-colors hover:bg-surface-container-high"
            type="button"
          >
            Close
          </button>
        </div>
      </div>
    </>
  )
}
