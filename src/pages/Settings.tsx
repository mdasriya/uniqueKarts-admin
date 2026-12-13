import { useCallback, useEffect, useMemo, useState } from 'react'
import { Lock, RefreshCw, Save } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { notify } from '@/lib/notify'
import { storeSettingsService } from '@/features/settings/services/storeSettingsService'
import type {
  BackendStoreSettings,
  StoreSettingsUpdate,
} from '@/features/settings/types/settings.types'

interface SettingsForm {
  store_name: string
  store_description: string
  logo_url: string
  favicon_url: string
  contact_email: string
  contact_phone: string
  business_address: string
  timezone: string
  announcement_text: string
  announcement_visible: boolean
  maintenance_mode: boolean
  maintenance_message: string
  shipping_fee: string
  free_shipping_threshold: string
  cod_enabled: boolean
  order_confirmation_email_enabled: boolean
  meta_title: string
  meta_description: string
  social_instagram_url: string
  social_facebook_url: string
  social_x_url: string
  social_youtube_url: string
}

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Kolkata', label: 'Asia/Kolkata (UTC+05:30) — IST' },
  { value: 'Europe/Paris', label: 'Europe/Paris (UTC+01:00) — CET' },
  { value: 'Europe/London', label: 'Europe/London (UTC+00:00) — GMT' },
  { value: 'America/New_York', label: 'America/New_York (UTC-05:00) — EST' },
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (UTC+09:00) — JST' },
  { value: 'UTC', label: 'UTC' },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL_FIELDS = [
  'logo_url',
  'favicon_url',
  'social_instagram_url',
  'social_facebook_url',
  'social_x_url',
  'social_youtube_url',
] as const

function toForm(settings: BackendStoreSettings): SettingsForm {
  return {
    store_name: settings.store_name,
    store_description: settings.store_description ?? '',
    logo_url: settings.logo_url ?? '',
    favicon_url: settings.favicon_url ?? '',
    contact_email: settings.contact_email ?? '',
    contact_phone: settings.contact_phone ?? '',
    business_address: settings.business_address ?? '',
    timezone: settings.timezone,
    announcement_text: settings.announcement_text ?? '',
    announcement_visible: settings.announcement_visible,
    maintenance_mode: settings.maintenance_mode,
    maintenance_message: settings.maintenance_message ?? '',
    shipping_fee: String(Number(settings.shipping_fee)),
    free_shipping_threshold:
      settings.free_shipping_threshold != null
        ? String(Number(settings.free_shipping_threshold))
        : '',
    cod_enabled: settings.cod_enabled,
    order_confirmation_email_enabled: settings.order_confirmation_email_enabled,
    meta_title: settings.meta_title ?? '',
    meta_description: settings.meta_description ?? '',
    social_instagram_url: settings.social_instagram_url ?? '',
    social_facebook_url: settings.social_facebook_url ?? '',
    social_x_url: settings.social_x_url ?? '',
    social_youtube_url: settings.social_youtube_url ?? '',
  }
}

function buildPatch(
  form: SettingsForm,
  snapshot: SettingsForm,
): StoreSettingsUpdate {
  const patch: StoreSettingsUpdate = {}
  const nullableText = (key: keyof SettingsForm) => {
    const value = String(form[key]).trim()
    if (value !== String(snapshot[key]).trim()) {
      ;(patch as Record<string, unknown>)[key] = value === '' ? null : value
    }
  }

  if (form.store_name.trim() !== snapshot.store_name) {
    patch.store_name = form.store_name.trim()
  }
  if (form.timezone !== snapshot.timezone) patch.timezone = form.timezone

  nullableText('store_description')
  nullableText('logo_url')
  nullableText('favicon_url')
  nullableText('contact_email')
  nullableText('contact_phone')
  nullableText('business_address')
  nullableText('announcement_text')
  nullableText('maintenance_message')
  nullableText('meta_title')
  nullableText('meta_description')
  nullableText('social_instagram_url')
  nullableText('social_facebook_url')
  nullableText('social_x_url')
  nullableText('social_youtube_url')

  if (form.announcement_visible !== snapshot.announcement_visible) {
    patch.announcement_visible = form.announcement_visible
  }
  if (form.maintenance_mode !== snapshot.maintenance_mode) {
    patch.maintenance_mode = form.maintenance_mode
  }
  if (form.cod_enabled !== snapshot.cod_enabled) {
    patch.cod_enabled = form.cod_enabled
  }
  if (form.order_confirmation_email_enabled !== snapshot.order_confirmation_email_enabled) {
    patch.order_confirmation_email_enabled = form.order_confirmation_email_enabled
  }

  const fee = Number(form.shipping_fee)
  if (Number.isFinite(fee) && fee !== Number(snapshot.shipping_fee)) {
    patch.shipping_fee = fee
  }
  const thresholdRaw = form.free_shipping_threshold.trim()
  const threshold = thresholdRaw === '' ? null : Number(thresholdRaw)
  const snapshotThreshold =
    snapshot.free_shipping_threshold.trim() === ''
      ? null
      : Number(snapshot.free_shipping_threshold)
  if (threshold !== snapshotThreshold) {
    patch.free_shipping_threshold = threshold
  }

  return patch
}

