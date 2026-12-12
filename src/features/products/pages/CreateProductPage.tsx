import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useNavigate, useParams } from 'react-router'
import type { ProductCreateInput } from '@/features/products/types/product.types'
import ProductForm from '@/features/products/components/ProductForm'
import { productService } from '@/features/products/services/productService'
import { categoryService } from '@/features/categories/services/categoryService'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

interface CategoryOption {
  id: string
  name: string
  slug: string
}

type ProductFormMode = 'create' | 'edit'

export default function ProductFormPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const mode: ProductFormMode = id ? 'edit' : 'create'
  const productId = id ?? ''

  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [editingProduct, setEditingProduct] = useState<
    Awaited<ReturnType<typeof productService.getProduct>> | null
  >(null)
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
      setCategories([])
    }
  }, [])

  const fetchProduct = useCallback(async (pid: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const detail = await productService.getProduct(pid)
      setEditingProduct(detail)
    } catch (err) {
      setEditingProduct(null)
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to load product. It may not exist or has been removed.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  // Reset form state when switching between different product IDs.
  useEffect(() => {
    if (mode === 'edit' && productId) {
      fetchProduct(productId)
    } else {
      setEditingProduct(null)
      setError(null)
    }
  }, [mode, productId, fetchProduct])

  const handleSave = async (values: ProductCreateInput) => {
    setFieldErrors({})
    setGeneralError(null)
    setError(null)
    try {
      if (mode === 'create') {
        await productService.createProduct(values)
      } else {
        await productService.updateProduct(productId, values)
      }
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

      const message = err instanceof Error ? err.message : 'Failed to save product'
      setError(message)
      setGeneralError(message)
    }
  }

  const handleClose = () => {
    navigate('/products')
  }

  const isEditMode = mode === 'edit'

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <Card className="border-outline-variant overflow-hidden">
            <CardHeader className="px-6 py-4 border-b border-outline-variant/60">
              <CardTitle className="text-[24px] leading-tight text-on-surface mt-2 flex items-center gap-2">
                <ArrowLeft className="w-4 h-4 text-secondary" />
                <span className="cursor-pointer hover:text-on-surface transition-colors" onClick={handleClose}>
                  Products
                </span>
                <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                {isEditMode ? 'Edit Product' : 'Create Product'}
              </CardTitle>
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

      {isLoading && editingProduct === null && (
        <div className="flex min-h-[400px] items-center justify-center">
          <span className="font-body-sm text-body-sm text-secondary">Loading product…</span>
        </div>
      )}

      {error && editingProduct === null && (
        <div className="rounded-md bg-error/10 px-4 py-3 text-sm text-error border border-error/20 mb-4 flex items-center gap-2">
          <span className="font-body-sm text-body-sm text-error">{error}</span>
        </div>
      )}

      {(!isLoading || editingProduct !== null) && (
        <ProductForm
          editingProduct={editingProduct}
          availableCategories={categories}
          fieldErrors={fieldErrors}
          generalError={generalError}
          onSave={handleSave}
          onClose={handleClose}
        />
      )}
    </div>
  )
}
