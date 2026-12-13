import { useCallback, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { categoryService } from '@/features/categories/services/categoryService'
import { cn } from '@/lib/utils'
import type { BackendCategory, CategoryFormValues } from '@/features/categories/types/category.types'

export default function CategoryFormDrawer({
  open,
  onClose,
  onSave,
  editMode = false,
  categoryToEdit,
  fieldErrors = {},
  generalError = null,
}: {
  open: boolean
  onClose: () => void
  onSave: (values: CategoryFormValues) => void
  editMode?: boolean
  categoryToEdit?: BackendCategory | null
  fieldErrors?: Record<string, string>
  generalError?: string | null
}) {
  const [form, setForm] = useState({
    name: '',
    parentCategory: 'None (Create as Root / Parent Category)',
    description: '',
    imageUrl: '',
    isActive: true,
    sortOrder: 0,
  })

  const [imageUrlError, setImageUrlError] = useState<string | null>(null)

  const [parentCategories, setParentCategories] = useState<
    Array<{ value: string; label: string }>
  >([])
  const [isLoadingParents, setIsLoadingParents] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    if (open) {
      setIsLoadingParents(true)
      setImageUrlError(null)

      categoryService
        .getActiveCategories()
        .then((cats) => {
          const options = cats.map((c) => ({
            value: c.id,
            label: c.name,
          }))
          setParentCategories([
            { value: '', label: 'None (Create as Root / Parent Category)' },
            ...options,
          ])
          setIsLoadingParents(false)

          if (editMode && categoryToEdit) {
            setForm({
              name: categoryToEdit.name,
              parentCategory: categoryToEdit.parent_id ?? '',
              description: categoryToEdit.description ?? '',
              imageUrl: categoryToEdit.image_url ?? '',
              isActive: categoryToEdit.is_active,
              sortOrder: categoryToEdit.sort_order,
            })
          }
        })
        .catch(() => {
          setParentCategories([
            { value: '', label: 'None (Create as Root / Parent Category)' },
          ])
          setIsLoadingParents(false)
        })
    }
  }, [open, editMode, categoryToEdit])

  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden'
    else setIsUpdating(false)
    return () => {
      document.body.style.overflow = ''
      setIsUpdating(false)
    }
  }, [open])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [onClose])

  const generateSlug = useCallback((name: string): string => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '')
  }, [])

  const slug = form.name ? generateSlug(form.name) : ''

  const validateImageUrl = useCallback((url: string): string | null => {
    if (!url.trim()) return null
    try {
      const parsed = new URL(url)
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return 'Image URL must use http or https protocol.'
      }
      return null
    } catch {
      return 'Please enter a valid image URL.'
    }
  }, [])

  const handleImageUrlChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const url = e.target.value
    const error = validateImageUrl(url)
    setImageUrlError(error)
    setForm({ ...form, imageUrl: url })
  }, [form, validateImageUrl])

  const handleClearImageUrl = useCallback(() => {
    setImageUrlError(null)
    setForm({ ...form, imageUrl: '' })
  }, [form])

  const validate = useCallback(() => {
    if (!form.name.trim()) return false
    return true
  }, [form.name])

  const handleSave = async () => {
    if (!validate()) return
    const values: CategoryFormValues = {
      name: form.name,
      slug: generateSlug(form.name),
      description: form.description,
      parentId: form.parentCategory === 'None (Create as Root / Parent Category)'
        ? null
        : form.parentCategory,
      imageUrl: form.imageUrl,
      isActive: form.isActive,
      sortOrder: form.sortOrder,
    }
    setIsUpdating(true)
    try {
      await onSave(values)
    } catch {
      // Errors are surfaced by the page (fieldErrors / generalError / error).
      // Swallow here so a rejected save can never become an unhandled
      // promise rejection from this button handler.
    } finally {
      setIsUpdating(false)
    }
  }

  if (!open) return null

  return (
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-45 bg-primary/40 backdrop-blur-[2px] transition-opacity duration-300"
        aria-hidden="true"
      />

      <div
        className={cn(
          'fixed right-0 top-0 bottom-0 z-50 w-[580px] max-w-[90vw] bg-surface flex flex-col shadow-2xl',
          open ? 'translate-x-0' : 'translate-x-full',
          'transition-transform duration-300 ease-in-out',
        )}
      >
        {/* Fixed Header */}
        <div className="px-6 py-4 bg-surface-container-lowest shadow-sm flex items-start justify-between">
          <div className="flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-1">
              <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-high text-on-surface uppercase tracking-wider font-semibold">
                {editMode ? 'Edit Record • Taxonomy Hierarchy' : 'New Record • Taxonomy Hierarchy'}
              </span>
              <span className="font-code-sm text-code-sm text-secondary">
                node: eu-central-uniquekarts-01
              </span>
            </div>
            <h2 className="font-headline-md text-headline-md text-on-surface font-normal mt-1">
              {editMode ? 'Edit Category' : 'Add Category'}
            </h2>
            <p className="font-body-sm text-body-sm text-secondary">
              {editMode
                ? 'Modify the category details below. Changes are saved to the existing record.'
                : 'Create a new parent category or nest a subcategory within existing store taxonomy.'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-secondary hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer shrink-0"
            aria-label="Close drawer"
          >
            <X className="text-[20px]" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
          {/* Section 01: General Information */}
          <section className="space-y-3">
            <div className="flex items-center justify-between pb-1">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Section 01 • General Information
              </span>
              <span className="font-code-sm text-code-sm text-secondary">
                Mandatory *
              </span>
            </div>

            <div className="space-y-1">
              <label className="block font-body-sm text-body-sm font-medium text-on-surface">
                Category Name *
              </label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                type="text"
                className={cn(
                  'w-full px-3 py-2 text-body-md font-body-md bg-surface-container-lowest text-on-surface rounded-lg shadow-sm focus:outline-none focus:ring-1 transition-all',
                  fieldErrors.name ? 'ring-1 ring-error' : 'focus:ring-primary',
                )}
              />
              {fieldErrors.name && (
                <p className="font-body-sm text-body-sm text-error pt-0.5">
                  {fieldErrors.name}
                </p>
              )}
              <div className="flex items-center gap-1 font-code-sm text-code-sm text-secondary pt-0.5">
                <span className="material-symbols-outlined text-[14px]">link</span>
                <span>slug: </span>
                <span className="text-on-surface font-medium">{slug}</span>
              </div>
              {fieldErrors.slug && (
                <p className="font-body-sm text-body-sm text-error pt-0.5">
                  {fieldErrors.slug}
                </p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block font-body-sm text-body-sm font-medium text-on-surface">
                Parent Category (Core Taxonomy Allocation)
              </label>
              <div className="relative">
                <select
                  value={form.parentCategory}
                  onChange={(e) =>
                    setForm({ ...form, parentCategory: e.target.value })
                  }
                  className="w-full appearance-none px-3 py-2 text-body-md font-body-md bg-surface-container-lowest text-on-surface rounded-lg shadow-sm focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer pr-9 transition-all"
                >
                  {parentCategories.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                <ChevronRightIcon className="absolute right-3 top-1/2 -translate-y-1/2 text-secondary text-[18px] pointer-events-none" />
              </div>
              <p className="font-body-sm text-body-sm text-secondary leading-relaxed pt-0.5">
                Select “None” to establish a top-level parent category. Selecting an existing parent nests this record as a subcategory.
              </p>
            </div>

            <div className="space-y-1">
              <label className="block font-body-sm text-body-sm font-medium text-on-surface">
                Curatorial Description <span className="text-secondary font-normal">(Optional)</span>
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Curatorial overview and merchandising guidelines for this collection..."
                rows={3}
                className="w-full px-3 py-2 text-body-md font-body-md bg-surface-container-lowest text-on-surface placeholder:text-secondary rounded-lg shadow-sm focus:outline-none focus:ring-1 focus:ring-primary transition-all"
              />
            </div>
          </section>

          {/* Section 02: Category Image */}
          <section className="space-y-3 pt-1">
            <div className="flex items-center justify-between pb-1">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Section 02 • Category Image
              </span>
              <span className="font-code-sm text-code-sm text-secondary">
                {form.imageUrl?.trim() ? '1 Asset Attached' : 'No Asset'}
              </span>
            </div>

            <div className="space-y-1">
              <label className="block font-body-sm text-body-sm font-medium text-on-surface">
                Category Image URL
              </label>
              <input
                value={form.imageUrl}
                onChange={handleImageUrlChange}
                type="url"
                placeholder="https://example.com/category-image.jpg"
                className={cn(
                  'w-full px-3 py-2 text-body-md font-body-md bg-surface-container-lowest text-on-surface rounded-lg shadow-sm focus:outline-none focus:ring-1 transition-all',
                  imageUrlError || fieldErrors.image_url
                    ? 'ring-1 ring-error'
                    : 'focus:ring-primary',
                )}
              />
              <p className="font-label-sm text-label-sm text-secondary pt-0.5">
                Paste a publicly accessible image URL. Example: https://example.com/image.jpg
              </p>
              {imageUrlError || fieldErrors.image_url ? (
                <p className="font-body-sm text-body-sm text-error pt-0.5">
                  {imageUrlError || fieldErrors.image_url}
                </p>
              ) : null}
            </div>

            {form.imageUrl?.trim() && !imageUrlError && (
              <div className="bg-surface-container-lowest p-3 rounded-lg shadow-sm flex items-center justify-between">
                <div className="flex items-center gap-2 min-w-0">
                  <img
                    src={form.imageUrl}
                    alt=""
                    className="w-12 h-12 object-cover rounded bg-surface-container shrink-0"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).src =
                        'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22 viewBox=%220 0 200 200%22><rect fill=%22%23efeeec%22 width=%22200%22 height=%22200%22/><text fill=%22%23615e59%22 font-size=%2214%22 x=%2250%22 y=%22100%22 text-anchor=%22middle%22>Image</text></svg>'
                    }}
                  />
                  <div className="flex flex-col min-w-0">
                    <span className="font-body-sm text-body-sm font-medium text-on-surface truncate">
                      category-image.jpg
                    </span>
                    <span className="font-code-sm text-code-sm text-secondary">
                      Ready
                    </span>
                  </div>
                </div>
                <button
                  onClick={handleClearImageUrl}
                  className="p-2 text-secondary hover:text-error hover:bg-error-container/20 rounded transition-colors shrink-0"
                  type="button"
                >
                  <span className="material-symbols-outlined text-[18px]">delete</span>
                </button>
              </div>
            )}
          </section>

          {/* Section 03: Visibility & Order */}
          <section className="space-y-3 pt-1 pb-2">
            <div className="flex items-center justify-between pb-1">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                Section 03 • Visibility & Order
              </span>
            </div>

            <div className="space-y-1">
              <label className="block font-body-sm text-body-sm font-medium text-on-surface">
                Catalog Publication Status
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 bg-surface-container-low rounded-lg">
                <button
                  onClick={() => setForm({ ...form, isActive: true })}
                  className={cn(
                    'flex items-center justify-center gap-2 py-2 px-3 rounded-md shadow-sm font-body-sm text-body-sm font-medium transition-all',
                    form.isActive
                      ? 'bg-surface-container-lowest text-on-surface'
                      : 'text-secondary hover:text-on-surface hover:bg-surface-container-high',
                  )}
                  type="button"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${form.isActive ? 'bg-primary' : 'bg-secondary/50'}`}
                  ></span>
                  <span>Active (Visible)</span>
                </button>
                <button
                  onClick={() => setForm({ ...form, isActive: false })}
                  className={cn(
                    'flex items-center justify-center gap-2 py-2 px-3 rounded-md font-body-sm text-body-sm font-normal transition-all',
                    !form.isActive
                      ? 'bg-surface-container-lowest text-on-surface'
                      : 'text-secondary hover:text-on-surface hover:bg-surface-container-high',
                  )}
                  type="button"
                >
                  <span
                    className={`w-2 h-2 rounded-full ${!form.isActive ? 'bg-primary' : 'bg-secondary/50'}`}
                  ></span>
                  <span>Inactive / Draft</span>
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="block font-body-sm text-body-sm font-medium text-on-surface">
                Navigation Display Order
              </label>
              <input
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) || 0 })}
                type="number"
                className={cn(
                  'w-28 px-3 py-2 text-body-md font-body-md bg-surface-container-lowest text-on-surface rounded-lg shadow-sm focus:outline-none focus:ring-1 focus:ring-primary transition-all',
                  fieldErrors.sort_order ? 'ring-1 ring-error' : 'focus:ring-primary',
                )}
              />
              {fieldErrors.sort_order && (
                <p className="font-body-sm text-body-sm text-error pt-0.5">
                  {fieldErrors.sort_order}
                </p>
              )}
              <p className="font-body-sm text-body-sm text-secondary">
                Priority index within root collection tiers
              </p>
            </div>
          </section>
        </div>

        {/* Fixed Footer */}
        <div className="px-6 py-4 bg-surface-container-lowest shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-1 text-secondary font-code-sm text-code-sm">
            <kbd className="px-1.5 py-0.5 rounded bg-surface-container text-on-surface font-medium text-[10px]">
              ESC
            </kbd>
            <span>to cancel</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm font-medium hover:bg-surface-container-high transition-colors"
              type="button"
            >
              Cancel
            </button>
            {generalError && (
              <p className="font-body-sm text-body-sm text-error">
                {generalError}
              </p>
            )}
            <button
              disabled={isLoadingParents || isUpdating}
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-medium shadow-sm hover:bg-surface-tint transition-colors"
              type="button"
            >
              <span className="material-symbols-outlined text-[16px]">check</span>
              <span>
                {isUpdating
                  ? 'Updating…'
                  : editMode
                    ? 'Update Category'
                    : 'Save & Create Category'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </>
  )
}

function ChevronRightIcon({
  className,
}: {
  className?: string
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="1em"
      height="1em"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}