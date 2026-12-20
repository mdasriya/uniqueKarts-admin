import { apiClient } from '@/lib/apiClient'
import type {
  BackendCoupon,
  CouponCreateInput,
  CouponUpdateInput,
} from '@/features/coupons/types/coupon.types'

export const couponService = {
  async listCoupons(): Promise<BackendCoupon[]> {
    return apiClient.get<BackendCoupon[]>('/admin/coupons/')
  },

  async createCoupon(data: CouponCreateInput): Promise<BackendCoupon> {
    return apiClient.post<BackendCoupon>('/admin/coupons/', data)
  },

  async updateCoupon(
    id: string,
    data: CouponUpdateInput,
  ): Promise<BackendCoupon> {
    return apiClient.patch<BackendCoupon>(`/admin/coupons/${id}`, data)
  },

  async deleteCoupon(id: string): Promise<null> {
    return apiClient.delete<null>(`/admin/coupons/${id}`)
  },
}
