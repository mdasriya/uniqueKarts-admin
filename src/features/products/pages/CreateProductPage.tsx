import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Plus } from 'lucide-react'
import { useNavigate } from 'react-router'
import type { ProductCreateInput } from '@/features/products/types/product.types'
import ProductForm from '@/features/products/components/ProductForm'
import { productService } from '@/features/products/services/productService'
import { categoryService } from '@/features/categories/services/categoryService'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface CategoryOption {
  id: string
  name: string
  slug: string
}

export default function CreateProductPage() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  const fetchCategories = useCallback(async () => {
    try {
      const all = await categoryService.getActiveCategories()
      setCategories(
        all.map((c) => ({ id: c.id, name: c.name, slug: c.slug })),
      )
    } catch {
      // Non-fatal: category selection falls back to empty options.
      setCategories([])
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const handleSave = async (values: ProductCreateInput) => {
    setIsLoading(true)
    setFieldErrors({})
    setGeneralError(null)
    setError(null)
    try {
      await productService.createProduct(values)
      navigate('/products')
    } catch (err) {
      const status = (err as any)?.status
      const body = (err as any)?.body

      if (status === 422 && body?.errors) {
        const nextFieldErrors: Record<string, string> = {}
        let nextGeneralError = null
        for (const [field, messages] of Object.entries(
          body.errors as Record<string, string[]>,
        )) {
          const msg = Array.isArray(messages) ? messages[0] : String(messages)
          if (field === 'request') {
            nextGeneralError = msg
          } else {
            nextFieldErrors[field] = msg
          }
        }
        setFieldErrors(nextFieldErrors)
        setGeneralError(nextGeneralError || 'Validation failed. Please check the form.')
        return
      }

      const message = err instanceof Error ? err.message : 'Failed to create product'
      setError(message)
      setGeneralError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleClose = () => {
    navigate('/products')
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <Card className="border-outline-variant overflow-hidden">
            <CardHeader className="px-6 py-4 border-b border-outline-variant/60">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-primary" />
                <span className="font-label-sm text-[10px] tracking-widest uppercase px-2 py-0.5 rounded bg-surface-container-high text-on-surface-variant font-semibold">
                  New Record • Catalog Entry
                </span>
              </div>
              <CardTitle className="text-[24px] leading-tight text-on-surface mt-2 flex items-center gap-2">
                <ArrowLeft className="w-4 h-4 text-secondary" />
                <span className="cursor-pointer hover:text-on-surface transition-colors" onClick={handleClose}>
                  Products
                </span>
                <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                Add Product
              </CardTitle>
              <p className="font-body-sm text-body-sm text-secondary mt-1">
                Add a new product to your store catalog.
              </p>
            </CardHeader>
          </Card>
        </div>
        <div className="flex items-end gap-2">
          <Button
            onClick={handleClose}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" /> Back to products
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-error/10 px-4 py-3 text-sm text-error border border-error/20 mb-4">
          {error}
        </div>
      )}

      <ProductForm
        editingProduct={undefined}
        availableCategories={categories}
        fieldErrors={fieldErrors}
        generalError={generalError}
        onSave={handleSave}
        onClose={handleClose}
      />
    </div>
  )
}