function validateForm(form: SettingsForm): Record<string, string> {
  const errors: Record<string, string> = {}
  if (!form.store_name.trim()) errors.store_name = 'Please enter the store name.'
  if (
    form.contact_email.trim() !== '' &&
    !EMAIL_PATTERN.test(form.contact_email.trim())
  ) {
    errors.contact_email = 'Please enter a valid email address.'
  }
  for (const field of URL_FIELDS) {
    const value = form[field].trim()
    if (value !== '' && !/^https?:\/\//i.test(value)) {
      errors[field] = 'Please enter a valid http(s) URL.'
    }
  }
  const fee = Number(form.shipping_fee)
  if (form.shipping_fee.trim() === '' || !Number.isFinite(fee) || fee < 0) {
    errors.shipping_fee = 'Please enter a valid shipping fee (0 or more).'
  }
  if (form.free_shipping_threshold.trim() !== '') {
    const threshold = Number(form.free_shipping_threshold)
    if (!Number.isFinite(threshold) || threshold < 0) {
      errors.free_shipping_threshold = 'Please enter a valid threshold (0 or more), or leave empty.'
    }
  }
  return errors
}

function SettingsSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        'relative h-6 w-11 shrink-0 rounded-full transition-colors',
        checked ? 'bg-primary' : 'bg-surface-container-high',
      )}
    >
      <span
        className={cn(
          'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
          checked ? 'left-[22px]' : 'left-0.5',
        )}
      />
    </button>
  )
}

const inputClassName =
  'w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all'
const labelClassName =
  'font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium'
const hintClassName = 'font-code-sm text-code-sm text-secondary font-mono'

function FieldError({ message }: { message?: string }) {
  if (!message) return null
  return (
    <p role="alert" className="text-xs text-error">
      {message}
    </p>
  )
}

function SectionHeading({
  number,
  title,
  description,
}: {
  number: string
  title: string
  description: string
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="flex items-center gap-2">
        <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-mono">
          {number}
        </span>
        <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight font-medium">
          {title}
        </h2>
      </div>
      <p className="font-body-sm text-body-sm text-on-surface-variant">{description}</p>
    </div>
  )
}

function SettingsSkeleton() {
  return (
    <div role="status" aria-label="Loading store settings" className="flex flex-col gap-6">
      {[0, 1, 2].map((s) => (
        <div key={s} className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
          <Skeleton className="h-5 w-48" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      ))}
    </div>
  )
}

