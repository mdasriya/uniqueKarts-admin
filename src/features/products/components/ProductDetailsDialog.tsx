import { X } from 'lucide-react'
import type { Product } from '@/features/products/types/product.types'

interface ProductDetailsDialogProps {
  open: boolean
  onClose: () => void
  product: Product | null
}

export default function ProductDetailsDialog({
  open,
  onClose,
  product,
}: ProductDetailsDialogProps) {
  if (!open || !product) return null

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
      />
      <div className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[560px] max-w-[92%] bg-surface-container-lowest rounded-lg border border-outline-variant shadow-2xl p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Product Details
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
          <div className="flex items-center gap-4">
            <div className="w-24 h-24 rounded-lg overflow-hidden bg-surface-container-high shadow-inner shrink-0">
              {product.imageUrl?.trim() ? (
                <img
                  src={product.imageUrl}
                  alt=""
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    ;(e.target as HTMLImageElement).src = 'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22 viewBox=%220 0 200 200%22><rect fill=%22%23efeeec%22 width=%22200%22 height=%22200%22/><text fill=%22%23615e59%22 font-size=%2214%22 x=%2250%22 y=%22100%22 text-anchor=%22middle%22>Image</text></svg>'
                  }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[10px] text-secondary bg-surface-container-low">
                  No image
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-code-sm text-code-sm text-secondary uppercase tracking-wider">
                SKU: {product.sku}
              </span>
              <span className="font-headline-md text-[16px] text-on-surface">
                €{product.price.toFixed(2)}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex flex-col gap-0.5">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Category
              </span>
              <span className="text-on-surface">{product.category}</span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Status
              </span>
              <span className="text-on-surface capitalize">
                {product.status}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Stock
              </span>
              <span className="text-on-surface">
                {product.stock} units
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Last Updated
              </span>
              <span className="text-on-surface">{product.lastUpdated}</span>
            </div>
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
