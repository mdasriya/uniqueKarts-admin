import { apiClient } from '@/lib/apiClient'
import type {
  BackendCategory,
  CategoryCreateInput,
  CategoryUpdateInput,
  ListCategoriesParams,
  ListCategoriesResult,
} from '@/features/categories/types/category.types'

type MetaRecord = Record<string, unknown>

export const categoryService = {
  async listCategories(
    params: ListCategoriesParams = {},
  ): Promise<ListCategoriesResult> {
    const query = new URLSearchParams()
    if (params.search) query.set('search', params.search)
    if (params.is_active != null)
      query.set('is_active', String(params.is_active))
    query.set('page', String(params.page ?? 1))
    query.set('page_size', String(params.page_size ?? 10))

    const response = await apiClient.getEnvelope<BackendCategory[]>(
      `/categories/paginated?${query.toString()}`,
    )
    const meta = (response.meta as MetaRecord) ?? {}
    return {
      items: response.data ?? [],
      pagination: {
        page: (meta.page as number) ?? 1,
        page_size: (meta.page_size as number) ?? 10,
        total_records: (meta.total_records as number) ?? 0,
        total_pages: (meta.total_pages as number) ?? 0,
      },
    }
  },

  async getCategory(id: string): Promise<BackendCategory> {
    return apiClient.get<BackendCategory>(`/categories/${id}`)
  },

  async createCategory(
    data: CategoryCreateInput,
  ): Promise<BackendCategory> {
    return apiClient.post<BackendCategory>('/categories/', data)
  },

  async updateCategory(
    id: string,
    data: CategoryUpdateInput,
  ): Promise<BackendCategory> {
    return apiClient.patch<BackendCategory>(`/categories/${id}`, data)
  },

  async deleteCategory(id: string): Promise<BackendCategory> {
    return apiClient.delete<BackendCategory>(`/categories/${id}`)
  },

  async uploadCategoryImage(file: File): Promise<{ image_url: string }> {
    const formData = new FormData()
    formData.append('file', file)
    return apiClient.upload<{ image_url: string }>('/categories/upload-image', formData)
  },

  async getActiveCategories(): Promise<BackendCategory[]> {
    return apiClient.get<BackendCategory[]>('/categories/active')
  },

  async getAllCategories(): Promise<BackendCategory[]> {
    return apiClient.get<BackendCategory[]>('/categories/')
  },

  async getCategoriesWithSubcategories(): Promise<
    Array<{
      id: string
      name: string
      slug: string
      subcategories: Array<{ id: string; name: string; slug: string }>
    }>
  > {
    return apiClient.get<
      Array<{
        id: string
        name: string
        slug: string
        subcategories: Array<{ id: string; name: string; slug: string }>
      }>
    >('/categories/with-subcategories')
  },
}