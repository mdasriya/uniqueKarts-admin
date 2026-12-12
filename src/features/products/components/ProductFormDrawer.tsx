import { useEffect } from 'react'
import { X } from 'lucide-react'
import type {
  BackendProductDetail,
  ProductCreateInput,
} from '@/features/products/types/product.types'
import { cn } from '@/lib/utils'
import ProductForm from '@/features/products/components/ProductForm'

interface CategoryOption {
  id: string
  name: string
  slug: string
}

interface ProductFormDrawerProps {
  open: boolean
  onClose: () => void
  onSave: (values: ProductCreateInput) => void
  editingProduct?: BackendProductDetail | null
  availableCategories: CategoryOption[]
  fieldErrors?: Record<string, string>
  generalError?: string | null
}

export default function ProductFormDrawer({
  open,
  onClose,
  onSave,
  editingProduct,
  availableCategories = [],
  fieldErrors = {},
  generalError = null,
}: ProductFormDrawerProps) {
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  if (!open) return null

  return (
    <div>
      {/* Backdrop: fixed to the viewport so it covers the sidebar, main content,
          header, and every other background element. z-50 places it above the
          application layer (sidebar z-50/auto, header z-40) so the entire
          background is dimmed, including the left sidebar. */}
      <div
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
        className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
        aria-hidden="true"
      />
      {/* Drawer: z-60 places it above the backdrop. */}
      <div
        className={cn(
          'fixed top-0 right-0 z-60 h-full w-[680px] max-w-[94vw] bg-surface text-on-surface shadow-2xl border-l border-outline-variant flex flex-col overflow-hidden',
          open ? 'translate-x-0' : 'translate-x-full',
          'transition-transform duration-300 ease-in-out',
        )}
      >
        {/* Fixed Header */}
        <div className="px-6 py-5 border-b border-outline-variant/60 flex-shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-col gap-1.5 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-[10px] tracking-widest uppercase px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-semibold">
                  New Record • Catalog Entry
                </span>
                <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                <span className="font-code-sm text-[11px] text-secondary">
                  uniquekarts-admin
                </span>
              </div>
              <h2 className="font-headline-lg text-[24px] leading-tight text-on-surface mt-1">
                {editingProduct ? 'Edit Product' : 'Add Product'}
              </h2>
              <p className="font-body-sm text-body-sm text-secondary">
                {editingProduct
                  ? 'Modify product details, variants, images, and attributes.'
                  : 'Add a new product to your store catalog.'}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-secondary hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer shrink-0"
              aria-label="Close drawer"
            >
              <X className="text-[20px]" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <ProductForm
          editingProduct={editingProduct}
          availableCategories={availableCategories}
          fieldErrors={fieldErrors}
          generalError={generalError}
          onSave={onSave}
          onClose={onClose}
        />
      </div>
    </div>
  )
}
