import { apiClient } from '@/lib/apiClient'
import {
  mapBackendProductToFrontend,
  type BackendProductDetail,
  type BackendProductItem,
  type PaginationMeta,
  type LowStockProduct,
  type ProductCreateInput,
  type ProductUpdateInput,
  type StockAdjustmentResult,
} from '@/features/products/types/product.types'

interface ListProductsParams {
  search?: string
  category_slug?: string
  min_price?: number
  max_price?: number
  status?: string
  is_featured?: boolean
  is_new_arrival?: boolean
  is_bestseller?: boolean
  page?: number
  page_size?: number
  sort_by?: string
}

export interface ProductListResult {
  items: ReturnType<typeof mapBackendProductToFrontend>[]
  pagination: PaginationMeta
}

const DEFAULT_PAGINATION: PaginationMeta = {
  page: 1,
  page_size: 20,
  total_records: 0,
  total_pages: 0,
  has_next: false,
  has_previous: false,
}

export const productService = {
  /**
   * Fetch paginated product list from the backend.
   * Only active, non-deleted products are returned unless status filter is set.
   */
  async listProducts(params: ListProductsParams = {}): Promise<ProductListResult> {
    const query = new URLSearchParams()
    if (params.search) query.set('search', params.search)
    if (params.category_slug) query.set('category_slug', params.category_slug)
    if (params.min_price != null) query.set('min_price', String(params.min_price))
    if (params.max_price != null) query.set('max_price', String(params.max_price))
    if (params.status) query.set('status', params.status)
    if (params.is_featured != null) query.set('is_featured', String(params.is_featured))
    if (params.is_new_arrival != null)
      query.set('is_new_arrival', String(params.is_new_arrival))
    if (params.is_bestseller != null)
      query.set('is_bestseller', String(params.is_bestseller))
    query.set('page', String(params.page ?? 1))
    query.set('page_size', String(params.page_size ?? 20))
    query.set('sort_by', params.sort_by ?? 'newest')

    const response = await apiClient.getEnvelope<BackendProductItem[]>(
      `/admin/products/?${query.toString()}`
    )
    return {
      items: (response.data ?? []).map(mapBackendProductToFrontend),
      pagination: (response.meta ?? DEFAULT_PAGINATION) as PaginationMeta,
    }
  },

  async getProduct(id: string): Promise<BackendProductDetail> {
    return apiClient.get<BackendProductDetail>(`/admin/products/${id}`)
  },

  /**
   * Catalog-wide low/out-of-stock alerts (active products, active variants).
   * Quantities, thresholds and statuses come from the backend.
   */
  async getLowStockProducts(): Promise<LowStockProduct[]> {
    return apiClient.get<LowStockProduct[]>('/admin/products/low-stock')
  },

  async createProduct(data: ProductCreateInput): Promise<BackendProductDetail> {
    return apiClient.post<BackendProductDetail>('/admin/products/', data)
  },

  async updateProduct(
    id: string,
    data: ProductUpdateInput
  ): Promise<BackendProductDetail> {
    return apiClient.patch<BackendProductDetail>(`/admin/products/${id}`, data)
  },

  async deleteProduct(id: string): Promise<void> {
    return apiClient.delete(`/admin/products/${id}`)
  },

  async permanentDeleteProduct(id: string): Promise<void> {
    return apiClient.delete(`/admin/products/${id}/permanent`)
  },

  async updateProductStatus(
    id: string,
    status: string
  ): Promise<BackendProductDetail> {
    return apiClient.patch<BackendProductDetail>(
      `/admin/products/${id}/status?status=${encodeURIComponent(status)}`
    )
  },

  // --- Variants ---
  async addVariant(
    productId: string,
    data: {
      sku: string
      title?: string | null
      price: number
      compare_at_price?: number | null
      stock_quantity: number
      attributes?: Record<string, unknown> | null
      is_active?: boolean
    }
  ) {
    return apiClient.post(`/admin/products/${productId}/variants`, data)
  },

  async updateVariant(
    productId: string,
    variantId: string,
    data: {
      sku?: string
      title?: string | null
      price?: number
      compare_at_price?: number | null
      stock_quantity?: number
      attributes?: Record<string, unknown> | null
      is_active?: boolean
    }
  ) {
    return apiClient.patch(`/admin/products/${productId}/variants/${variantId}`, data)
  },

  /** Manual stock adjustment; backend locks the variant row and writes
   * an inventory_movements audit row. Rejects if stock would go negative. */
  async adjustVariantStock(
    productId: string,
    variantId: string,
    data: { delta: number; reason?: string | null }
  ): Promise<StockAdjustmentResult> {
    return apiClient.post<StockAdjustmentResult>(
      `/admin/products/${productId}/variants/${variantId}/stock-adjustments`,
      data
    )
  },

  async deleteVariant(productId: string, variantId: string): Promise<void> {
    return apiClient.delete(`/admin/products/${productId}/variants/${variantId}`)
  },

  // --- Images ---
  async addImage(
    productId: string,
    data: {
      image_url: string
      alt_text?: string | null
      sort_order?: number
      is_primary?: boolean
    }
  ) {
    return apiClient.post(`/admin/products/${productId}/images`, data)
  },

  async updateImage(
    productId: string,
    imageId: string,
    data: {
      image_url?: string
      alt_text?: string | null
      sort_order?: number
      is_primary?: boolean
    }
  ) {
    return apiClient.patch(`/admin/products/${productId}/images/${imageId}`, data)
  },

  async deleteImage(productId: string, imageId: string): Promise<void> {
    return apiClient.delete(`/admin/products/${productId}/images/${imageId}`)
  },

  // --- Attributes ---
  async addAttribute(
    productId: string,
    data: { name: string; value: string }
  ) {
    return apiClient.post(`/admin/products/${productId}/attributes`, data)
  },

  async updateAttribute(
    productId: string,
    attributeId: string,
    data: { name?: string; value?: string }
  ) {
    return apiClient.patch(
      `/admin/products/${productId}/attributes/${attributeId}`,
      data
    )
  },

  async deleteAttribute(productId: string, attributeId: string): Promise<void> {
    return apiClient.delete(`/admin/products/${productId}/attributes/${attributeId}`)
  },
}
