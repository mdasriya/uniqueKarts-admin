export type ProductStatus = 'draft' | 'active' | 'archived'

export interface BackendProductItem {
  id: string
  name: string
  slug: string
  short_description: string | null
  brand_name: string | null
  status: ProductStatus
  is_featured: boolean
  is_new_arrival: boolean
  is_bestseller: boolean
  min_price: string | null
  sku: string | null
  stock: number
  primary_image_url: string | null
  category_slugs: string[]
  created_at: string
  updated_at: string
}

export interface BackendCategoryDetail {
  category_id: string
  category: {
    id: string
    name: string
    slug: string
  }
  is_primary: boolean
}

export interface BackendVariant {
  id: string
  product_id: string
  sku: string
  title: string | null
  price: number
  compare_at_price: number | null
  stock_quantity: number
  low_stock_threshold: number
  attributes: Record<string, unknown> | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface StockAdjustmentResult {
  variant_id: string
  product_id: string
  sku: string
  delta: number
  stock_before: number
  stock_after: number
  low_stock_threshold: number
  reason: string | null
}

export interface BackendImage {
  id: string
  product_id: string
  image_url: string
  alt_text: string | null
  sort_order: number
  is_primary: boolean
  created_at: string
}

export interface BackendAttribute {
  id: string
  product_id: string
  name: string
  value: string
}

export interface BackendProductDetail {
  id: string
  name: string
  slug: string
  short_description: string | null
  description: string | null
  brand_name: string | null
  status: ProductStatus
  is_featured: boolean
  is_new_arrival: boolean
  is_bestseller: boolean
  meta_title: string | null
  meta_description: string | null
  deleted_at: string | null
  categories: BackendCategoryDetail[]
  variants: BackendVariant[]
  images: BackendImage[]
  attributes: BackendAttribute[]
  created_at: string
  updated_at: string
}

export interface PaginationMeta {
  page: number
  page_size: number
  total_records: number
  total_pages: number
  has_next: boolean
  has_previous: boolean
}

/**
 * Generic API response envelope used by the backend.
 * Data is the primary payload; meta holds pagination for list endpoints.
 */
export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T | null
  meta: Record<string, unknown> | null
  errors: Record<string, string[]> | null
}

/**
 * Product list response: data is an array of products; meta holds pagination.
 */
export type BackendProductListResponse = ApiResponse<BackendProductItem[]>

/**
 * Frontend Product used by UI components.
 * Mapped from BackendProductItem in productService.
 */
export interface Product {
  id: string
  name: string
  sku: string
  category: string
  price: number
  stock: number
  status: ProductStatus
  lastUpdated: string
  imageUrl: string
  // Backend-only fields exposed for detail view
  brand_name?: string | null
  is_featured?: boolean
  is_new_arrival?: boolean
  is_bestseller?: boolean
  category_slugs?: string[]
  created_at?: string
  updated_at?: string
}

/**
 * Low-stock alert payload from GET /admin/products/low-stock.
 * Status is computed by the backend per active variant:
 * stock 0 -> OUT_OF_STOCK; 0 < stock <= threshold -> LOW_STOCK.
 */
export type LowStockAlertStatus = 'LOW_STOCK' | 'OUT_OF_STOCK'

export interface LowStockVariant {
  variant_id: string
  sku: string
  title: string | null
  stock_quantity: number
  low_stock_threshold: number
  status: LowStockAlertStatus
}

export interface LowStockProduct {
  id: string
  name: string
  slug: string
  status: string
  total_stock: number
  variants: LowStockVariant[]
}

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'price_asc'
  | 'price_desc'
  | 'stock_asc'
  | 'name_asc'
  | 'name_desc'
  | 'featured'
  | 'bestselling'

export interface FilterState {
  search: string
  category: string
  status: string
  stock: string
  sort: SortOption
}

export interface PaginationState {
  page: number
  pageSize: number
}

/**
 * Map a backend ProductListItem to the frontend Product shape.
 * SKU comes from the first active variant's SKU.
 * Stock comes from the sum of active variant stock.
 * Category comes from the first category slug.
 */
export function mapBackendProductToFrontend(item: BackendProductItem): Product {
  return {
    id: item.id,
    name: item.name,
    sku: item.sku ?? '',
    category: item.category_slugs[0] ?? '',
    price: item.min_price != null ? Number(item.min_price) : 0,
    stock: item.stock ?? 0,
    status: item.status,
    lastUpdated: item.updated_at,
    imageUrl: item.primary_image_url ?? '',
    brand_name: item.brand_name,
    is_featured: item.is_featured,
    is_new_arrival: item.is_new_arrival,
    is_bestseller: item.is_bestseller,
    category_slugs: item.category_slugs,
    created_at: item.created_at,
    updated_at: item.updated_at,
  }
}

/**
 * ProductCreate payload for the backend.
 */
export interface ProductCreateInput {
  name: string
  slug?: string
  short_description?: string | null
  description?: string | null
  brand_name?: string | null
  status?: ProductStatus
  is_featured?: boolean
  is_new_arrival?: boolean
  is_bestseller?: boolean
  meta_title?: string | null
  meta_description?: string | null
  categories: Array<{ category_id: string; is_primary: boolean }>
  variants: Array<{
    sku: string
    title?: string | null
    price: number
    compare_at_price?: number | null
    stock_quantity: number
    low_stock_threshold?: number
    attributes?: Record<string, unknown> | null
    is_active?: boolean
  }>
  images: Array<{
    image_url: string
    alt_text?: string | null
    sort_order?: number
    is_primary?: boolean
  }>
  attributes: Array<{ name: string; value: string }>
}

/**
 * ProductUpdate payload for the backend (partial).
 */
export interface ProductUpdateInput {
  name?: string
  slug?: string
  short_description?: string | null
  description?: string | null
  brand_name?: string | null
  status?: ProductStatus
  is_featured?: boolean
  is_new_arrival?: boolean
  is_bestseller?: boolean
  meta_title?: string | null
  meta_description?: string | null
  categories?: Array<{ category_id: string; is_primary: boolean }>
  variants?: Array<{
    sku: string
    title?: string | null
    price: number
    compare_at_price?: number | null
    stock_quantity: number
    low_stock_threshold?: number
    attributes?: Record<string, unknown> | null
    is_active?: boolean
  }>
  images?: Array<{
    image_url: string
    alt_text?: string | null
    sort_order?: number
    is_primary?: boolean
  }>
  attributes?: Array<{ name: string; value: string }>
}
