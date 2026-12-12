import { X } from 'lucide-react'
import type { Product } from '@/features/products/types/product.types'
import { Button } from '@/components/ui/button'

interface PermanentDeleteDialogProps {
  open: boolean
  onClose: () => void
  product: Product | null
  onConfirm: (id: string) => Promise<void>
  isLoading: boolean
}

export default function PermanentDeleteDialog({
  open,
  onClose,
  product,
  onConfirm,
  isLoading,
}: PermanentDeleteDialogProps) {
  if (!open || !product) return null

  const handleConfirm = async () => {
    await onConfirm(product.id)
  }

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
        aria-hidden="true"
      />
      <div
        className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 w-[560px] max-w-[92%] bg-surface-container-lowest rounded-lg border border-outline-variant shadow-2xl p-6 flex flex-col gap-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="permanent-delete-title"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-error">
              Permanent Delete
            </span>
            <span
              id="permanent-delete-title"
              className="font-headline-md text-headline-sm text-on-surface mt-0.5 block"
            >
              Permanently Delete Product?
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
        <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
          This will permanently delete{" "}
          <span className="font-body-sm text-body-sm text-on-surface font-medium">
            "{product.name}"
          </span>{" "}
          from your product catalog. This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-1">
          <Button
            onClick={onClose}
            variant="outline"
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            variant="destructive"
            disabled={isLoading}
          >
            {isLoading ? 'Deleting…' : 'Permanently Delete'}
          </Button>
        </div>
      </div>
    </>
  )
}
