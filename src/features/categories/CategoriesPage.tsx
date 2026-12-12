import { useCallback, useEffect, useMemo, useState } from 'react'
import { Folder, GitBranch, MoveRight, CircleCheck, RefreshCw } from 'lucide-react'
import type {
  BackendCategory,
  Category,
  CategoryFormValues,
  PaginationMeta,
  SortOption,
} from '@/features/categories/types/category.types'
import { categoryService } from '@/features/categories/services/categoryService'
import CategoriesPageHeader from '@/features/categories/components/CategoriesPageHeader'
import CategoryMetrics from '@/features/categories/components/CategoryMetrics'
import CategoryFilters from '@/features/categories/components/CategoryFilters'
import CategoriesTable from '@/features/categories/components/CategoriesTable'
import CategoryPagination from '@/features/categories/components/CategoryPagination'
import CategoryFormDrawer from '@/features/categories/components/CategoryFormDrawer'
import { notify } from '@/lib/notify'

const INITIAL_FILTERS = {
  search: '',
  type: 'all',
  status: 'all',
  sort: 'newest' as SortOption,
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [allCategories, setAllCategories] = useState<BackendCategory[]>([])
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    page_size: 10,
    total_records: 0,
    total_pages: 0,
  })
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false)
  const [isEditCategoryOpen, setIsEditCategoryOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<BackendCategory | null>(
    null
  )
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  const parentNameById = useMemo(() => {
    const map = new Map<string, string>()
    for (const c of allCategories) map.set(c.id, c.name)
    return map
  }, [allCategories])

  const fetchLookup = useCallback(async () => {
    try {
      const all = await categoryService.getAllCategories()
      setAllCategories(all)
    } catch {
      // Non-fatal: parent names simply won't be resolved.
      setAllCategories([])
    }
  }, [])

  const fetchCategories = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await categoryService.listCategories({
        search: filters.search || undefined,
        is_active: filters.status !== 'all' ? filters.status === 'active' : undefined,
        page,
        page_size: pageSize,
      })
      const items: Category[] = response.items.map((c) => ({
        ...c,
        type: (c.parent_id === null ? 'parent' : 'subcategory') as 'parent' | 'subcategory',
        parentName: c.parent_id ? (parentNameById.get(c.parent_id) ?? null) : null,
      }))
      setCategories(items)
      setPagination(response.pagination)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories')
      setCategories([])
      setPagination({
        page: 1,
        page_size: 10,
        total_records: 0,
        total_pages: 0,
      })
    } finally {
      setIsLoading(false)
    }
  }, [filters.search, filters.status, page, pageSize, parentNameById])

  useEffect(() => {
    fetchLookup()
  }, [fetchLookup])

  useEffect(() => {
    fetchCategories()
  }, [fetchCategories])

  const handleFilterChange = (next: typeof filters) => {
    setFilters(next)
    setPage(1)
  }

  const handleAddCategory = () => {
    setIsAddCategoryOpen(true)
    setIsEditCategoryOpen(false)
    setEditingCategory(null)
  }

  const handleSaveCategory = async (values: CategoryFormValues) => {
    setIsLoading(true)
    setError(null)
    setFieldErrors({})
    setGeneralError(null)
    try {
      // Loading -> success toast on the mutation only (errors stay inline in
      // the drawer via fieldErrors/generalError; refetch failures below must
      // not flip a successful save into an error toast).
      if (editingCategory) {
        await notify.run(
          categoryService.updateCategory(editingCategory.id, {
            name: values.name,
            slug: values.slug,
            description: values.description || null,
            parent_id: values.parentId === '' ? null : values.parentId,
            image_url: values.imageUrl || null,
            is_active: values.isActive,
            sort_order: values.sortOrder,
          }),
          { loading: 'Updating category...', success: 'Category updated successfully' },
          'category-save',
        )
        setIsEditCategoryOpen(false)
        setEditingCategory(null)
      } else {
        await notify.run(
          categoryService.createCategory({
            name: values.name,
            slug: values.slug,
            description: values.description || null,
            parent_id: values.parentId === '' ? null : values.parentId,
            image_url: values.imageUrl || null,
            is_active: values.isActive,
            sort_order: values.sortOrder,
          }),
          { loading: 'Creating category...', success: 'Category created successfully' },
          'category-save',
        )
        setIsAddCategoryOpen(false)
      }
      await fetchLookup()
      await fetchCategories()
    } catch (err) {
      const status = (err as any)?.status
      const body = (err as any)?.body

      // This API's validation handler returns {"errors": {field: [msg]}},
      // not FastAPI's default {"detail": [...]}. Read the actual shape.
      if (status === 422 && body?.errors) {
        const fieldErrors: Record<string, string> = {}
        let generalError = null
        for (const [field, messages] of Object.entries(
          body.errors as Record<string, string[]>,
        )) {
          const msg = Array.isArray(messages) ? messages[0] : String(messages)
          if (field === 'request') {
            generalError = msg
          } else {
            fieldErrors[field] = msg
          }
        }
        setFieldErrors(fieldErrors)
        setGeneralError(generalError || 'Validation failed. Please check the form.')
        // Keep the drawer open and preserve form values; do not throw so no
        // unhandled promise rejection escapes the button handler.
        return
      }

      setError(
        err instanceof Error
          ? err.message
          : editingCategory
            ? 'Failed to update category'
            : 'Failed to create category'
      )
      return
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeletedCategory = async (_id: string) => {
    await fetchCategories()
  }

  const handleActivatedCategory = async (_id: string) => {
    await fetchCategories()
  }

  const handleDeactivatedCategory = async (_id: string) => {
    await fetchCategories()
  }

  const handleEditCategory = async (id: string) => {
    setError(null)
    setIsAddCategoryOpen(false)
    try {
      const category = await categoryService.getCategory(id)
      setEditingCategory(category)
      setIsEditCategoryOpen(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load category')
    }
  }

  useEffect(() => {
    if (page > pagination.total_pages && pagination.total_pages > 0) {
      setPage(pagination.total_pages)
    }
  }, [pagination.total_pages, page])

  const totalCount = pagination.total_records
  const filteredCount = categories.length

  if (isLoading && categories.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
      </div>
    )
  }

  if (error && categories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <p className="font-body-md text-body-md text-error">{error}</p>
        <button
          onClick={() => fetchCategories()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm font-medium shadow-sm hover:bg-surface-container-lowest transition-colors"
          type="button"
        >
          <RefreshCw className="text-[16px]" />
          <span>Retry</span>
        </button>
      </div>
    )
  }

  if (categories.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
        <Folder className="text-secondary" size={32} />
        <p className="font-body-md text-body-md text-secondary">
          No categories found
        </p>
        <button
          onClick={handleAddCategory}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-medium shadow-sm hover:bg-surface-tint transition-colors"
          type="button"
        >
          + Add Category
        </button>
        <CategoryFormDrawer
          open={isAddCategoryOpen || isEditCategoryOpen}
          editMode={isEditCategoryOpen}
          categoryToEdit={editingCategory}
          fieldErrors={fieldErrors}
          generalError={generalError}
          onClose={() => {
            setIsAddCategoryOpen(false)
            setIsEditCategoryOpen(false)
            setEditingCategory(null)
            setFieldErrors({})
            setGeneralError(null)
          }}
          onSave={handleSaveCategory}
        />
      </div>
    )
  }

  return (
    <div className="flex flex-col w-full gap-6">
<CategoriesPageHeader
        onAddCategory={handleAddCategory}
        />
      {error && categories.length > 0 && (
        <div className="rounded-md bg-error/10 px-4 py-3 text-sm text-error border border-error/20">
          {error}
        </div>
      )}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <CategoryMetrics
          label="Total Categories"
          value={pagination.total_records.toLocaleString()}
          icon={Folder}
          supportingText="Across all storefronts"
        />
        <CategoryMetrics
          label="Parent Categories"
          value={categories.filter((c) => c.type === 'parent').length.toLocaleString()}
          icon={GitBranch}
          supportingText="Root architectural tiers"
        />
        <CategoryMetrics
          label="Nested Subcategories"
          value={categories.filter((c) => c.type === 'subcategory').length.toLocaleString()}
          icon={MoveRight}
          supportingText="Specialized catalog branches"
        />
        <CategoryMetrics
          label="Storefront Publication"
          value={categories.filter((c) => c.is_active).length.toLocaleString()}
          icon={CircleCheck}
          supportingText="Active"
          variant="active"
        />
      </section>
      <CategoryFilters
        totalCount={totalCount}
        filteredCount={filteredCount}
        onFilterChange={handleFilterChange}
      />
      <section className="bg-surface-container-lowest rounded-lg shadow-sm overflow-hidden flex flex-col">
      <CategoriesTable
        categories={categories}
        selectedIds={selectedIds}
        onSelect={(id, checked) => {
          setSelectedIds((prev) =>
            checked ? [...prev, id] : prev.filter((i) => i !== id),
          )
        }}
        onSelectAll={(checked) => {
          setSelectedIds(checked ? categories.map((c) => c.id) : [])
        }}
        onActivated={handleActivatedCategory}
        onDeactivated={handleDeactivatedCategory}
        onDeleted={handleDeletedCategory}
        onEdited={handleEditCategory}
      />
        <CategoryPagination
          totalCount={totalCount}
          page={page}
          pageSize={pageSize}
          onPageChange={(p) => {
            setPage(p)
          }}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
          }}
        />
      </section>

        <CategoryFormDrawer
          open={isAddCategoryOpen || isEditCategoryOpen}
          editMode={isEditCategoryOpen}
          categoryToEdit={editingCategory}
          fieldErrors={fieldErrors}
          generalError={generalError}
          onClose={() => {
            setIsAddCategoryOpen(false)
            setIsEditCategoryOpen(false)
            setEditingCategory(null)
            setFieldErrors({})
            setGeneralError(null)
          }}
          onSave={handleSaveCategory}
        />
    </div>
  )
}
