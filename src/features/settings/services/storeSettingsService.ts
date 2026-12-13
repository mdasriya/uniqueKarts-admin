import { apiClient } from '@/lib/apiClient'
import type {
  BackendStoreSettings,
  StoreSettingsUpdate,
} from '@/features/settings/types/settings.types'

export const storeSettingsService = {
  async getSettings(): Promise<BackendStoreSettings> {
    return apiClient.get<BackendStoreSettings>('/admin/store-settings')
  },

  async updateSettings(
    changes: StoreSettingsUpdate,
  ): Promise<BackendStoreSettings> {
    return apiClient.patch<BackendStoreSettings>('/admin/store-settings', changes)
  },
}
