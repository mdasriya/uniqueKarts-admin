export interface BackendCategory {
  id: string
  name: string
  slug: string
  description: string | null
  image_url: string | null
  banner_image_url: string | null
  parent_id: string | null
  is_active: boolean
  is_deleted: boolean
  show_in_menu: boolean
  is_featured: boolean
  sort_order: number
}

/**
 * UI-friendly category derived from the backend response.
 * `type` and `parentName` are computed on the client.
 */
export interface Category extends BackendCategory {
  type: 'parent' | 'subcategory'
  parentName: string | null
}

export interface CategoryCreateInput {
  name: string
  slug: string
  description?: string | null
  parent_id?: string | null
  image_url?: string | null
  is_active?: boolean
  sort_order?: number
}

export interface CategoryUpdateInput {
  name?: string
  slug?: string
  description?: string | null
  image_url?: string | null
  banner_image_url?: string | null
  is_active?: boolean
  show_in_menu?: boolean
  is_featured?: boolean
  sort_order?: number
  parent_id?: string | null
}

/**
 * Values emitted by the CategoryFormDrawer. The page converts these into
 * CategoryCreateInput / CategoryUpdateInput for the API.
 */
export interface CategoryFormValues {
  name: string
  slug: string
  description: string
  parentId: string | null
  imageUrl: string
  isActive: boolean
  sortOrder: number
}

export interface ListCategoriesParams {
  search?: string
  is_active?: boolean
  page?: number
  page_size?: number
}

export interface ListCategoriesResult {
  items: BackendCategory[]
  pagination: PaginationMeta
}

export interface PaginationMeta {
  page: number
  page_size: number
  total_records: number
  total_pages: number
}

export type SortOption = 'newest' | 'name_asc' | 'name_desc'

export interface FilterState {
  search: string
  type: string
  status: string
  sort: SortOption
}
