/**
 * Types mirroring the backend store settings schemas
 * (fastapi-image-upload/app/modules/store/schema.py).
 * Decimal fields serialize as JSON strings ("49.00") from FastAPI.
 */

export interface BackendStoreSettings {
  store_name: string
  store_description: string | null
  logo_url: string | null
  favicon_url: string | null
  contact_email: string | null
  contact_phone: string | null
  business_address: string | null
  timezone: string
  currency: string
  announcement_text: string | null
  announcement_visible: boolean
  maintenance_mode: boolean
  maintenance_message: string | null
  shipping_fee: string | number
  free_shipping_threshold: string | number | null
  cod_enabled: boolean
  order_confirmation_email_enabled: boolean
  meta_title: string | null
  meta_description: string | null
  social_instagram_url: string | null
  social_facebook_url: string | null
  social_x_url: string | null
  social_youtube_url: string | null
  updated_at: string
}

export interface StoreSettingsUpdate {
  store_name?: string
  store_description?: string | null
  logo_url?: string | null
  favicon_url?: string | null
  contact_email?: string | null
  contact_phone?: string | null
  business_address?: string | null
  timezone?: string
  announcement_text?: string | null
  announcement_visible?: boolean
  maintenance_mode?: boolean
  maintenance_message?: string | null
  shipping_fee?: number
  free_shipping_threshold?: number | null
  cod_enabled?: boolean
  order_confirmation_email_enabled?: boolean
  meta_title?: string | null
  meta_description?: string | null
  social_instagram_url?: string | null
  social_facebook_url?: string | null
  social_x_url?: string | null
  social_youtube_url?: string | null
}