export default function SettingsPage() {
  const [form, setForm] = useState<SettingsForm | null>(null)
  const [snapshot, setSnapshot] = useState<SettingsForm | null>(null)
  const [updatedAt, setUpdatedAt] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const loadSettings = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const settings = await storeSettingsService.getSettings()
      const loaded = toForm(settings)
      setForm(loaded)
      setSnapshot(loaded)
      setUpdatedAt(settings.updated_at)
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Failed to load store settings',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadSettings()
  }, [loadSettings])

  const isDirty = useMemo(
    () => form !== null && snapshot !== null && JSON.stringify(form) !== JSON.stringify(snapshot),
    [form, snapshot],
  )

  useEffect(() => {
    if (!isDirty) return
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault()
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])

  const updateField = <K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))
    setFieldErrors((prev) => {
      if (!prev[key as string]) return prev
      const next = { ...prev }
      delete next[key as string]
      return next
    })
  }

  const handleDiscard = () => {
    if (snapshot) setForm(snapshot)
    setFieldErrors({})
  }

  const handleSave = async () => {
    if (!form || !snapshot || isSaving) return
    const clientErrors = validateForm(form)
    if (Object.keys(clientErrors).length > 0) {
      setFieldErrors(clientErrors)
      return
    }
    const patch = buildPatch(form, snapshot)
    if (Object.keys(patch).length === 0) return

    setIsSaving(true)
    try {
      const updated = await storeSettingsService.updateSettings(patch)
      const saved = toForm(updated)
      setForm(saved)
      setSnapshot(saved)
      setUpdatedAt(updated.updated_at)
      setFieldErrors({})
      notify.success('Store settings saved successfully', 'store-settings-save')
    } catch (err) {
      const body = (err as { body?: { errors?: Record<string, string[]> } })?.body
      if (body?.errors) {
        const mapped: Record<string, string> = {}
        for (const [field, messages] of Object.entries(body.errors)) {
          mapped[field] = messages[0] ?? 'Invalid value.'
        }
        setFieldErrors(mapped)
      }
      notify.error(err, 'Failed to save store settings', 'store-settings-save')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-20">
        <SettingsSkeleton />
      </div>
    )
  }

  if (loadError || !form) {
    return (
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-20">
        <div className="flex flex-col items-center justify-center min-h-[320px] gap-4 text-center">
          <p className="font-body-md text-body-md text-error">
            {loadError ?? 'Failed to load store settings'}
          </p>
          <button
            onClick={() => void loadSettings()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-medium shadow-sm hover:bg-primary/90 transition-colors"
            type="button"
          >
            <RefreshCw className="text-[16px]" /> Retry
          </button>
        </div>
      </div>
    )
  }

  const lastUpdatedText = updatedAt
    ? new Date(updatedAt).toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      })
    : null

  return (
    <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-20">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
        <div className="flex flex-col gap-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-mono">
              Workspace Configuration
            </span>
            <span className="text-secondary/40 text-[10px] font-mono">•</span>
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-mono">
              General Preferences
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-normal">
            Store Settings
          </h1>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl leading-relaxed">
            Manage store identity, storefront display, shipping and order
            rules. Changes apply to the live storefront immediately after
            saving.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-2 md:pt-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-high/60 self-start sm:self-auto">
            <span
              className={cn(
                'inline-block w-1.5 h-1.5 rounded-full animate-pulse',
                isDirty ? 'bg-amber-600' : 'bg-emerald-600',
              )}
            />
            <span className="font-label-sm text-label-sm text-on-surface-variant">
              {isDirty ? 'Unsaved changes' : 'All changes saved'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="px-4 py-2 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm text-body-sm font-medium hover:bg-surface-container transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
              onClick={handleDiscard}
              disabled={!isDirty || isSaving}
            >
              Discard
            </button>
            <button
              onClick={() => void handleSave()}
              disabled={!isDirty || isSaving}
              className={cn(
                'px-5 py-2 rounded-lg bg-primary-container text-on-primary font-body-sm text-body-sm font-medium hover:bg-primary transition-all shadow-sm flex items-center gap-2 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed',
                isSaving && 'opacity-90 cursor-wait',
              )}
              type="button"
            >
              <Save className="text-[18px]" />
              <span>{isSaving ? 'Saving…' : 'Save Changes'}</span>
            </button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <SectionHeading
          number="01 //"
          title="General Store Identity"
          description="Core public brand details visible to customers on the storefront, receipts, and packaging."
        />
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="p-4 rounded-lg bg-surface-container-low flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-lg bg-surface flex items-center justify-center shadow-inner overflow-hidden shrink-0">
                {form.logo_url.trim() ? (
                  <img
                    src={form.logo_url.trim()}
                    alt="Store logo"
                    className="h-full w-full object-contain p-2"
                  />
                ) : (
                  <span className="font-display-lg text-display-lg font-normal tracking-tighter text-primary leading-none">
                    {form.store_name.trim().charAt(0).toUpperCase() || '?'}
                  </span>
                )}
              </div>
              <div className="flex flex-col gap-1">
                <span className="font-body-md text-body-md font-medium text-on-surface">
                  Storefront Logo
                </span>
                <p className="font-body-sm text-body-sm text-secondary">
                  Public image URL shown in the storefront header. Leave empty
                  to use the store name wordmark.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="store-name">
                Store Name
              </label>
              <input
                id="store-name"
                value={form.store_name}
                onChange={(e) => updateField('store_name', e.target.value)}
                className={inputClassName}
                type="text"
                maxLength={100}
              />
              <FieldError message={fieldErrors.store_name} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="logo-url">
                Logo URL
              </label>
              <input
                id="logo-url"
                value={form.logo_url}
                onChange={(e) => updateField('logo_url', e.target.value)}
                className={inputClassName}
                type="url"
                placeholder="https://example.com/logo.svg"
              />
              <FieldError message={fieldErrors.logo_url} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="favicon-url">
                Favicon URL
              </label>
              <input
                id="favicon-url"
                value={form.favicon_url}
                onChange={(e) => updateField('favicon_url', e.target.value)}
                className={inputClassName}
                type="url"
                placeholder="https://example.com/favicon.ico"
              />
              <FieldError message={fieldErrors.favicon_url} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="support-email">
                Contact Email
              </label>
              <input
                id="support-email"
                value={form.contact_email}
                onChange={(e) => updateField('contact_email', e.target.value)}
                className={inputClassName}
                type="email"
              />
              <FieldError message={fieldErrors.contact_email} />
              <span className={hintClassName}>
                Shown in storefront contact areas; never used for sign-in.
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="support-phone">
                Contact Phone
              </label>
              <input
                id="support-phone"
                value={form.contact_phone}
                onChange={(e) => updateField('contact_phone', e.target.value)}
                className={cn(inputClassName, 'font-mono')}
                type="text"
              />
              <FieldError message={fieldErrors.contact_phone} />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="business-address">
                Business Address
              </label>
              <input
                id="business-address"
                value={form.business_address}
                onChange={(e) => updateField('business_address', e.target.value)}
                className={inputClassName}
                type="text"
                maxLength={500}
              />
              <FieldError message={fieldErrors.business_address} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className={labelClassName} htmlFor="store-tagline">
                Store Description
              </label>
              <span className={hintClassName}>{form.store_description.length}/500</span>
            </div>
            <textarea
              id="store-tagline"
              value={form.store_description}
              onChange={(e) => updateField('store_description', e.target.value)}
              className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all resize-none"
              rows={3}
              maxLength={500}
            />
            <FieldError message={fieldErrors.store_description} />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <SectionHeading
          number="02 //"
          title="Storefront Localization"
          description="Regional defaults for the storefront. Currency is fixed to INR for this launch."
        />
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="currency-display">
                Store Currency
              </label>
              <div
                id="currency-display"
                className="w-full h-10 px-3 rounded-lg bg-surface-container/60 text-on-surface-variant font-body-md text-body-md flex items-center justify-between select-none"
              >
                <span>INR (₹) — Indian Rupee</span>
                <span className="inline-flex items-center gap-1 font-label-sm text-label-sm uppercase font-mono text-secondary">
                  <Lock className="text-[12px]" /> Locked
                </span>
              </div>
              <span className={hintClassName}>
                All storefront prices are calculated and displayed in INR.
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="timezone-select">
                Store Timezone
              </label>
              <select
                id="timezone-select"
                value={form.timezone}
                onChange={(e) => updateField('timezone', e.target.value)}
                className="w-full h-11 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary transition-all cursor-pointer"
              >
                {TIMEZONE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <FieldError message={fieldErrors.timezone} />
            </div>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <SectionHeading
          number="03 //"
          title="Fulfillment & Shipping Policy"
          description="Shipping fees are calculated by the backend at checkout from these values."
        />
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2 p-4 rounded-lg bg-surface-container-low">
              <label className={labelClassName} htmlFor="shipping-fee">
                Standard Shipping Fee
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 font-body-md text-body-md text-secondary font-mono">
                  ₹
                </span>
                <input
                  id="shipping-fee"
                  value={form.shipping_fee}
                  onChange={(e) => updateField('shipping_fee', e.target.value)}
                  step="0.01"
                  min="0"
                  type="number"
                  className="w-full h-11 pl-8 pr-12 rounded-lg bg-surface-container-lowest text-on-surface font-body-lg text-body-lg font-medium font-mono focus:outline-none focus:ring-1 focus:ring-primary transition-all shadow-sm"
                />
                <span className="absolute right-3 text-secondary font-mono uppercase text-xs">
                  INR
                </span>
              </div>
              <FieldError message={fieldErrors.shipping_fee} />
              <p className="font-body-sm text-body-sm text-secondary leading-snug">
                Applied at checkout unless the order reaches the free-shipping
                threshold below. Set 0 for free shipping on every order.
              </p>
            </div>

            <div className="flex flex-col gap-2 p-4 rounded-lg bg-surface-container-low">
              <label className={labelClassName} htmlFor="free-shipping-threshold">
                Free Shipping Threshold
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 font-body-md text-body-md text-secondary font-mono">
                  ₹
                </span>
                <input
                  id="free-shipping-threshold"
                  value={form.free_shipping_threshold}
                  onChange={(e) => updateField('free_shipping_threshold', e.target.value)}
                  step="1"
                  min="0"
                  type="number"
                  placeholder="No threshold"
                  className="w-full h-11 pl-8 pr-12 rounded-lg bg-surface-container-lowest text-on-surface font-body-lg text-body-lg font-medium font-mono focus:outline-none focus:ring-1 focus:ring-primary transition-all shadow-sm"
                />
                <span className="absolute right-3 text-secondary font-mono uppercase text-xs">
                  INR
                </span>
              </div>
              <FieldError message={fieldErrors.free_shipping_threshold} />
              <p className="font-body-sm text-body-sm text-secondary leading-snug">
                Orders at or above this subtotal ship free. Leave empty to
                always charge the standard fee.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-surface-container-low">
            <div className="flex flex-col gap-0.5">
              <span className="font-body-md text-body-md font-medium text-on-surface">
                Cash on Delivery (COD)
              </span>
              <p className="font-body-sm text-body-sm text-secondary leading-snug">
                When off, the backend rejects COD orders at checkout and the
                storefront hides the COD option. PhonePe is unaffected.
              </p>
            </div>
            <SettingsSwitch
              checked={form.cod_enabled}
              onChange={(value) => updateField('cod_enabled', value)}
              label="Cash on Delivery"
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <SectionHeading
          number="04 //"
          title="Storefront Display"
          description="Announcement bar and maintenance mode shown on the public storefront."
        />
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <label className={labelClassName} htmlFor="announcement-text">
              Announcement Text
            </label>
            <input
              id="announcement-text"
              value={form.announcement_text}
              onChange={(e) => updateField('announcement_text', e.target.value)}
              className={inputClassName}
              type="text"
              maxLength={300}
              placeholder="e.g. Festive sale — up to 40% off selected pieces"
            />
            <FieldError message={fieldErrors.announcement_text} />
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-surface-container-low">
            <div className="flex flex-col gap-0.5">
              <span className="font-body-md text-body-md font-medium text-on-surface">
                Show Announcement Bar
              </span>
              <p className="font-body-sm text-body-sm text-secondary">
                Displays the announcement at the top of the storefront header.
              </p>
            </div>
            <SettingsSwitch
              checked={form.announcement_visible}
              onChange={(value) => updateField('announcement_visible', value)}
              label="Show announcement bar"
            />
          </div>

          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-surface-container-low">
            <div className="flex flex-col gap-0.5">
              <span className="font-body-md text-body-md font-medium text-on-surface">
                Maintenance Mode
              </span>
              <p className="font-body-sm text-body-sm text-secondary">
                Replaces storefront pages with a maintenance message. The
                admin panel and all APIs stay fully available.
              </p>
            </div>
            <SettingsSwitch
              checked={form.maintenance_mode}
              onChange={(value) => updateField('maintenance_mode', value)}
              label="Maintenance mode"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelClassName} htmlFor="maintenance-message">
              Maintenance Message
            </label>
            <textarea
              id="maintenance-message"
              value={form.maintenance_message}
              onChange={(e) => updateField('maintenance_message', e.target.value)}
              className={cn(
                'w-full p-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:ring-1 focus:ring-primary transition-all resize-none disabled:opacity-50',
              )}
              rows={2}
              maxLength={500}
              disabled={!form.maintenance_mode}
              placeholder="We are briefly down for maintenance. Please check back shortly."
            />
            <FieldError message={fieldErrors.maintenance_message} />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <SectionHeading
          number="05 //"
          title="Notifications"
          description="Transactional email behaviour. Credentials stay server-side and are never shown here."
        />
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="flex items-center justify-between gap-4 p-4 rounded-lg bg-surface-container-low">
            <div className="flex flex-col gap-0.5">
              <span className="font-body-md text-body-md font-medium text-on-surface">
                Order Confirmation Email
              </span>
              <p className="font-body-sm text-body-sm text-secondary">
                Sends the confirmation email when a COD order is placed.
                (Online-payment emails follow gateway verification.)
              </p>
            </div>
            <SettingsSwitch
              checked={form.order_confirmation_email_enabled}
              onChange={(value) => updateField('order_confirmation_email_enabled', value)}
              label="Order confirmation email"
            />
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-6">
        <SectionHeading
          number="06 //"
          title="SEO & Social"
          description="Default search metadata and social profiles used by the public storefront."
        />
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="meta-title">
                Meta Title
              </label>
              <input
                id="meta-title"
                value={form.meta_title}
                onChange={(e) => updateField('meta_title', e.target.value)}
                className={inputClassName}
                type="text"
                maxLength={200}
              />
              <FieldError message={fieldErrors.meta_title} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="social-instagram">
                Instagram URL
              </label>
              <input
                id="social-instagram"
                value={form.social_instagram_url}
                onChange={(e) => updateField('social_instagram_url', e.target.value)}
                className={inputClassName}
                type="url"
                placeholder="https://instagram.com/uniqueKarts"
              />
              <FieldError message={fieldErrors.social_instagram_url} />
            </div>
            <div className="flex flex-col gap-1.5 md:col-span-2">
              <div className="flex items-center justify-between">
                <label className={labelClassName} htmlFor="meta-description">
                  Meta Description
                </label>
                <span className={hintClassName}>{form.meta_description.length}/320</span>
              </div>
              <textarea
                id="meta-description"
                value={form.meta_description}
                onChange={(e) => updateField('meta_description', e.target.value)}
                className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all resize-none"
                rows={2}
                maxLength={320}
              />
              <FieldError message={fieldErrors.meta_description} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="social-facebook">
                Facebook URL
              </label>
              <input
                id="social-facebook"
                value={form.social_facebook_url}
                onChange={(e) => updateField('social_facebook_url', e.target.value)}
                className={inputClassName}
                type="url"
              />
              <FieldError message={fieldErrors.social_facebook_url} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="social-x">
                X (Twitter) URL
              </label>
              <input
                id="social-x"
                value={form.social_x_url}
                onChange={(e) => updateField('social_x_url', e.target.value)}
                className={inputClassName}
                type="url"
              />
              <FieldError message={fieldErrors.social_x_url} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="social-youtube">
                YouTube URL
              </label>
              <input
                id="social-youtube"
                value={form.social_youtube_url}
                onChange={(e) => updateField('social_youtube_url', e.target.value)}
                className={inputClassName}
                type="url"
              />
              <FieldError message={fieldErrors.social_youtube_url} />
            </div>
          </div>
        </div>
      </section>

      <aside className="sticky bottom-4 z-30 bg-surface-container-lowest/95 backdrop-blur-md rounded-xl p-4 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2 font-code-sm text-code-sm font-mono text-secondary">
            <span
              className={cn(
                'inline-block w-2 h-2 rounded-full',
                isDirty ? 'bg-amber-600' : 'bg-emerald-600',
              )}
            />
            <span>{isDirty ? 'Unsaved changes' : 'All changes saved'}</span>
          </div>
          {lastUpdatedText && (
            <div className="font-body-sm text-body-sm text-on-surface-variant">
              Last configuration update:{' '}
              <span className="font-medium text-on-surface">{lastUpdatedText}</span>
            </div>
          )}
        </div>
        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm font-medium hover:bg-surface-container transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            type="button"
            onClick={handleDiscard}
            disabled={!isDirty || isSaving}
          >
            Discard Changes
          </button>
          <button
            onClick={() => void handleSave()}
            disabled={!isDirty || isSaving}
            className={cn(
              'px-5 py-2 rounded-lg bg-primary-container text-on-primary font-body-sm text-body-sm font-medium hover:bg-primary transition-all shadow-sm flex items-center gap-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed',
              isSaving && 'opacity-90 cursor-wait',
            )}
            type="button"
          >
            <Save className="text-[18px]" />
            <span>{isSaving ? 'Saving…' : 'Save Changes'}</span>
          </button>
        </div>
      </aside>
    </div>
  )
}
