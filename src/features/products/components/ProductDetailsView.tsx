import { useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  FolderTree,
  Globe,
  ImageOff,
  PackageCheck,
  Search,
  Tag,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type {
  BackendImage,
  BackendProductDetail,
  BackendVariant,
  ProductStatus,
} from '@/features/products/types/product.types'

interface ProductDetailsViewProps {
  product: BackendProductDetail
}

const CURRENCY_SYMBOL = '₹'

const IMAGE_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22400%22 height=%22400%22 viewBox=%220 0 400 400%22><rect fill=%22%23efeeec%22 width=%22400%22 height=%22400%22/><text fill=%22%23615e59%22 font-family=%22sans-serif%22 font-size=%2216%22 x=%22200%22 y=%22205%22 text-anchor=%22middle%22>Image unavailable</text></svg>'

const STATUS_META: Record<
  ProductStatus,
  { label: string; dot: string; pill: string }
> = {
  active: {
    label: 'Active',
    dot: 'bg-primary',
    pill: 'bg-secondary-container text-on-surface',
  },
  draft: {
    label: 'Draft',
    dot: 'bg-secondary',
    pill: 'bg-surface-container-high text-on-surface-variant',
  },
  archived: {
    label: 'Archived',
    dot: 'bg-outline-variant',
    pill: 'bg-surface-container text-secondary',
  },
}

function formatMoney(value: number | string | null | undefined): string {
  if (value == null || value === '') return '—'
  const numeric = Number(value)
  if (!Number.isFinite(numeric)) return '—'
  return `${CURRENCY_SYMBOL}${numeric.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function formatDateTime(value: string | null | undefined): string {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function EmptyValue({ text = 'Not specified' }: { text?: string }) {
  return <span className="text-secondary/75 italic font-normal">{text}</span>
}

function SectionHeading({
  eyebrow,
  title,
  count,
  description,
}: {
  eyebrow: string
  title: string
  count?: number
  description?: string
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 pb-3 border-b border-outline-variant/50">
      <div>
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary block">
          {eyebrow}
        </span>
        <h2 className="font-headline-md text-headline-md text-on-surface mt-0.5 flex items-center gap-2">
          <span>{title}</span>
          {count !== undefined && (
            <span className="font-code-sm text-code-sm text-secondary font-normal tabular-nums">
              ({count})
            </span>
          )}
        </h2>
      </div>
      {description && (
        <p className="font-body-sm text-body-sm text-secondary">{description}</p>
      )}
    </div>
  )
}

function FieldItem({
  label,
  value,
  mono = false,
  className,
}: {
  label: string
  value: React.ReactNode
  mono?: boolean
  className?: string
}) {
  return (
    <div className={cn('flex flex-col gap-1 min-w-0', className)}>
      <dt className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
        {label}
      </dt>
      <dd
        className={cn(
          'text-on-surface break-words',
          mono ? 'font-code-sm text-code-sm' : 'font-body-sm text-body-sm',
        )}
      >
        {value}
      </dd>
    </div>
  )
}

function getVariantAvailability(variant: BackendVariant): {
  label: string
  tone: 'ok' | 'low' | 'out' | 'inactive'
} {
  if (!variant.is_active) {
    return { label: 'Inactive', tone: 'inactive' }
  }
  if (variant.stock_quantity <= 0) {
    return { label: 'Out of Stock', tone: 'out' }
  }
  if (variant.stock_quantity <= variant.low_stock_threshold) {
    return { label: 'Low Stock', tone: 'low' }
  }
  return { label: 'In Stock', tone: 'ok' }
}

export default function ProductDetailsView({ product }: ProductDetailsViewProps) {
  const sortedImages = useMemo<BackendImage[]>(() => {
    return [...(product.images ?? [])].sort((a, b) => {
      if (a.is_primary !== b.is_primary) return a.is_primary ? -1 : 1
      return a.sort_order - b.sort_order
    })
  }, [product.images])

  const [selectedImageId, setSelectedImageId] = useState<string | null>(null)

  const activeImage =
    sortedImages.find((img) => img.id === selectedImageId) ?? sortedImages[0] ?? null

  const variants = useMemo(() => product.variants ?? [], [product.variants])
  const activeVariants = useMemo(
    () => variants.filter((v) => v.is_active),
    [variants],
  )
  const categories = product.categories ?? []
  const attributes = product.attributes ?? []

  const primaryCategory =
    categories.find((c) => c.is_primary) ?? categories[0] ?? null

  const pricingSummary = useMemo(() => {
    const source = activeVariants.length > 0 ? activeVariants : variants
    if (source.length === 0) {
      return {
        minPrice: null as number | null,
        maxPrice: null as number | null,
        compareAt: null as number | null,
        hasRange: false,
      }
    }
    const prices = source.map((v) => Number(v.price)).filter(Number.isFinite)
    const minPrice = prices.length > 0 ? Math.min(...prices) : null
    const maxPrice = prices.length > 0 ? Math.max(...prices) : null

    const matchingMinVariant = source.find((v) => Number(v.price) === minPrice)
    const compareAt =
      matchingMinVariant?.compare_at_price != null
        ? Number(matchingMinVariant.compare_at_price)
        : null

    return {
      minPrice,
      maxPrice,
      compareAt,
      hasRange: minPrice != null && maxPrice != null && minPrice !== maxPrice,
    }
  }, [activeVariants, variants])

  const inventorySummary = useMemo(() => {
    const totalStockAll = variants.reduce((sum, v) => sum + v.stock_quantity, 0)
    const totalStockActive = activeVariants.reduce(
      (sum, v) => sum + v.stock_quantity,
      0,
    )
    const thresholds = variants.map((v) => v.low_stock_threshold)
    const minThreshold = thresholds.length > 0 ? Math.min(...thresholds) : null
    const maxThreshold = thresholds.length > 0 ? Math.max(...thresholds) : null
    const lowStockVariants = activeVariants.filter(
      (v) => v.stock_quantity > 0 && v.stock_quantity <= v.low_stock_threshold,
    ).length
    const outOfStockVariants = activeVariants.filter(
      (v) => v.stock_quantity <= 0,
    ).length

    let availability = 'No variants'
    if (variants.length > 0) {
      if (activeVariants.length === 0) availability = 'No active variants'
      else if (totalStockActive <= 0) availability = 'Out of stock'
      else if (lowStockVariants > 0 || outOfStockVariants > 0) {
        availability = 'Partially low / out of stock'
      } else {
        availability = 'In stock'
      }
    }

    return {
      totalStockAll,
      totalStockActive,
      minThreshold,
      maxThreshold,
      lowStockVariants,
      outOfStockVariants,
      availability,
    }
  }, [activeVariants, variants])

  const primarySku = useMemo(() => {
    const firstActive = activeVariants[0] ?? variants[0]
    return firstActive?.sku ?? null
  }, [activeVariants, variants])

  const statusMeta = STATUS_META[product.status] ?? STATUS_META.draft

  const seoPreviewTitle = (product.meta_title?.trim() || product.name).trim()
  const seoPreviewDescription = (
    product.meta_description?.trim() ||
    product.short_description?.trim() ||
    product.description?.trim() ||
    ''
  ).trim()

  const discountPercent =
    pricingSummary.minPrice != null &&
    pricingSummary.compareAt != null &&
    pricingSummary.compareAt > pricingSummary.minPrice
      ? Math.round(
          ((pricingSummary.compareAt - pricingSummary.minPrice) /
            pricingSummary.compareAt) *
            100,
        )
      : null

  return (
    <div className="flex flex-col gap-10 pb-12">
      {/* B. Product Overview — Editorial 2-column showcase */}
      <section
        aria-label="Product Overview"
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-6"
      >
        {/* Left: Primary Image + Gallery Switcher */}
        <div className="lg:col-span-5 flex flex-col gap-3">
          <div className="relative aspect-[4/3] w-full rounded-lg overflow-hidden bg-surface-container-low border border-outline-variant/40">
            {activeImage?.image_url?.trim() ? (
              <img
                src={activeImage.image_url}
                alt={activeImage.alt_text || product.name}
                className="w-full h-full object-cover object-center"
                onError={(e) => {
                  ;(e.target as HTMLImageElement).src = IMAGE_FALLBACK
                }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-secondary">
                <ImageOff className="w-7 h-7 stroke-[1.5]" />
                <span className="font-body-sm text-body-sm">No product images uploaded</span>
              </div>
            )}
            {activeImage?.is_primary && (
              <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-primary-container/90 text-on-primary font-label-sm text-[10px] uppercase tracking-wider">
                Primary Image
              </span>
            )}
          </div>

          {sortedImages.length > 1 && (
            <div
              className="grid grid-cols-5 sm:grid-cols-6 gap-2"
              role="group"
              aria-label="Product image thumbnails"
            >
              {sortedImages.map((img, idx) => {
                const isSelected = activeImage?.id === img.id
                return (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImageId(img.id)}
                    aria-pressed={isSelected}
                    aria-label={`View image ${idx + 1}${img.is_primary ? ' (primary)' : ''}`}
                    className={cn(
                      'relative aspect-square rounded-md overflow-hidden bg-surface-container-low border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer',
                      isSelected
                        ? 'border-primary ring-1 ring-primary'
                        : 'border-outline-variant/50 hover:border-outline-variant',
                    )}
                  >
                    <img
                      src={img.image_url}
                      alt={img.alt_text || `${product.name} thumbnail ${idx + 1}`}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).src = IMAGE_FALLBACK
                      }}
                    />
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Right: Primary Identity, Pricing & Key Indicators */}
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-medium',
                  statusMeta.pill,
                )}
              >
                <span className={cn('w-1.5 h-1.5 rounded-full', statusMeta.dot)} />
                {statusMeta.label}
              </span>
              {product.deleted_at && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container font-label-sm text-label-sm font-medium">
                  Soft Deleted
                </span>
              )}
              {product.brand_name && (
                <span className="font-code-sm text-code-sm uppercase tracking-wider text-secondary">
                  {product.brand_name}
                </span>
              )}
            </div>

            <div>
              <h2 className="font-display-lg text-display-lg text-on-surface tracking-tight">
                {product.name}
              </h2>
              <p className="font-code-sm text-code-sm text-secondary mt-1">
                /{product.slug}
              </p>
            </div>

            {product.short_description && (
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed max-w-2xl">
                {product.short_description}
              </p>
            )}

            {/* Pricing Headline */}
            <div className="pt-2 flex flex-wrap items-baseline gap-3">
              <span className="font-display-lg text-[28px] leading-none text-on-surface font-semibold tabular-nums">
                {pricingSummary.minPrice == null
                  ? '—'
                  : pricingSummary.hasRange
                    ? `${formatMoney(pricingSummary.minPrice)} – ${formatMoney(pricingSummary.maxPrice)}`
                    : formatMoney(pricingSummary.minPrice)}
              </span>
              {pricingSummary.compareAt != null && !pricingSummary.hasRange && (
                <span className="font-body-md text-body-md text-secondary line-through tabular-nums">
                  {formatMoney(pricingSummary.compareAt)}
                </span>
              )}
              {discountPercent != null && !pricingSummary.hasRange && (
                <span className="font-code-sm text-code-sm text-on-tertiary-fixed bg-tertiary-fixed px-2 py-0.5 rounded">
                  -{discountPercent}% vs compare-at
                </span>
              )}
            </div>
          </div>

          {/* Overview Key Specs Strip */}
          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-5 border-t border-outline-variant/50">
            <FieldItem
              label="Primary SKU"
              mono
              value={primarySku || <EmptyValue text="None" />}
            />
            <FieldItem
              label="Primary Category"
              value={
                primaryCategory?.category?.name || (
                  <EmptyValue text="Uncategorized" />
                )
              }
            />
            <FieldItem
              label="Active Stock"
              value={
                <span className="tabular-nums font-medium">
                  {inventorySummary.totalStockActive} units
                </span>
              }
            />
            <FieldItem
              label="Variants"
              value={
                <span className="tabular-nums">
                  {activeVariants.length} active / {variants.length} total
                </span>
              }
            />
          </dl>
        </div>
      </section>

      {/* C1. Basic Information & Visibility */}
      <section aria-labelledby="heading-basic-info" className="space-y-4">
        <SectionHeading
          eyebrow="01 • Catalog Identity"
          title="Basic Information & Visibility"
        />
        <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
            <FieldItem label="Product Name" value={product.name} />
            <FieldItem label="URL Slug" mono value={product.slug} />
            <FieldItem
              label="Brand Name"
              value={product.brand_name || <EmptyValue />}
            />
            <FieldItem
              label="Primary SKU"
              mono
              value={primarySku || <EmptyValue />}
            />
            <FieldItem
              label="Publication Status"
              value={<span className="capitalize font-medium">{product.status}</span>}
            />
            <FieldItem
              label="Featured"
              value={
                <span className={product.is_featured ? 'font-medium text-on-surface' : 'text-secondary'}>
                  {product.is_featured ? 'Yes — Highlighted in catalog' : 'No'}
                </span>
              }
            />
            <FieldItem
              label="New Arrival"
              value={
                <span className={product.is_new_arrival ? 'font-medium text-on-surface' : 'text-secondary'}>
                  {product.is_new_arrival ? 'Yes — Marked as new arrival' : 'No'}
                </span>
              }
            />
            <FieldItem
              label="Bestseller"
              value={
                <span className={product.is_bestseller ? 'font-medium text-on-surface' : 'text-secondary'}>
                  {product.is_bestseller ? 'Yes — Marked as bestseller' : 'No'}
                </span>
              }
            />
          </dl>
        </div>
      </section>

      {/* C2. Description */}
      <section aria-labelledby="heading-description" className="space-y-4">
        <SectionHeading
          eyebrow="02 • Editorial Copy"
          title="Product Descriptions"
        />
        <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 space-y-1.5">
            <h3 className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Short Description
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface leading-relaxed whitespace-pre-line">
              {product.short_description?.trim() ? (
                product.short_description
              ) : (
                <EmptyValue text="No short description provided." />
              )}
            </p>
          </div>
          <div className="lg:col-span-8 lg:border-l lg:border-outline-variant/50 lg:pl-6 space-y-1.5">
            <h3 className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
              Full Description
            </h3>
            <div className="font-body-md text-body-md text-on-surface leading-relaxed whitespace-pre-line max-w-3xl">
              {product.description?.trim() ? (
                product.description
              ) : (
                <EmptyValue text="No full product description provided." />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* C3 & C4. Categories + Pricing & Inventory (balanced editorial split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <section className="lg:col-span-5 space-y-4">
          <SectionHeading
            eyebrow="03 • Taxonomy"
            title="Categories"
            count={categories.length}
          />
          <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl divide-y divide-outline-variant/40">
            {categories.length === 0 ? (
              <div className="p-6 flex items-center gap-3 text-secondary">
                <FolderTree className="w-4 h-4 shrink-0" />
                <span className="font-body-sm text-body-sm">
                  No categories assigned to this product.
                </span>
              </div>
            ) : (
              categories.map((entry) => (
                <div
                  key={entry.category_id}
                  className="p-4 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-body-md text-body-md font-medium text-on-surface truncate">
                        {entry.category?.name || 'Unnamed category'}
                      </span>
                      {entry.is_primary && (
                        <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary font-label-sm text-[10px] uppercase tracking-wider">
                          Primary
                        </span>
                      )}
                    </div>
                    <p className="font-code-sm text-code-sm text-secondary truncate">
                      Slug: {entry.category?.slug || '—'}
                    </p>
                    <p className="font-code-sm text-[11px] text-secondary/80 truncate">
                      ID: {entry.category_id}
                    </p>
                  </div>
                  <span className="font-label-sm text-label-sm text-secondary shrink-0">
                    {entry.is_primary ? 'Primary tier' : 'Secondary'}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="lg:col-span-7 space-y-4">
          <SectionHeading
            eyebrow="04 • Commercial & Stock"
            title="Pricing & Inventory Summary"
          />
          <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-6">
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-5">
              <FieldItem
                label="Selling Price"
                value={
                  <span className="font-headline-sm text-[15px] font-semibold tabular-nums">
                    {pricingSummary.minPrice == null
                      ? '—'
                      : pricingSummary.hasRange
                        ? `${formatMoney(pricingSummary.minPrice)} – ${formatMoney(pricingSummary.maxPrice)}`
                        : formatMoney(pricingSummary.minPrice)}
                  </span>
                }
              />
              <FieldItem
                label="Compare-at Price"
                value={
                  <span className="tabular-nums">
                    {pricingSummary.compareAt != null
                      ? formatMoney(pricingSummary.compareAt)
                      : '—'}
                  </span>
                }
              />
              <FieldItem
                label="Availability"
                value={
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    {inventorySummary.totalStockActive > 0 ? (
                      <PackageCheck className="w-4 h-4 text-primary" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-error" />
                    )}
                    {inventorySummary.availability}
                  </span>
                }
              />
              <FieldItem
                label="Active Stock"
                value={
                  <span className="tabular-nums font-medium">
                    {inventorySummary.totalStockActive} units
                  </span>
                }
              />
              <FieldItem
                label="Total Stock (All Variants)"
                value={
                  <span className="tabular-nums">
                    {inventorySummary.totalStockAll} units
                  </span>
                }
              />
              <FieldItem
                label="Low Stock Threshold"
                value={
                  <span className="tabular-nums">
                    {inventorySummary.minThreshold == null
                      ? '—'
                      : inventorySummary.minThreshold === inventorySummary.maxThreshold
                        ? `${inventorySummary.minThreshold} units`
                        : `${inventorySummary.minThreshold} – ${inventorySummary.maxThreshold} units`}
                  </span>
                }
              />
            </dl>
          </div>
        </section>
      </div>

      {/* C5. Variants Table */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="05 • SKUs & Configurations"
          title="Product Variants"
          count={variants.length}
          description="Read-only variant pricing, stock levels, thresholds, and option attributes"
        />
        <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl overflow-hidden">
          {variants.length === 0 ? (
            <div className="p-8 text-center text-secondary font-body-sm text-body-sm">
              No variants configured for this product.
            </div>
          ) : (
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-low border-b border-outline-variant/50 text-secondary">
                    <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
                      Variant / ID
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
                      SKU
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
                      Price
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
                      Compare-at
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
                      Stock / Threshold
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
                      Attributes
                    </th>
                    <th className="py-3 px-4 font-label-sm text-label-sm uppercase tracking-wider font-medium" scope="col">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40 font-body-sm text-body-sm">
                  {variants.map((variant, index) => {
                    const availability = getVariantAvailability(variant)
                    const attrEntries =
                      variant.attributes && typeof variant.attributes === 'object'
                        ? Object.entries(variant.attributes)
                        : []

                    return (
                      <tr key={variant.id} className="align-top">
                        <td className="py-3.5 px-4 min-w-[180px]">
                          <div className="font-medium text-on-surface">
                            {variant.title?.trim() || `Variant ${index + 1}`}
                          </div>
                          <div className="font-code-sm text-[11px] text-secondary mt-0.5 break-all">
                            {variant.id}
                          </div>
                          <div className="font-code-sm text-[10px] text-secondary/75 mt-0.5">
                            Updated {formatDateTime(variant.updated_at)}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-code-sm text-code-sm text-on-surface">
                          {variant.sku}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap font-medium text-on-surface tabular-nums">
                          {formatMoney(variant.price)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap text-secondary tabular-nums">
                          {formatMoney(variant.compare_at_price)}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="tabular-nums font-medium text-on-surface">
                            {variant.stock_quantity} units
                          </div>
                          <div className="font-code-sm text-[11px] text-secondary tabular-nums">
                            Min threshold: {variant.low_stock_threshold}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 min-w-[180px]">
                          {attrEntries.length === 0 ? (
                            <EmptyValue text="None" />
                          ) : (
                            <div className="flex flex-wrap gap-1.5">
                              {attrEntries.map(([key, val]) => (
                                <span
                                  key={key}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container-low border border-outline-variant/50 font-code-sm text-[11px] text-on-surface"
                                >
                                  <span className="text-secondary">{key}:</span>
                                  <span>{String(val)}</span>
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1 items-start">
                            <span
                              className={cn(
                                'inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label-sm text-[11px]',
                                variant.is_active
                                  ? 'bg-secondary-container text-on-surface'
                                  : 'bg-surface-container-high text-secondary',
                              )}
                            >
                              {variant.is_active ? 'Active' : 'Inactive'}
                            </span>
                            <span
                              className={cn(
                                'font-code-sm text-[11px]',
                                availability.tone === 'out'
                                  ? 'text-error'
                                  : availability.tone === 'low'
                                    ? 'text-on-tertiary-fixed'
                                    : 'text-secondary',
                              )}
                            >
                              {availability.label}
                            </span>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* C6. Product Attributes (Structured Specification List) */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="06 • Specifications"
          title="Product Attributes"
          count={attributes.length}
        />
        <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl overflow-hidden">
          {attributes.length === 0 ? (
            <div className="p-6 flex items-center gap-3 text-secondary">
              <Tag className="w-4 h-4 shrink-0" />
              <span className="font-body-sm text-body-sm">
                No product specifications or attributes recorded.
              </span>
            </div>
          ) : (
            <dl className="divide-y divide-outline-variant/40">
              {attributes.map((attr) => (
                <div
                  key={attr.id}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4 px-6 py-3.5 items-baseline"
                >
                  <dt className="sm:col-span-4 font-body-sm text-body-sm font-medium text-secondary">
                    {attr.name}
                  </dt>
                  <dd className="sm:col-span-5 font-body-sm text-body-sm text-on-surface break-words">
                    {attr.value}
                  </dd>
                  <dd className="sm:col-span-3 sm:text-right font-code-sm text-[11px] text-secondary/75 break-all">
                    {attr.id}
                  </dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </section>

      {/* C7. Product Images Gallery */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="07 • Media Assets"
          title="Product Images"
          count={sortedImages.length}
        />
        {sortedImages.length === 0 ? (
          <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-8 flex flex-col items-center justify-center gap-2 text-secondary">
            <ImageOff className="w-6 h-6 stroke-[1.5]" />
            <p className="font-body-sm text-body-sm">
              No media assets attached to this product.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {sortedImages.map((img) => (
              <article
                key={img.id}
                className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-surface-container-low border-b border-outline-variant/40">
                  <img
                    src={img.image_url}
                    alt={img.alt_text || product.name}
                    className="w-full h-full object-cover object-center"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).src = IMAGE_FALLBACK
                    }}
                  />
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                    {img.is_primary && (
                      <span className="px-2 py-0.5 rounded bg-primary-container text-on-primary font-label-sm text-[10px] uppercase tracking-wider">
                        Primary
                      </span>
                    )}
                    <span className="px-2 py-0.5 rounded bg-surface/90 text-on-surface font-code-sm text-[10px] border border-outline-variant/50 tabular-nums">
                      Order: {img.sort_order}
                    </span>
                  </div>
                </div>
                <dl className="p-4 space-y-2.5 text-xs flex-1">
                  <FieldItem
                    label="Alt Text"
                    value={img.alt_text?.trim() || <EmptyValue text="No alt text" />}
                  />
                  <div className="flex flex-col gap-1 min-w-0">
                    <dt className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                      Image URL
                    </dt>
                    <dd className="min-w-0">
                      <a
                        href={img.image_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-code-sm text-[11px] text-on-surface hover:underline break-all"
                      >
                        <span className="line-clamp-2">{img.image_url}</span>
                        <ExternalLink className="w-3 h-3 shrink-0 text-secondary" />
                      </a>
                    </dd>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant/40">
                    <FieldItem label="Image ID" mono value={<span className="truncate block">{img.id}</span>} />
                    <FieldItem label="Created" value={formatDateTime(img.created_at)} />
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* C8. SEO Information */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="08 • Search Optimization"
          title="SEO Information"
        />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-6 space-y-5">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                  Meta Title
                </span>
                <span className="font-code-sm text-[11px] text-secondary tabular-nums">
                  {(product.meta_title ?? '').length}/60 chars
                </span>
              </div>
              <p className="font-body-md text-body-md text-on-surface">
                {product.meta_title?.trim() || (
                  <EmptyValue text="Not configured (falls back to product name)" />
                )}
              </p>
            </div>
            <div className="space-y-1 pt-4 border-t border-outline-variant/40">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
                  Meta Description
                </span>
                <span className="font-code-sm text-[11px] text-secondary tabular-nums">
                  {(product.meta_description ?? '').length}/160 chars
                </span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface leading-relaxed">
                {product.meta_description?.trim() || (
                  <EmptyValue text="Not configured" />
                )}
              </p>
            </div>
          </div>

          {/* Search Engine Listing Preview */}
          <div className="lg:col-span-5 bg-surface-container-low/60 border border-outline-variant/60 rounded-xl p-6 space-y-2">
            <div className="flex items-center gap-1.5 text-secondary font-label-sm text-label-sm uppercase tracking-wider">
              <Search className="w-3.5 h-3.5" />
              <span>Search Snippet Preview</span>
            </div>
            <div className="pt-2 space-y-1">
              <div className="flex items-center gap-1.5 font-code-sm text-[11px] text-secondary truncate">
                <Globe className="w-3 h-3 shrink-0" />
                <span>storefront / products / {product.slug}</span>
              </div>
              <div className="font-headline-md text-[16px] text-on-surface font-medium leading-snug line-clamp-1">
                {seoPreviewTitle}
              </div>
              <p className="font-body-sm text-body-sm text-secondary leading-relaxed line-clamp-3">
                {seoPreviewDescription || 'No description available for search preview.'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* C9. Product Metadata */}
      <section className="space-y-4">
        <SectionHeading
          eyebrow="09 • System Record"
          title="Product Metadata"
        />
        <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-xl p-6">
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <FieldItem label="Product ID" mono value={product.id} />
            <FieldItem label="Created At" value={formatDateTime(product.created_at)} />
            <FieldItem label="Last Updated" value={formatDateTime(product.updated_at)} />
            <FieldItem
              label="Archive / Deletion State"
              value={
                product.deleted_at ? (
                  <span className="text-error font-medium">
                    Deleted on {formatDateTime(product.deleted_at)}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-on-surface">
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary" />
                    Active record (not deleted)
                  </span>
                )
              }
            />
          </dl>
        </div>
      </section>
    </div>
  )
}
