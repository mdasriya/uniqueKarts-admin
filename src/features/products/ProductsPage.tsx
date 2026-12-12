import {
  useCallback,
  useEffect,
  useState,
} from 'react'
import type {
  BackendProductDetail,
  Product,
  ProductCreateInput,
  SortOption,
} from '@/features/products/types/product.types'
import { productService } from '@/features/products/services/productService'
import { categoryService } from '@/features/categories/services/categoryService'
import ProductsPageHeader from '@/features/products/components/ProductsPageHeader'
import ProductMetrics from '@/features/products/components/ProductMetrics'
import ProductFilters from '@/features/products/components/ProductFilters'
import ProductsTable from '@/features/products/components/ProductsTable'
import ProductsTableSkeleton from '@/features/products/components/ProductsTableSkeleton'
import ProductPagination from '@/features/products/components/ProductPagination'
import ProductDetailsDialog from '@/features/products/components/ProductDetailsDialog'
import ProductFormDrawer from '@/features/products/components/ProductFormDrawer'
import { Package, Store, AlertTriangle, FileEdit } from 'lucide-react'

const INITIAL_FILTERS = {
  search: '',
  category_slug: '',
  status: '',
  is_featured: false,
  is_new_arrival: false,
  is_bestseller: false,
  sort: 'newest' as SortOption,
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [pagination, setPagination] = useState({
    page: 1,
    page_size: 20,
    total_records: 0,
    total_pages: 0,
    has_next: false,
    has_previous: false,
  })
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [openMenuIds, setOpenMenuIds] = useState<Set<string>>(new Set())
  const [detailProduct, setDetailProduct] = useState<Product | null>(null)
  const [editingProduct, setEditingProduct] = useState<BackendProductDetail | null>(
    null
  )
  const [archiveProduct, setArchiveProduct] = useState<Product | null>(null)
  const [isAddProductOpen, setIsAddProductOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [archiveLoading, setArchiveLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)
  const [toast, setToast] = useState<{
    message: string
    type: 'success' | 'error'
  } | null>(null)
  const [categories, setCategories] = useState<Array<{ id: string; name: string; slug: string }>>([])

  const showToast = useCallback((message: string, type: 'success' | 'error') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 4000)
  }, [])

  const closeAllMenus = () => setOpenMenuIds(new Set())

  const fetchProducts = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    setFieldErrors({})
    setGeneralError(null)
    try {
      const response = await productService.listProducts({
        search: filters.search || undefined,
        category_slug: filters.category_slug || undefined,
        status: filters.status || undefined,
        is_featured: filters.is_featured || undefined,
        is_new_arrival: filters.is_new_arrival || undefined,
        is_bestseller: filters.is_bestseller || undefined,
        page,
        page_size: pageSize,
        sort_by: filters.sort,
      })
      setProducts(response.items)
      setPagination(response.pagination)
      return response
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products')
      setProducts([])
      setPagination({
        page: 1,
        page_size: pageSize,
        total_records: 0,
        total_pages: 0,
        has_next: false,
        has_previous: false,
      })
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [filters, page, pageSize])

  useEffect(() => {
    fetchProducts().catch(() => {
      // Error state is already managed inside fetchProducts.
    })
  }, [fetchProducts])

  const fetchCategories = useCallback(async () => {
    try {
      const all = await categoryService.getActiveCategories()
      setCategories(all.map((c) => ({ id: c.id, name: c.name, slug: c.slug })))
    } catch {
      // Non-fatal: category filter/form falls back to empty options.
      setCategories([])
    }
  }, [])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const handleFilterChange = (next: Partial<typeof filters>) => {
    setFilters((prev) => ({ ...prev, ...next }))
    setPage(1)
    closeAllMenus()
  }

  const handleAddProduct = () => {
    setIsAddProductOpen(true)
    setEditingProduct(null)
    setFieldErrors({})
    setGeneralError(null)
    closeAllMenus()
  }

  const handleSaveProduct = async (values: ProductCreateInput) => {
    setIsLoading(true)
    setFieldErrors({})
    setGeneralError(null)
    setError(null)
    try {
      const isNew = editingProduct === null
      if (isNew) {
        await productService.createProduct(values)
      } else {
        await productService.updateProduct(editingProduct.id, values)
      }
      await fetchProducts()
      showToast(
        isNew ? 'Product created successfully' : 'Product updated successfully',
        'success',
      )
      setEditingProduct(null)
      setIsAddProductOpen(false)
    } catch (err) {
      const status = (err as any)?.status
      const body = (err as any)?.body

      // Field-level 422 validation errors from the backend.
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

      const message =
        err instanceof Error ? err.message : 'Failed to save product'
      setError(message)
      // Also surface the error inside the open drawer so the user sees why
      // the save failed without the drawer closing.
      setGeneralError(message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRowAction = async (
    action: 'view' | 'edit' | 'inventory' | 'archive',
    product: Product
  ) => {
    switch (action) {
      case 'view':
        setDetailProduct(product)
        break
      case 'edit': {
        try {
          const detail = await productService.getProduct(product.id)
          setEditingProduct(detail)
          setIsAddProductOpen(true)
          setFieldErrors({})
          setGeneralError(null)
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to load product')
        }
        break
      }
      case 'inventory': {
        try {
          const detail = await productService.getProduct(product.id)
          setEditingProduct(detail)
          setIsAddProductOpen(true)
          setFieldErrors({})
          setGeneralError(null)
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to load product')
        }
        break
      }
      case 'archive':
        setArchiveProduct(product)
        break
    }
  }

  const handleArchiveConfirm = async () => {
    if (!archiveProduct) return
    setArchiveLoading(true)
    setError(null)
    try {
      await productService.deleteProduct(archiveProduct.id)
      // Refetch the list to get accurate totals and pagination from the backend.
      const response = await fetchProducts()
      // If the current page is now empty and previous pages exist,
      // navigate back to the last valid page so the user isn't shown an empty page.
      const remaining = response.pagination.total_records
      const totalPages = Math.max(1, Math.ceil(remaining / pageSize))
      if (page > totalPages && page > 1) {
        setPage(Math.max(1, totalPages))
        closeAllMenus()
      } else {
        closeAllMenus()
      }
      setArchiveProduct(null)
      setSelectedIds((prev) => prev.filter((id) => id !== archiveProduct?.id))
      showToast(`Product "${archiveProduct.name}" archived successfully`, 'success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to archive product')
      showToast(
        err instanceof Error ? err.message : 'Failed to archive product',
        'error'
      )
    } finally {
      setArchiveLoading(false)
    }
  }

  const totalCount = pagination.total_records
  const filteredCount = products.length

  return (
    <div className="flex flex-col gap-6">
      {isLoading ? (
        <div className="flex flex-col gap-6 min-h-[560px]">
          <ProductsTableSkeleton />
        </div>
      ) : (
        <>
          {error && (
            <div className="rounded-md bg-error/10 px-4 py-3 text-sm text-error border border-error/20 mb-4">
              {error}
            </div>
          )}
          <ProductsPageHeader onAddProduct={handleAddProduct} />
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
            <ProductMetrics
              label="Total Products"
              value={totalCount.toLocaleString()}
              icon={Package}
            />
            <ProductMetrics
              label="Active Catalog"
              value={
                products.filter((p) => p.status === 'active').length.toLocaleString()
              }
              icon={Store}
            />
            <ProductMetrics
              label="Low / Depleted Stock"
              value="—"
              chip="Backend-managed"
              variant="alert"
              icon={AlertTriangle}
            />
            <ProductMetrics
              label="Draft & Review"
              value={products.filter((p) => p.status === 'draft').length.toLocaleString()}
              icon={FileEdit}
            />
          </section>
          <ProductFilters
            totalCount={totalCount}
            filteredCount={filteredCount}
            categories={categories}
            onFilterChange={handleFilterChange}
          />
          <section className="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden">
            <ProductsTable
              products={products}
              selectedIds={selectedIds}
              onSelect={(id, checked) => {
                setSelectedIds((prev) =>
                  checked ? [...prev, id] : prev.filter((i) => i !== id)
                )
              }}
              onSelectAll={(checked) => {
                setSelectedIds(checked ? products.map((p) => p.id) : [])
              }}
              onRowAction={handleRowAction}
              openMenuIds={openMenuIds}
              onToggleMenu={(id) => {
                setOpenMenuIds((prev) => {
                  const next = new Set(prev)
                  if (next.has(id)) next.delete(id)
                  else next.add(id)
                  return next
                })
              }}
            />
            <ProductPagination
              totalCount={totalCount}
              page={page}
              page_size={pageSize}
              onPageChange={(p) => {
                setPage(p)
                closeAllMenus()
              }}
              onPageSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
                closeAllMenus()
              }}
            />
          </section>
        </>
      )}
      <ProductDetailsDialog
        open={!!detailProduct}
        onClose={() => setDetailProduct(null)}
        product={detailProduct}
      />
      <ProductFormDrawer
        open={isAddProductOpen}
        onClose={() => {
          setIsAddProductOpen(false)
          setEditingProduct(null)
          setFieldErrors({})
          setGeneralError(null)
        }}
        onSave={handleSaveProduct}
        editingProduct={editingProduct}
        availableCategories={categories}
        fieldErrors={fieldErrors}
        generalError={generalError}
      />
      {archiveProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/30 backdrop-blur-sm flex items-center justify-center"
        >
          <div className="bg-surface-container-lowest rounded-lg border border-outline-variant shadow-2xl p-6 w-[440px] max-w-[92%] flex flex-col gap-4">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Archive Product
            </span>
            <span className="font-headline-md text-headline-sm text-on-surface mt-0.5 block">
              Archive “{archiveProduct.name}”?
            </span>
            <p className="font-body-sm text-body-sm text-secondary">
              This will remove the product from the active catalog.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setArchiveProduct(null)}
                className="px-4 py-1.5 rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-sm text-body-sm font-medium"
                type="button"
              >
                Cancel
              </button>
              <button
                onClick={handleArchiveConfirm}
                disabled={archiveLoading}
                className="px-4 py-1.5 rounded-lg bg-error text-on-primary hover:bg-primary/90 transition-colors font-body-sm text-body-sm font-medium"
                type="button"
              >
                {archiveLoading ? 'Archiving…' : 'Archive'}
              </button>
            </div>
          </div>
        </div>
      )}
      {toast && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg border">
          {toast.type === 'success' ? (
            <div className="w-5 h-5 rounded-full bg-success flex items-center justify-center">
              <span className="text-[10px] text-on-success">✓</span>
            </div>
          ) : (
            <div className="w-5 h-5 rounded-full bg-error flex items-center justify-center">
              <span className="text-[10px] text-on-error">!</span>
            </div>
          )}
          <span className="font-body-sm text-body-sm text-on-surface">
            {toast.message}
          </span>
        </div>
      )}
    </div>
  )
}
