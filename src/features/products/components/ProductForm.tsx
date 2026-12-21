import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Check,
  Trash2,
  Plus,
  Search,
} from 'lucide-react'
import type {
  BackendProductDetail,
  ProductCreateInput,
  ProductStatus,
} from '@/features/products/types/product.types'
import { notify } from '@/lib/notify'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { cn } from '@/lib/utils'
import ProductDetailsView from '@/features/products/components/ProductDetailsView'

interface VariantAttribute {
  key: string
  value: string
}

interface VariantRow {
  id: string
  sku: string
  title: string
  price: string
  compare_at_price: string
  stock_quantity: string
  low_stock_threshold: string
  attributes: VariantAttribute[]
  is_active: boolean
}

interface ImageFile {
  id: string
  image_url: string
  alt_text: string
  sort_order: number
  is_primary: boolean
}

interface AttributeRow {
  id: string
  name: string
  value: string
}

interface CategoryOption {
  id: string
  name: string
  slug: string
}

interface ProductFormProps {
  mode?: 'create' | 'edit' | 'view'
  editingProduct?: BackendProductDetail | null
  availableCategories: CategoryOption[]
  fieldErrors?: Record<string, string>
  generalError?: string | null
  onSave?: (values: ProductCreateInput) => void | Promise<void>
  onClose: () => void
}

const CURRENCY_SYMBOL = '₹'
const SEO_META_TITLE_MAX = 60
const SEO_META_DESCRIPTION_MAX = 160

