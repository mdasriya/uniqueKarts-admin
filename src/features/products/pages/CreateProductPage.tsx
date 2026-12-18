import { useCallback, useEffect, useState } from 'react'
import { ArrowLeft, Pencil, RefreshCw } from 'lucide-react'
import { useLocation, useNavigate, useParams } from 'react-router'
import type {
  ProductCreateInput,
  ProductStatus,
} from '@/features/products/types/product.types'
import ProductForm from '@/features/products/components/ProductForm'
import { productService } from '@/features/products/services/productService'
import { categoryService } from '@/features/categories/services/categoryService'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { notify } from '@/lib/notify'

interface CategoryOption {
  id: string
  name: string
  slug: string
}

type ProductFormMode = 'create' | 'edit' | 'view'

interface ProductFormPageProps {
  mode?: ProductFormMode
}

const STATUS_BADGE: Record<
  ProductStatus,
  { bg: string; text: string; dot: string; label: string }
> = {
  active: {
    bg: 'bg-secondary-container',
    text: 'text-on-surface',
    dot: 'bg-primary',
    label: 'Active',
  },
  draft: {
    bg: 'bg-surface-container-high',
    text: 'text-on-surface-variant',
    dot: 'bg-secondary',
    label: 'Draft',
  },
  archived: {
    bg: 'bg-surface-container',
    text: 'text-secondary',
    dot: 'bg-outline-variant',
    label: 'Archived',
  },
}

export default function ProductFormPage({ mode: modeProp }: ProductFormPageProps) {
  const navigate = useNavigate()
  const location = useLocation()
  const { id } = useParams<{ id: string }>()
  const isViewRoute = location.pathname.endsWith('/view')
  const mode: ProductFormMode =
    modeProp ?? (isViewRoute ? 'view' : id ? 'edit' : 'create')
  const productId = id ?? ''
  const isViewMode = mode === 'view'
  const isEditMode = mode === 'edit'
  const isAdminPrefixed = location.pathname.startsWith('/admin/products')

  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [editingProduct, setEditingProduct] = useState<
    Awaited<ReturnType<typeof productService.getProduct>> | null
  >(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [errorStatus, setErrorStatus] = useState<number | null>(null)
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
    setErrorStatus(null)
    setEditingProduct(null)
    try {
      const detail = await productService.getProduct(pid)
      setEditingProduct(detail)
    } catch (err) {
      setEditingProduct(null)
      const status = (err as { status?: number })?.status ?? null
      setErrorStatus(status)
      setError(
        status === 404
          ? 'Product not found. It may have been permanently deleted or the ID is invalid.'
          : err instanceof Error
            ? err.message
            : 'Failed to load product. It may not exist or has been removed.',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isViewMode) {
      fetchCategories()
    }
  }, [fetchCategories, isViewMode])

  // Reset form state when switching between different product IDs or modes.
  useEffect(() => {
    if ((isEditMode || isViewMode) && productId) {
      fetchProduct(productId)
    } else {
      setEditingProduct(null)
      setError(null)
      setErrorStatus(null)
    }
  }, [isEditMode, isViewMode, productId, fetchProduct])

  const handleSave = async (values: ProductCreateInput) => {
    if (isViewMode) return
    setFieldErrors({})
    setGeneralError(null)
    setError(null)
    try {
      // Loading -> success toast on the mutation only. The global Toaster
      // lives at the app root, so the success toast survives navigation.
      // Errors stay inline (fieldErrors/generalError below) — no error toast.
      if (mode === 'create') {
        await notify.run(
          productService.createProduct(values),
          { loading: 'Creating product...', success: 'Product created successfully' },
          'product-save',
        )
      } else {
        await notify.run(
          productService.updateProduct(productId, values),
          { loading: 'Updating product...', success: 'Product updated successfully' },
          'product-save',
        )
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

      // Keep the form mounted: `error` is reserved for LOAD failures and
      // unmounts the form, which would discard everything the admin typed.
      const message = err instanceof Error ? err.message : 'Failed to save product'
      setGeneralError(message)
    }
  }

  const handleClose = () => {
    navigate('/products')
  }

  const handleEdit = () => {
    if (!productId) return
    navigate(
      isAdminPrefixed
        ? `/admin/products/${productId}/edit`
        : `/products/${productId}/edit`,
    )
  }

  const viewStatusBadge = editingProduct
    ? STATUS_BADGE[editingProduct.status] ?? STATUS_BADGE.draft
    : null

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full">
      {isViewMode ? (
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-outline-variant/60">
          <div className="space-y-1.5 min-w-0">
            <button
              type="button"
              onClick={handleClose}
              className="inline-flex items-center gap-1.5 font-body-sm text-body-sm text-secondary hover:text-on-surface transition-colors cursor-pointer"
            >
              {/* <ArrowLeft className="w-4 h-4" /> */}
              {/* <span>Back to Products</span> */}
            </button>
            <div className="flex flex-wrap items-start sm:items-center gap-3 min-w-0">
              <div className="min-w-0 flex-1">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary block">
                  Product Details
                </span>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight break-words">
                  {editingProduct
                    ? editingProduct.name
                    : error
                      ? errorStatus === 404
                        ? 'Product Not Found'
                        : 'Unable to Load Product'
                      : 'Loading Product…'}
                </h1>
              </div>
              {viewStatusBadge && (
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-medium shrink-0',
                    viewStatusBadge.bg,
                    viewStatusBadge.text,
                  )}
                >
                  <span className={cn('w-1.5 h-1.5 rounded-full', viewStatusBadge.dot)} />
                  {viewStatusBadge.label}
                </span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Button
              onClick={handleClose}
              variant="outline"
              type="button"
              className="flex items-center gap-2 border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Products
            </Button>
            {editingProduct && (
              <Button
                onClick={handleEdit}
                type="button"
                className="flex items-center gap-2 bg-primary-container text-on-primary hover:bg-primary cursor-pointer"
              >
                <Pencil className="w-4 h-4" />
                Edit Product
              </Button>
            )}
          </div>
        </header>
      ) : (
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
      )}

      {isLoading && editingProduct === null && (
        <div className="flex min-h-[360px] flex-col items-center justify-center gap-3">
          <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <span className="font-body-sm text-body-sm text-secondary">
            Loading product details…
          </span>
        </div>
      )}

      {error && editingProduct === null && (
        <div className="rounded-xl bg-surface-container-lowest border border-outline-variant/70 p-8 flex flex-col items-center justify-center text-center gap-4 max-w-lg mx-auto my-8">
          <div className="space-y-1">
            <p className="font-headline-md text-headline-md text-on-surface">
              {errorStatus === 404 ? 'Product Not Found' : 'Unable to Load Product'}
            </p>
            <p className="font-body-sm text-body-sm text-error">{error}</p>
          </div>
          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              className="border-outline-variant bg-surface-container-lowest text-on-surface hover:bg-surface-container-low cursor-pointer"
            >
              Back to Products
            </Button>
            {errorStatus !== 404 && productId && (
              <Button
                type="button"
                onClick={() => fetchProduct(productId)}
                className="flex items-center gap-2 bg-primary-container text-on-primary hover:bg-primary cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </Button>
            )}
          </div>
        </div>
      )}

      {(!isLoading || editingProduct !== null) &&
        (!isViewMode || editingProduct !== null) &&
        !error && (
          <ProductForm
            mode={mode}
            editingProduct={editingProduct}
            availableCategories={categories}
            fieldErrors={fieldErrors}
            generalError={generalError}
            onSave={isViewMode ? undefined : handleSave}
            onClose={handleClose}
          />
        )}
    </div>
  )
}
