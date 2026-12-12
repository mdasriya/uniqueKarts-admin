import React from 'react'
import { X } from 'lucide-react'
import type { Product, ProductStatus, ProductUpdateInput } from '@/features/products/types/product.types'
import { productService } from '@/features/products/services/productService'

interface ProductEditDrawerProps {
  open: boolean
  onClose: () => void
  product: Product | null
}

const CATEGORIES = ['Earrings', 'Frames', 'Fine Ceramics', 'Wool Textiles']
const STATUSES = ['active', 'draft', 'archived'] as const

export default function ProductEditDrawer({
  open,
  onClose,
  product,
}: ProductEditDrawerProps) {
  const isNew = !product
  const defaults = {
    name: '',
    sku: '',
    category: 'Earrings',
    price: '',
    stock: '',
    status: 'active' as const,
  }
  const current = product ?? ({ ...defaults, id: 'new' } as unknown as Product)

  const [form, setForm] = React.useState({
    name: current.name,
    sku: current.sku,
    category: current.category,
    price: current.price ? String(current.price) : '',
    stock: current.stock ? String(current.stock) : '',
    status: current.status,
  })

  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  if (!open) return null

  const handleSave = async () => {
    if (!product) return
    setIsLoading(true)
    setError(null)
    try {
      const updateData: ProductUpdateInput = {
        name: form.name,
        status: form.status as ProductStatus,
      }
      await productService.updateProduct(product.id, updateData)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save product')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm"
      />
      <div className="fixed top-0 right-0 z-50 h-full w-full max-w-[460px] bg-surface-container-lowest border-l border-outline-variant shadow-2xl flex flex-col">
        <div className="px-6 py-4 flex items-center justify-between border-b border-outline-variant bg-surface-container-low">
          <div>
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              {isNew ? 'Add Product' : 'Edit Product'}
            </span>
            <span className="font-headline-md text-headline-sm text-on-surface mt-0.5 block">
              {isNew ? 'New product' : current.name}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
            aria-label="Close drawer"
          >
            <X className="text-[16px]" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Product Name
              </label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="h-9 rounded bg-surface-container-low border border-outline-variant px-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                SKU
              </label>
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                className="h-9 rounded bg-surface-container-low border border-outline-variant px-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5 mt-4">
            <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Category
            </label>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="h-9 rounded bg-surface-container-low border border-outline-variant pl-3 pr-8 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer appearance-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Price (€)
              </label>
              <input
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                type="number"
                className="h-9 rounded bg-surface-container-low border border-outline-variant px-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Stock
              </label>
              <input
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                type="number"
                className="h-9 rounded bg-surface-container-low border border-outline-variant px-3 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>
          <div className="flex flex-col gap-1.5 mt-4">
            <label className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Status
            </label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: (e.target.value as ProductStatus) })
              }
              className="h-9 rounded bg-surface-container-low border border-outline-variant pl-3 pr-8 font-body-sm text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer appearance-none"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
          </div>
        </div>
        {error && (
          <div className="px-6 py-2 rounded-md bg-error/10 border border-error/20 text-sm text-error">
            {error}
          </div>
        )}
        <div className="px-6 py-3 border-t border-outline-variant bg-surface-container-low flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-medium"
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isLoading}
            className="px-4 py-1.5 rounded-lg bg-primary text-on-primary hover:bg-primary/90 transition-colors font-body-sm text-body-sm font-medium"
            type="button"
          >
            {isLoading ? 'Saving…' : isNew ? 'Create Product' : 'Save Changes'}
          </button>
        </div>
      </div>
    </>
  )
}

