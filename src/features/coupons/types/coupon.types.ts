export type DiscountType = 'percentage' | 'fixed_amount'

/** Mirrors backend CouponResponse (Decimal fields serialize as strings). */
export interface BackendCoupon {
  id: string
  code: string
  discount_type: DiscountType
  discount_value: string
  min_subtotal: string | null
  max_uses: number | null
  used_count: number
  is_active: boolean
  starts_at: string | null
  expires_at: string | null
  created_at: string
  updated_at: string
}

export interface CouponCreateInput {
  code: string
  discount_type: DiscountType
  discount_value: string
  min_subtotal?: string | null
  max_uses?: number | null
  is_active?: boolean
  starts_at?: string | null
  expires_at?: string | null
}

export interface CouponUpdateInput {
  discount_type?: DiscountType
  discount_value?: string
  min_subtotal?: string | null
  max_uses?: number | null
  is_active?: boolean
  starts_at?: string | null
  expires_at?: string | null
}
