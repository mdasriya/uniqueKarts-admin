import {
  Flame,
  MoreHorizontal,
  Sparkles,
  Star,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Product, ProductStatus } from '@/features/products/types/product.types'
import ProductRowActions from './ProductRowActions'

const STATUS_BADGE: Record<ProductStatus, { bg: string; text: string; dot: string; label: string }> = {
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
    bg: 'bg-surface-container-highest',
    text: 'text-secondary',
    dot: 'bg-outline-variant',
    label: 'Archived',
  },
}

interface ProductsTableProps {
  products: Product[]
  /** Product IDs with ≥1 low/out-of-stock active variant (from backend). */
  lowStockProductIds?: Set<string>
  selectedIds: string[]
  onSelect: (id: string, checked: boolean) => void
  onSelectAll: (checked: boolean) => void
  onRowAction: (
    action: 'view' | 'edit' | 'inventory' | 'archive' | 'permanent-delete',
    product: Product,
  ) => void
  openMenuIds: Set<string>
  onToggleMenu: (id: string) => void
}

const IMAGE_FALLBACK =
  'data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22200%22 height=%22200%22 viewBox=%220 0 200 200%22><rect fill=%22%23efeeec%22 width=%22200%22 height=%22200%22/><text fill=%22%23615e59%22 font-size=%2214%22 x=%2250%22 y=%22100%22 text-anchor=%22middle%22>Image</text></svg>'

export default function ProductsTable({
  products,
  lowStockProductIds,
  selectedIds,
  onSelect,
  onSelectAll,
  onRowAction,
  openMenuIds,
  onToggleMenu,
}: ProductsTableProps) {
  const isAllSelected =
    products.length > 0 && products.every((p) => selectedIds.includes(p.id))

  const renderThumbnail = (imageUrl: string | undefined) => {
    if (!imageUrl?.trim()) {
      return (
        <div className="w-full h-full flex items-center justify-center text-[10px] text-secondary bg-surface-container-low">
          No image
        </div>
      )
    }
    return (
      <img
        src={imageUrl}
        alt=""
        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        onError={(e) => {
          ;(e.target as HTMLImageElement).src = IMAGE_FALLBACK
        }}
      />
    )
  }

  return (
    <div className="overflow-x-auto w-full">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low text-secondary">
            <th className="py-3 pl-4 pr-1 w-10" scope="col">
              <input
                type="checkbox"
                checked={isAllSelected}
                onChange={(e) => onSelectAll(e.target.checked)}
                className="w-4 h-4 rounded bg-surface-container-lowest text-primary accent-[#8b735d] cursor-pointer focus:ring-0 focus:outline-none"
              />
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Product
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Category
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              SKU
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Stock
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Price
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Status
            </th>
            <th className="py-3 px-2 font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Last Updated
            </th>
            <th className="py-3 pl-2 pr-4 text-right font-label-sm text-label-sm uppercase tracking-wider text-secondary font-medium" scope="col">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-surface-container font-body-sm text-body-sm text-on-surface">
          {products.map((product) => {
            const isSelected = selectedIds.includes(product.id)
            const badge = STATUS_BADGE[product.status]
            const isMenuOpen = openMenuIds.has(product.id)
            return (
              <tr
                key={product.id}
                className="hover:bg-surface-container-low/50 transition-colors group"
              >
                <td className="py-3.5 pl-4 pr-1">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={(e) => onSelect(product.id, e.target.checked)}
                    className="w-4 h-4 rounded bg-surface-container-lowest text-primary accent-[#8b735d] cursor-pointer focus:ring-0 focus:outline-none"
                  />
                </td>
                <td className="py-3.5 px-2 min-w-[280px]">
                  <div className="flex items-start gap-2">
                    <div className="relative w-11 h-11 rounded-lg overflow-hidden flex-shrink-0 bg-surface-container-high shadow-inner">
                      {renderThumbnail(product.imageUrl)}
                    </div>
                    <div className="flex flex-col min-w-0 max-w-[240px]">
                      <span className="font-headline-md text-[16px] leading-snug text-on-surface font-medium truncate group-hover:text-primary transition-colors">
                        {product.name}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                        {product.brand_name && (
                          <span className="font-code-sm text-code-sm text-secondary uppercase tracking-wider">
                            {product.brand_name}
                          </span>
                        )}
                        {product.is_featured && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-primary-container text-on-primary">
                            <Star className="text-[10px]" />
                            Featured
                          </span>
                        )}
                        {product.is_new_arrival && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-secondary-container text-on-surface-variant">
                            <Sparkles className="text-[10px]" />
                            New
                          </span>
                        )}
                        {product.is_bestseller && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-medium bg-tertiary-fixed text-on-tertiary-fixed">
                            <Flame className="text-[10px]" />
                            Bestseller
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-2 whitespace-nowrap">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-surface-container font-label-sm text-label-sm text-on-surface-variant">
                    {product.category}
                  </span>
                </td>
                <td className="py-3.5 px-2 whitespace-nowrap font-code-sm text-code-sm text-on-surface">
                  {product.sku || '—'}
                </td>
                <td className="py-3.5 px-2 whitespace-nowrap">
                  <span
                    className={cn(
                      'font-headline-sm text-[15px] font-normal tabular-nums',
                      lowStockProductIds?.has(product.id) || product.stock <= 0
                        ? 'text-error'
                        : 'text-on-surface',
                    )}
                  >
                    {product.stock} units
                  </span>
                </td>
                <td className="py-3.5 px-2 whitespace-nowrap">
                  <span className="font-headline-sm text-[15px] font-normal text-on-surface tabular-nums">
                    ₹{product.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                </td>
                <td className="py-3.5 px-2 whitespace-nowrap">
                  <span
                    className={cn(
                      'inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label-sm text-label-sm font-medium',
                      badge.bg,
                      badge.text,
                    )}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                    {badge.label}
                  </span>
                </td>
                <td className="py-3.5 px-2 whitespace-nowrap">
                  <span className="font-code-sm text-code-sm text-secondary">
                    {product.lastUpdated}
                  </span>
                </td>
                <td className="py-3.5 pl-2 pr-4 text-right whitespace-nowrap">
                  <div className="relative inline-block text-left">
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        onToggleMenu(product.id)
                      }}
                      className="p-1 rounded-lg text-secondary hover:text-on-surface hover:bg-surface-container-high transition-colors"
                      type="button"
                      aria-label={`Actions for ${product.name}`}
                    >
                      <MoreHorizontal className="text-[20px]" />
                    </button>
                    <ProductRowActions
                      status={product.status}
                      isOpen={isMenuOpen}
                      onAction={(action) => onRowAction(action, product)}
                      onClose={() => onToggleMenu(product.id)}
                    />
                  </div>
                </td>
              </tr>
            )
          })}
          {products.length === 0 && (
            <tr>
              <td colSpan={9} className="py-12 text-center text-secondary">
                <p className="font-body-sm text-body-sm">No products found</p>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