function slugify(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function ProductForm({
  mode: modeProp,
  editingProduct,
  availableCategories = [],
  fieldErrors = {},
  generalError = null,
  onSave,
  onClose,
}: ProductFormProps) {
  const mode = modeProp ?? (editingProduct ? 'edit' : 'create')
  const isViewMode = mode === 'view'
  const [form, setForm] = useState({
    name: '',
    slug: '',
    short_description: '',
    description: '',
    brand_name: '',
    status: 'draft' as ProductStatus,
    is_featured: false,
    is_new_arrival: false,
    is_bestseller: false,
    meta_title: '',
    meta_description: '',
    slugManuallyEdited: false,
  })

  const [categories, setCategories] = useState<Array<{
    category_id: string
    is_primary: boolean
  }>>([])
  const [variants, setVariants] = useState<VariantRow[]>([])
  const [images, setImages] = useState<ImageFile[]>([])
  // Natural dimensions per image row (filled by the thumbnail onLoad) so
  // admins see whether an image matches the recommended 1:1 card frame.
  const [imageSizes, setImageSizes] = useState<Record<string, string>>({})
  const [attributes, setAttributes] = useState<AttributeRow[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isLoading, setIsLoading] = useState(false)

  const nameInputRef = useRef<HTMLInputElement>(null)
  const formScrollRef = useRef<HTMLDivElement>(null)

  const scrollFormToTop = useCallback(() => {
    formScrollRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  // Bring server/summary errors (rendered at the top of the form) into view
  // when they appear while the user is at the sticky footer.
  useEffect(() => {
    if (generalError || errors.submit) {
      scrollFormToTop()
    }
  }, [generalError, errors.submit, scrollFormToTop])

  useEffect(() => {
    if (editingProduct) {
      setForm({
        name: editingProduct.name || '',
        slug: editingProduct.slug || '',
        short_description: editingProduct.short_description || '',
        description: editingProduct.description || '',
        brand_name: editingProduct.brand_name || '',
        status: editingProduct.status || 'draft',
        is_featured: editingProduct.is_featured || false,
        is_new_arrival: editingProduct.is_new_arrival || false,
        is_bestseller: editingProduct.is_bestseller || false,
        meta_title: editingProduct.meta_title || '',
        meta_description: editingProduct.meta_description || '',
        slugManuallyEdited: !!editingProduct.slug,
      })
      setCategories(
        editingProduct.categories?.map((c) => ({
          category_id: c.category_id,
          is_primary: c.is_primary,
        })) || [],
      )
      setVariants(
        editingProduct.variants?.map((v) => ({
          id: v.id,
          sku: v.sku,
          title: v.title || '',
          price: String(v.price || 0),
          compare_at_price: String(v.compare_at_price || ''),
          stock_quantity: String(v.stock_quantity || 0),
          low_stock_threshold: String(v.low_stock_threshold || 0),
          attributes:
            typeof v.attributes === 'object' && v.attributes !== null
              ? Object.entries(v.attributes).map(([k, val]) => ({
                  key: k,
                  value: String(val),
                }))
              : [],
          is_active: v.is_active !== undefined ? v.is_active : true,
        })) || [],
      )
      setImages(
        editingProduct.images?.map((img) => ({
          id: img.id,
          image_url: img.image_url,
          alt_text: img.alt_text || '',
          sort_order: img.sort_order || 0,
          is_primary: img.is_primary || false,
        })) || [],
      )
      setAttributes(
        editingProduct.attributes?.map((a) => ({
          id: a.id,
          name: a.name,
          value: a.value,
        })) || [],
      )
    } else {
      setForm({
        name: '',
        slug: '',
        short_description: '',
        description: '',
        brand_name: '',
        status: 'draft',
        is_featured: false,
        is_new_arrival: false,
        is_bestseller: false,
        meta_title: '',
        meta_description: '',
        slugManuallyEdited: false,
      })
      setCategories([])
      setVariants([
        {
          id: `new-${Date.now()}`,
          sku: '',
          title: '',
          price: '',
          compare_at_price: '',
          stock_quantity: '0',
          low_stock_threshold: '0',
          attributes: [],
          is_active: true,
        },
      ])
      setImages([])
      setAttributes([])
    }
  }, [editingProduct])

  useEffect(() => {
    if (!isViewMode) {
      nameInputRef.current?.focus()
    }
  }, [isViewMode])

  const handleNameChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value
      setForm((prev) => {
        const next = { ...prev, name: value }
        if (!prev.slugManuallyEdited && value.trim()) {
          next.slug = slugify(value)
        }
        return next
      })
    },
    [],
  )

  const handleSlugChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setForm((prev) => ({
        ...prev,
        slug: e.target.value,
        slugManuallyEdited: true,
      }))
    },
    [],
  )

  const validate = useCallback((): string | null => {
    const newErrors: Record<string, string> = {}

    if (!form.name.trim()) newErrors.name = 'Product title is required'
    if (!form.slug.trim()) newErrors.slug = 'Slug is required'

    const primaryCount = categories.filter((c) => c.is_primary).length
    if (categories.length === 0) {
      newErrors.categories = 'At least one category is required'
    } else if (primaryCount === 0) {
      newErrors.categories = 'Please select a primary category'
    } else if (primaryCount > 1) {
      newErrors.categories = 'Only one primary category is allowed'
    }

    if (variants.length === 0) {
      newErrors.variants = 'At least one variant is required'
    } else {
      const skus = new Set<string>()
      variants.forEach((v, idx) => {
        const prefix = `variant_${idx}`
        if (!v.sku.trim()) {
          newErrors[`${prefix}_sku`] = `Variant ${idx + 1}: SKU is required`
        } else if (skus.has(v.sku.trim())) {
          newErrors[`${prefix}_sku`] = `Variant ${idx + 1}: Duplicate SKU`
        } else {
          skus.add(v.sku.trim())
        }
        if (!v.title.trim()) {
          newErrors[`${prefix}_title`] = `Variant ${idx + 1}: Title is required`
        }
        const price = parseFloat(v.price)
        if (!v.price.trim() || isNaN(price) || price < 0) {
          newErrors[`${prefix}_price`] = `Variant ${idx + 1}: Valid price is required`
        }
        if (v.compare_at_price.trim()) {
          const comp = parseFloat(v.compare_at_price)
          if (isNaN(comp) || comp < 0) {
            newErrors[`${prefix}_compare_at_price`] = `Variant ${idx + 1}: Valid compare-at price`
          } else if (!isNaN(price) && price >= 0 && comp < price) {
            newErrors[`${prefix}_compare_at_price`] = `Variant ${idx + 1}: Compare-at price should not be lower than selling price`
          }
        }
        const stock = parseInt(v.stock_quantity, 10)
        if (!v.stock_quantity.trim() || isNaN(stock) || stock < 0) {
          newErrors[`${prefix}_stock`] = `Variant ${idx + 1}: Valid stock quantity is required`
        }
        const threshold = parseInt(v.low_stock_threshold, 10)
        if (!v.low_stock_threshold.trim() || isNaN(threshold) || threshold < 0) {
          newErrors[`${prefix}_threshold`] = `Variant ${idx + 1}: Valid low stock threshold is required`
        }
        const attrKeys = new Set<string>()
        v.attributes.forEach((attr, ai) => {
          if (!attr.key.trim()) {
            newErrors[`${prefix}_attr_${ai}_key`] = `Variant ${idx + 1}: Attribute key is required`
          } else if (attrKeys.has(attr.key.trim())) {
            newErrors[`${prefix}_attr_${ai}_key`] = `Variant ${idx + 1}: Duplicate attribute key "${attr.key.trim()}"`
          } else {
            attrKeys.add(attr.key.trim())
          }
          if (!attr.value.trim()) {
            newErrors[`${prefix}_attr_${ai}_value`] = `Variant ${idx + 1}: Attribute value is required`
          }
        })
      })
    }

    images.forEach((img, idx) => {
      if (img.image_url.trim()) {
        try {
          new URL(img.image_url)
        } catch {
          newErrors[`image_${idx}_url`] = `Image ${idx + 1}: Invalid URL`
        }
      }
    })

    const attrNames = new Set<string>()
    attributes.forEach((a, idx) => {
      if (!a.name.trim()) {
        newErrors[`attribute_${idx}_name`] = `Attribute ${idx + 1}: Name is required`
      } else if (attrNames.has(a.name.trim())) {
        newErrors[`attribute_${idx}_name`] = `Attribute ${idx + 1}: Duplicate name "${a.name.trim()}"`
      } else {
        attrNames.add(a.name.trim())
      }
      if (!a.value.trim()) {
        newErrors[`attribute_${idx}_value`] = `Attribute ${idx + 1}: Value is required`
      }
    })

    const firstError = Object.values(newErrors)[0] ?? null
    if (firstError) {
      // Surfaced in the summary box at the top of the form so a failed
      // save never looks like a dead button from the sticky footer.
      newErrors.submit = firstError
    }
    setErrors(newErrors)
    return firstError
  }, [form, categories, variants, images, attributes])

  const handleSave = async () => {
    if (isViewMode || !onSave) return
    const validationError = validate()
    if (validationError) {
      notify.error(validationError, 'Please fix the highlighted fields.', 'product-form-validation')
      scrollFormToTop()
      return
    }
    setIsLoading(true)
    try {
      const payload: ProductCreateInput = {
        name: form.name.trim(),
        slug: form.slug.trim() || slugify(form.name.trim()),
        short_description: form.short_description.trim() || null,
        description: form.description.trim() || null,
        brand_name: form.brand_name.trim() || null,
        status: form.status,
        is_featured: form.is_featured,
        is_new_arrival: form.is_new_arrival,
        is_bestseller: form.is_bestseller,
        meta_title: form.meta_title.trim() || null,
        meta_description: form.meta_description.trim() || null,
        categories: categories.map((c) => ({
          category_id: c.category_id,
          is_primary: c.is_primary,
        })),
        variants: variants.map((v) => ({
          sku: v.sku.trim(),
          title: v.title.trim() || null,
          price: parseFloat(v.price),
          compare_at_price: v.compare_at_price.trim()
            ? parseFloat(v.compare_at_price)
            : null,
          stock_quantity: parseInt(v.stock_quantity, 10),
          low_stock_threshold: parseInt(v.low_stock_threshold, 10),
          attributes:
            v.attributes.length > 0
              ? Object.fromEntries(
                  v.attributes
                    .filter((a) => a.key.trim())
                    .map((a) => [a.key.trim(), a.value.trim()]),
                )
              : {},
          is_active: v.is_active,
        })),
        images: images.map((img) => ({
          image_url: img.image_url.trim(),
          alt_text: img.alt_text.trim() || null,
          sort_order: img.sort_order,
          is_primary: img.is_primary,
        })),
        attributes: attributes
          .filter((a) => a.name.trim() && a.value.trim())
          .map((a) => ({
            name: a.name.trim(),
            value: a.value.trim(),
          })),
      }
      await onSave(payload)
    } catch (err) {
      const nextErrors: Record<string, string> = { ...errors }
      if (err instanceof Error) {
        nextErrors.submit = err.message
      } else {
        nextErrors.submit = 'Failed to save product'
      }
      setErrors(nextErrors)
    } finally {
      setIsLoading(false)
    }
  }

  const addVariant = () => {
    setVariants([
      ...variants,
      {
        id: `new-${Date.now()}`,
        sku: '',
        title: '',
        price: '',
        compare_at_price: '',
        stock_quantity: '0',
        low_stock_threshold: '0',
        attributes: [],
        is_active: true,
      },
    ])
  }

  const removeVariant = (id: string) => {
    setVariants((prev) => {
      const next = prev.filter((v) => v.id !== id)
      if (next.length === 0) {
        return [
          {
            id: `new-${Date.now()}`,
            sku: '',
            title: '',
            price: '',
            compare_at_price: '',
            stock_quantity: '0',
            low_stock_threshold: '0',
            attributes: [],
            is_active: true,
          },
        ]
      }
      return next
    })
  }

  const updateVariantField = (id: string, field: keyof VariantRow, value: string) => {
    setVariants((prev) =>
      prev.map((v) => (v.id === id ? { ...v, [field]: value } : v)),
    )
  }

  const addVariantAttribute = (variantId: string) => {
    setVariants((prev) =>
      prev.map((v) =>
        v.id === variantId
          ? {
              ...v,
              attributes: [...v.attributes, { key: '', value: '' }],
            }
          : v,
      ),
    )
  }

  const removeVariantAttribute = (variantId: string, index: number) => {
    setVariants((prev) =>
      prev.map((v) =>
        v.id === variantId
          ? {
              ...v,
              attributes: v.attributes.filter((_, i) => i !== index),
            }
          : v,
      ),
    )
  }

  const updateVariantAttribute = (
    variantId: string,
    attrIndex: number,
    field: 'key' | 'value',
    value: string,
  ) => {
    setVariants((prev) =>
      prev.map((v) => {
        if (v.id !== variantId) return v
        const next = [...v.attributes]
        next[attrIndex] = { ...next[attrIndex], [field]: value }
        return { ...v, attributes: next }
      }),
    )
  }

  const addImage = () => {
    setImages((prev) => {
      const next = [
        ...prev,
        {
          id: `new-${Date.now()}`,
          image_url: '',
          alt_text: '',
          sort_order: prev.length,
          is_primary: prev.length === 0,
        },
      ]
      return next
    })
  }

  const removeImage = (id: string) => {
    setImages((prev) => {
      const next = prev.filter((img) => img.id !== id)
      if (next.length > 0 && !next.some((img) => img.is_primary)) {
        next[0].is_primary = true
      }
      return next
    })
  }

  const setPrimaryImage = (id: string) => {
    setImages((prev) =>
      prev.map((img) => ({ ...img, is_primary: img.id === id })),
    )
  }

  const addAttribute = () => {
    setAttributes([...attributes, { id: `new-${Date.now()}`, name: '', value: '' }])
  }

  const removeAttribute = (id: string) => {
    setAttributes(attributes.filter((a) => a.id !== id))
  }

  const updateAttribute = (id: string, field: 'name' | 'value', value: string) => {
    setAttributes((prev) =>
      prev.map((a) => (a.id === id ? { ...a, [field]: value } : a)),
    )
  }

  const toggleCategory = (categoryId: string) => {
    setCategories((prev) => {
      const existing = prev.find((c) => c.category_id === categoryId)
      if (existing) {
        const next = prev.filter((c) => c.category_id !== categoryId)
        if (existing.is_primary && next.length > 0) {
          next[0].is_primary = true
        }
        return next
      }
      return [
        ...prev,
        { category_id: categoryId, is_primary: prev.length === 0 },
      ]
    })
  }

  const totalStock = useMemo(
    () =>
      variants.reduce(
        (sum, v) => sum + (parseInt(v.stock_quantity, 10) || 0),
        0,
      ),
    [variants],
  )

  if (isViewMode && editingProduct) {
    return <ProductDetailsView product={editingProduct} />
  }

  return (
    <div ref={formScrollRef} className="flex-1 overflow-y-auto px-6 py-6 space-y-7">
      {generalError && (
        <div className="rounded-md bg-error/10 px-4 py-3 text-sm text-error border border-error/20 mb-4 animate-pulse">
          {generalError}
        </div>
      )}
      {errors.submit && (
        <div className="rounded-md bg-error/10 px-4 py-3 text-sm text-error border border-error/20 mb-4">
          {errors.submit}
        </div>
      )}

      {/* Section 1 — Basic Information */}
      <section id="section-basic" className="space-y-3">
        <Card className="border-outline-variant overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              Product Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  className="font-body-sm text-body-sm font-medium text-on-surface"
                  htmlFor="productNameInput"
                >
                  Product Name <span className="text-error">*</span>
                </label>
                <input
                  ref={nameInputRef}
                  id="productNameInput"
                  value={form.name}
                  onChange={handleNameChange}
                  placeholder="e.g. Minimalist Black Photo Frame"
                  className={cn(
                    'w-full h-10 px-3.5 bg-surface-container-lowest border rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all',
                    errors.name ? 'border-error' : 'border-outline-variant/70',
                  )}
                />
                {errors.name ||
                  (fieldErrors.name && (
                    <p className="font-code-sm text-[11px] text-error">
                      {errors.name || fieldErrors.name}
                    </p>
                  ))}
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    className="font-body-sm text-body-sm font-medium text-on-surface"
                    htmlFor="productSlugInput"
                  >
                    Slug <span className="text-error">*</span>
                  </label>
                </div>
                <input
                  id="productSlugInput"
                  value={form.slug}
                  onChange={handleSlugChange}
                  placeholder="e.g. minimalist-black-photo-frame"
                  className={cn(
                    'w-full h-10 px-3.5 bg-surface-container-lowest border rounded-lg font-code-sm text-code-sm text-on-surface uppercase placeholder:text-secondary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all',
                    errors.slug || fieldErrors.slug
                      ? 'border-error'
                      : 'border-outline-variant/70',
                  )}
                />
                {errors.slug ||
                  (fieldErrors.slug && (
                    <p className="font-code-sm text-[11px] text-error">
                      {errors.slug || fieldErrors.slug}
                    </p>
                  ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                className="font-body-sm text-body-sm font-medium text-on-surface"
                htmlFor="brandInput"
              >
                Brand Name
              </label>
              <input
                id="brandInput"
                value={form.brand_name}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    brand_name: e.target.value,
                  }))
                }
                placeholder="e.g. uniqueKarts"
                className="w-full h-10 px-3.5 bg-surface-container-lowest border rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  className="font-body-sm text-body-sm font-medium text-on-surface"
                  htmlFor="shortDescInput"
                >
                  Short Description
                </label>
                <span className="font-code-sm text-[10px] text-secondary">
                  {form.short_description.length}/160
                </span>
              </div>
              <textarea
                id="shortDescInput"
                value={form.short_description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    short_description: e.target.value,
                  }))
                }
                placeholder="Brief product summary..."
                rows={3}
                className="w-full p-3 bg-surface-container-lowest border rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  className="font-body-sm text-body-sm font-medium text-on-surface"
                  htmlFor="descTextarea"
                >
                  Full Description
                </label>
                <span className="font-code-sm text-[10px] text-secondary">
                  {form.description.length}/1000
                </span>
              </div>
              <textarea
                id="descTextarea"
                value={form.description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Describe the material composition, craftsmanship, and specifications..."
                rows={5}
                className="w-full p-3 bg-surface-container-lowest border rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
              />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 2 — Product Categories */}
      <section id="section-categories" className="space-y-3">
        <Card className="border-outline-variant overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              Select Categories
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="space-y-1.5">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {availableCategories.map((cat) => {
                  const isAssigned = categories.some(
                    (c) => c.category_id === cat.id,
                  )
                  const isPrimary = categories.some(
                    (c) => c.category_id === cat.id && c.is_primary,
                  )
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => toggleCategory(cat.id)}
                      className={cn(
                        'flex flex-col items-center gap-1.5 px-3 py-3 rounded-lg border transition-colors text-center min-h-[80px]',
                        isAssigned
                          ? 'bg-primary-container text-on-primary border-primary'
                          : 'bg-surface-container-lowest border-outline-variant/70 text-on-surface-variant hover:bg-surface-container-high',
                      )}
                    >
                      <span className="font-body-sm text-body-sm font-medium truncate">
                        {cat.name}
                      </span>
                      {isPrimary && (
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-primary text-[10px] text-on-primary font-medium">
                          <span className="w-1.5 h-1.5 rounded-full bg-white opacity-80"></span>
                          Primary
                        </span>
                      )}
                      {!isAssigned && (
                        <span className="w-3 h-3 rounded-full border border-outline-variant text-on-surface-variant">
                        </span>
                      )}
                    </button>
                  )
                })}
                {availableCategories.length === 0 && (
                  <div className="col-span-full p-4 rounded-lg bg-surface-container-low/60 text-center text-secondary text-sm">
                    No categories available. Create categories first.
                  </div>
                )}
              </div>
              {errors.categories ||
                (fieldErrors.categories && (
                  <p className="font-code-sm text-[11px] text-error">
                    {errors.categories || fieldErrors.categories}
                  </p>
                ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 3 — Product Variants */}
      <section id="section-variants" className="space-y-3">
        <Card className="border-outline-variant overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <div className="flex items-center gap-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                Product Variants
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="flex justify-end mb-2">
              <button
                onClick={addVariant}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface text-primary font-code-sm text-[11px] font-medium hover:bg-surface-container-high transition-colors border border-outline-variant/60"
                type="button"
              >
                <Plus className="w-3 h-3" /> Add Variant
              </button>
            </div>

            <div className="space-y-3">
              {variants.map((variant, idx) => (
                <Card
                  key={variant.id}
                  className="border-outline-variant overflow-hidden"
                >
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3 px-0">
                    <div className="flex items-center gap-2">
                      <div className="font-code-sm text-code-sm text-secondary font-medium ms-1">
                        Variant {idx + 1}
                      </div>
                    </div>
                    <button
                      onClick={() => removeVariant(variant.id)}
                      className="p-1 rounded text-secondary hover:text-error hover:bg-error-container/40 transition-colors"
                      type="button"
                      title="Remove variant"
                      aria-label={`Remove variant ${idx + 1}`}
                    >
                      <Trash2 className="text-[16px]" />
                    </button>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-code-sm text-code-sm text-secondary block">
                          SKU <span className="text-error">*</span>
                        </label>
                        <input
                          value={variant.sku}
                          onChange={(e) =>
                            updateVariantField(variant.id, 'sku', e.target.value)
                          }
                          placeholder="e.g. MBPF-4X6"
                          className={cn(
                            'w-full h-9 px-2.5 bg-surface-container-lowest border rounded font-code-sm text-code-sm text-on-surface focus:outline-none focus:border-primary transition-all',
                            (errors[`variant_${idx}_sku`] ||
                              fieldErrors[`variant_${idx}_sku`]) &&
                              'border-error',
                          )}
                        />
                        {(errors[`variant_${idx}_sku`] ||
                          fieldErrors[`variant_${idx}_sku`]) && (
                          <p className="font-code-sm text-[11px] text-error">
                            {errors[`variant_${idx}_sku`] ||
                              fieldErrors[`variant_${idx}_sku`]}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-code-sm text-code-sm text-secondary block">
                          Title <span className="text-error">*</span>
                        </label>
                        <input
                          value={variant.title}
                          onChange={(e) =>
                            updateVariantField(variant.id, 'title', e.target.value)
                          }
                          placeholder="e.g. 4 x 6 inches"
                          className={cn(
                            'w-full h-9 px-2.5 bg-surface-container-lowest border rounded font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary transition-all',
                            (errors[`variant_${idx}_title`] ||
                              fieldErrors[`variant_${idx}_title`]) &&
                              'border-error',
                          )}
                        />
                        {(errors[`variant_${idx}_title`] ||
                          fieldErrors[`variant_${idx}_title`]) && (
                          <p className="font-code-sm text-[11px] text-error">
                            {errors[`variant_${idx}_title`] ||
                              fieldErrors[`variant_${idx}_title`]}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-end gap-1">
                          <label className="font-code-sm text-code-sm text-secondary block">
                            Price <span className="text-error">*</span>
                          </label>
                          <span className="font-code-sm text-code-sm text-secondary">
                            {CURRENCY_SYMBOL}
                          </span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 font-code-sm text-code-sm text-secondary">
                            {CURRENCY_SYMBOL}
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={variant.price}
                            onChange={(e) =>
                              updateVariantField(
                                variant.id,
                                'price',
                                e.target.value,
                              )
                            }
                            placeholder="0.00"
                            className={cn(
                              'w-full h-9 pl-8 pr-2.5 bg-surface-container-lowest border rounded font-code-sm text-code-sm text-on-surface focus:outline-none focus:border-primary transition-all',
                              (errors[`variant_${idx}_price`] ||
                                fieldErrors[`variant_${idx}_price`]) &&
                                'border-error',
                            )}
                          />
                        </div>
                        {(errors[`variant_${idx}_price`] ||
                          fieldErrors[`variant_${idx}_price`]) && (
                          <p className="font-code-sm text-[11px] text-error">
                            {errors[`variant_${idx}_price`] ||
                              fieldErrors[`variant_${idx}_price`]}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-end gap-1">
                          <label className="font-code-sm text-code-sm text-secondary block">
                            Compare-at Price
                          </label>
                          <span className="font-code-sm text-code-sm text-secondary">
                            {CURRENCY_SYMBOL}
                          </span>
                        </div>
                        <div className="relative">
                          <span className="absolute left-3 top-2.5 font-code-sm text-code-sm text-secondary">
                            {CURRENCY_SYMBOL}
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={variant.compare_at_price}
                            onChange={(e) =>
                              updateVariantField(
                                variant.id,
                                'compare_at_price',
                                e.target.value,
                              )
                            }
                            placeholder="0.00"
                            className="w-full h-9 pl-8 pr-2.5 bg-surface-container-lowest border rounded font-code-sm text-code-sm text-on-surface focus:outline-none focus:border-primary transition-all"
                          />
                        </div>
                        {(errors[`variant_${idx}_compare_at_price`] ||
                          fieldErrors[`variant_${idx}_compare_at_price`]) && (
                          <p className="font-code-sm text-[11px] text-error">
                            {errors[`variant_${idx}_compare_at_price`] ||
                              fieldErrors[`variant_${idx}_compare_at_price`]}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="font-code-sm text-code-sm text-secondary block">
                          Stock Quantity <span className="text-error">*</span>
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={variant.stock_quantity}
                          onChange={(e) =>
                            updateVariantField(
                              variant.id,
                              'stock_quantity',
                              e.target.value,
                            )
                          }
                          className={cn(
                            'w-full h-9 px-2.5 bg-surface-container-lowest border rounded font-code-sm text-code-sm text-on-surface focus:outline-none focus:border-primary transition-all',
                            (errors[`variant_${idx}_stock`] ||
                              fieldErrors[`variant_${idx}_stock`]) &&
                              'border-error',
                          )}
                        />
                        {(errors[`variant_${idx}_stock`] ||
                          fieldErrors[`variant_${idx}_stock`]) && (
                          <p className="font-code-sm text-[11px] text-error">
                            {errors[`variant_${idx}_stock`] ||
                              fieldErrors[`variant_${idx}_stock`]}
                          </p>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <label className="font-code-sm text-code-sm text-secondary block">
                          Low Stock Threshold
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={variant.low_stock_threshold}
                          onChange={(e) =>
                            updateVariantField(
                              variant.id,
                              'low_stock_threshold',
                              e.target.value,
                            )
                          }
                          className="w-full h-9 px-2.5 bg-surface-container-lowest border rounded font-code-sm text-code-sm text-on-surface focus:outline-none focus:border-primary transition-all"
                        />
                        {(errors[`variant_${idx}_threshold`] ||
                          fieldErrors[`variant_${idx}_threshold`]) && (
                          <p className="font-code-sm text-[11px] text-error">
                            {errors[`variant_${idx}_threshold`] ||
                              fieldErrors[`variant_${idx}_threshold`]}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Variant Attributes (separate visual grouping inside variant card) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="font-code-sm text-code-sm text-secondary font-medium">
                            Variant Attributes
                          </span>
                          <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
                          <span className="font-code-sm text-[10px] text-secondary">
                            Specific to this variant
                          </span>
                        </div>
                        <button
                          onClick={() => addVariantAttribute(variant.id)}
                          className="flex items-center gap-1 px-2 py-1 rounded bg-surface text-primary font-code-sm text-[10px] hover:bg-surface-container-high transition-colors border border-outline-variant/60"
                          type="button"
                          aria-label={`Add attribute to variant ${idx + 1}`}
                        >
                          <Plus className="text-[9px]" /> Add
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {variant.attributes.length === 0 && (
                          <div className="p-3 rounded-lg bg-surface-container-low/60 text-center text-secondary text-sm">
                            No attributes. Example: size, color, material.
                          </div>
                        )}
                        {variant.attributes.map((attr, ai) => (
                          <div
                            key={ai}
                            className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center p-2 rounded-lg border bg-surface-container-low"
                          >
                            <input
                              value={attr.key}
                              onChange={(e) =>
                                updateVariantAttribute(
                                  variant.id,
                                  ai,
                                  'key',
                                  e.target.value,
                                )
                              }
                              placeholder="key"
                              className={cn(
                                'px-2.5 h-8 bg-transparent border-none rounded font-code-sm text-code-sm text-on-surface focus:ring-0 sm:col-span-1',
                                errors[`variant_${idx}_attr_${ai}_key`]
                                  ? 'border-error'
                                  : '',
                              )}
                            />
                            <input
                              value={attr.value}
                              onChange={(e) =>
                                updateVariantAttribute(
                                  variant.id,
                                  ai,
                                  'value',
                                  e.target.value,
                                )
                              }
                              placeholder="value"
                              className={cn(
                                'px-2.5 h-8 bg-transparent border-none rounded font-code-sm text-code-sm text-on-surface focus:ring-0 sm:col-span-1',
                                errors[`variant_${idx}_attr_${ai}_value`]
                                  ? 'border-error'
                                  : '',
                              )}
                            />
                            <button
                              onClick={() =>
                                removeVariantAttribute(variant.id, ai)
                              }
                              className="p-1.5 rounded text-secondary hover:text-error hover:bg-error-container/40 transition-colors"
                              type="button"
                              title="Remove attribute"
                            >
                              <Trash2 className="text-[12px]" />
                            </button>
                          </div>
                        ))}
                        {Object.keys(errors).some(
                          (k) =>
                            k.startsWith(`variant_${idx}_attr_`) &&
                            k.endsWith('_key'),
                        ) && (
                          <p className="font-code-sm text-[11px] text-error">
                            Attribute keys must be unique and non-empty.
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="pt-2 border-t border-outline-variant/40">
                <div className="flex items-center gap-2">
                  <span className="font-code-sm text-code-sm text-secondary">
                    Total Variants: {variants.length} &bull;
                    Total Stock: {totalStock}
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 4 — Product Images */}
      <section id="section-images" className="space-y-3">
        <Card className="border-outline-variant overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              Product Images
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <p className="text-xs text-secondary">
              Recommended: square images, <strong>1200 × 1200 px (1:1)</strong> minimum
              800 × 800, JPG/PNG/WebP. Storefront cards display images in a 1:1
              frame — non-square images get letterboxed with empty space.
            </p>
            <div className="flex justify-end mb-2">
              <button
                onClick={addImage}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface text-primary font-code-sm text-[11px] font-medium hover:bg-surface-container-high transition-colors border border-outline-variant/60"
                type="button"
              >
                <Plus className="w-3 h-3" /> Add Image
              </button>
            </div>

            <div className="space-y-2">
              {images.length === 0 ? (
                <div className="p-4 rounded-lg bg-surface-container-low/60 text-center text-secondary text-sm">
                  No images added. Product images require a publicly accessible URL.
                </div>
              ) : (
                images.map((img, idx) => (
                  <div
                    key={img.id}
                    className="flex items-center justify-between p-2.5 bg-surface-container-lowest border rounded-lg"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container-high">
                        {img.image_url?.trim() ? (
                          <img
                            src={img.image_url}
                            alt=""
                            className="w-full h-full object-cover"
                            onLoad={(e) => {
                              const el = e.currentTarget
                              if (el.naturalWidth > 0) {
                                setImageSizes((prev) => ({
                                  ...prev,
                                  [img.id]: `${el.naturalWidth} × ${el.naturalHeight}`,
                                }))
                              }
                            }}
                            onError={(e) => {
                              ;(e.target as HTMLImageElement).src =
                                'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22 viewBox=%220 0 200 200%22><rect fill=%22%23efeeec%22 width=%22200%22 height=%22200%22/><text fill=%22%23615e59%22 font-size=%2214%22 x=%2250%22 y=%22100%22 text-anchor=%22middle%22>Image</text></svg>'
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-secondary bg-surface-container-low">
                            No image
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <div className="flex items-center gap-2">
                          <input
                            value={img.image_url}
                            onChange={(e) => {
                              const next = [...images]
                              next[idx].image_url = e.target.value
                              setImages(next)
                            }}
                            placeholder="https://example.com/image.jpg"
                            className="flex-1 font-code-sm text-code-sm text-on-surface bg-transparent focus:outline-none"
                          />
                          {img.is_primary && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-primary-container text-on-primary text-[10px] font-semibold border border-primary">
                              Primary Image
                            </span>
                          )}
                        </div>
                        <input
                          value={img.alt_text}
                          onChange={(e) => {
                            const next = [...images]
                            next[idx].alt_text = e.target.value
                            setImages(next)
                          }}
                          placeholder="Alt text"
                          className="font-code-sm text-code-sm text-on-surface bg-transparent focus:outline-none w-full"
                        />
                        {imageSizes[img.id] && (
                          <span className="text-[10px] text-secondary">
                            {imageSizes[img.id]}
                            {(() => {
                              const [w, h] = imageSizes[img.id]
                                .split(' × ')
                                .map(Number)
                              if (w === h && w >= 800)
                                return ' · Square ✓'
                              if (w !== h)
                                return ' · Not square — recommended 1200 × 1200'
                              return ' · Recommended at least 800 × 800'
                            })()}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {!img.is_primary && (
                        <button
                          onClick={() => setPrimaryImage(img.id)}
                          className="p-1.5 rounded-lg text-secondary hover:text-on-surface hover:bg-surface-container-high transition-colors"
                          title="Set as primary"
                          type="button"
                        >
                          <Check className="text-[14px]" />
                        </button>
                      )}
                      <button
                        onClick={() => removeImage(img.id)}
                        className="p-1.5 rounded-lg text-secondary hover:text-error hover:bg-error-container/40 transition-colors"
                        title="Remove image"
                        type="button"
                      >
                        <Trash2 className="text-[16px]" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 5 — Product Attributes */}
      <section id="section-attributes" className="space-y-3">
        <Card className="border-outline-variant overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              Product Attributes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 pt-0">
            <div className="flex justify-end mb-2">
              <button
                onClick={addAttribute}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-surface text-primary font-code-sm text-[11px] font-medium hover:bg-surface-container-high transition-colors border border-outline-variant/60"
                type="button"
              >
                <Plus className="w-3 h-3" /> Add Attribute
              </button>
            </div>

            <div className="space-y-2">
              {attributes.length === 0 && (
                <div className="p-4 rounded-lg bg-surface-container-low/60 text-center text-secondary text-sm">
                  No attributes. Example: Material: Stainless Steel.
                </div>
              )}
              {attributes.map((attr) => (
                <div
                  key={attr.id}
                  className="flex gap-3 p-2.5 bg-surface-container-lowest border rounded-lg"
                >
                  <div className="flex-1">
                    <input
                      value={attr.name}
                      onChange={(e) => updateAttribute(attr.id, 'name', e.target.value)}
                      placeholder="e.g. Material"
                      className="w-full h-9 px-2.5 bg-surface-container-lowest border rounded font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                  <div className="flex-1">
                    <input
                      value={attr.value}
                      onChange={(e) => updateAttribute(attr.id, 'value', e.target.value)}
                      placeholder="e.g. Stainless Steel"
                      className="w-full h-9 px-2.5 bg-surface-container-lowest border rounded font-body-sm text-body-sm text-on-surface focus:outline-none focus:border-primary"
                    />
                  </div>
                  <button
                    onClick={() => removeAttribute(attr.id)}
                    className="p-1.5 rounded-lg text-secondary hover:text-error hover:bg-error-container/40 transition-colors"
                    type="button"
                    title="Remove attribute"
                  >
                    <Trash2 className="text-[16px]" />
                  </button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 6 — SEO Information */}
      <section id="section-seo" className="space-y-3">
        <Card className="border-outline-variant overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Search className="w-4 h-4" />
              SEO Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  className="font-body-sm text-body-sm font-medium text-on-surface"
                  htmlFor="metaTitleInput"
                >
                  Meta Title
                </label>
                <span className="font-code-sm text-[10px] text-secondary">
                  {form.meta_title.length}/{SEO_META_TITLE_MAX}
                </span>
              </div>
              <input
                id="metaTitleInput"
                value={form.meta_title}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, meta_title: e.target.value }))
                }
                placeholder="e.g. Minimalist Black Photo Frame"
                className="w-full h-10 px-3.5 bg-surface-container-lowest border rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  className="font-body-sm text-body-sm font-medium text-on-surface"
                  htmlFor="metaDescriptionInput"
                >
                  Meta Description
                </label>
                <span className="font-code-sm text-[10px] text-secondary">
                  {form.meta_description.length}/{SEO_META_DESCRIPTION_MAX}
                </span>
              </div>
              <textarea
                id="metaDescriptionInput"
                value={form.meta_description}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    meta_description: e.target.value,
                  }))
                }
                placeholder="Shop minimalist black photo frames online..."
                rows={3}
                className="w-full p-3 bg-surface-container-lowest border rounded-lg font-body-sm text-body-sm text-on-surface placeholder:text-secondary focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all resize-none"
              />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 7 — Product Visibility */}
      <section id="section-visibility" className="space-y-3">
        <Card className="border-outline-variant overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              Product Visibility
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-0">
            <div className="space-y-1.5">
              <div className="grid grid-cols-3 gap-3">
                {(['draft', 'active', 'archived'] as ProductStatus[]).map(
                  (status) => {
                    const labels: Record<string, { title: string; desc: string }> = {
                      draft: {
                        title: 'Draft',
                        desc: 'Hidden from storefront, saved in catalog',
                      },
                      active: {
                        title: 'Active',
                        desc: 'Published across all sales channels',
                      },
                      archived: {
                        title: 'Archived',
                        desc: 'Hidden from storefront, retained in catalog',
                      },
                    }
                    const label = labels[status]
                    return (
                      <label
                        key={status}
                        className={`relative flex flex-col p-3.5 rounded-xl border transition-all ${
                          form.status === status
                            ? 'border-2'
                            : 'border-outline-variant/80 bg-surface-container-lowest hover:border-outline-variant'
                        } cursor-pointer`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-2 h-2 rounded-full ${
                                form.status === status ? 'bg-primary' : 'bg-outline'
                              }`}
                            ></span>
                            <span className="font-body-sm text-body-sm font-medium text-on-surface">
                              {label.title}
                            </span>
                          </div>
                          <input
                            name="product_status"
                            type="radio"
                            value={status}
                            checked={form.status === status}
                            onChange={() =>
                              setForm((prev) => ({ ...prev, status }))
                            }
                            className="w-4 h-4 text-primary accent-primary cursor-pointer"
                          />
                        </div>
                        <span className="font-code-sm text-code-sm text-secondary leading-snug">
                          {label.desc}
                        </span>
                      </label>
                    )
                  },
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={() =>
                      setForm((prev) => ({
                        ...prev,
                        is_featured: !prev.is_featured,
                      }))
                    }
                    className="w-4 h-4 rounded text-primary accent-primary cursor-pointer"
                  />
                  <span className="font-body-sm text-body-sm text-on-surface">
                    Featured Product
                  </span>
                </label>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_new_arrival}
                    onChange={() =>
                      setForm((prev) => ({
                        ...prev,
                        is_new_arrival: !prev.is_new_arrival,
                      }))
                    }
                    className="w-4 h-4 rounded text-primary accent-primary cursor-pointer"
                  />
                  <span className="font-body-sm text-body-sm text-on-surface">
                    New Arrival
                  </span>
                </label>
              </div>
              <div className="flex items-center gap-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.is_bestseller}
                    onChange={() =>
                      setForm((prev) => ({
                        ...prev,
                        is_bestseller: !prev.is_bestseller,
                      }))
                    }
                    className="w-4 h-4 rounded text-primary accent-primary cursor-pointer"
                  />
                  <span className="font-body-sm text-body-sm text-on-surface">
                    Bestseller
                  </span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Fixed Footer */}
      <div className="p-5 border-t border-outline-variant/60 bg-surface-container-lowest flex items-center justify-between flex-shrink-0 sticky bottom-0">
        <div className="flex items-center gap-1.5 text-secondary">
          <kbd className="px-1.5 py-0.5 rounded bg-surface-container-high font-code-sm text-[10px] text-on-surface-variant font-medium border border-outline-variant/60 shadow-xs">
            Esc
          </kbd>
          <span className="font-body-sm text-[12px]">to cancel</span>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-outline-variant hover:bg-surface-container-low font-body-sm text-body-sm font-medium text-on-surface transition-colors cursor-pointer"
            type="button"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isLoading}
            className="px-5 py-2 rounded-lg bg-primary-container text-on-primary hover:bg-primary font-body-sm text-body-sm font-medium shadow-sm transition-all flex items-center gap-2 cursor-pointer"
            type="button"
          >
            {isLoading ? (
              <>
                <span className="flex items-center justify-center gap-2">
                  <svg
                    className="animate-spin h-4 w-4 text-on-primary"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 2 5.373 2 12h4zm2 5.303V4.698h4.603v9.304z"
                    ></path>
                  </svg>
                  Saving…
                </span>
              </>
            ) : (
              <span className="flex items-center gap-2">
                <Check className="text-[16px]" />
                <span>Save Product</span>
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
