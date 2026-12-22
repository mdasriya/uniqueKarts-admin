import { useCallback, useEffect, useMemo, useState } from 'react'
import { ImageOff, RefreshCw, Save } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'
import { notify } from '@/lib/notify'
import { storeSettingsService } from '@/features/settings/services/storeSettingsService'
import { categoryService } from '@/features/categories/services/categoryService'
import type { BackendCategory } from '@/features/categories/types/category.types'
import type {
  BackendStoreSettings,
  StoreSettingsUpdate,
} from '@/features/settings/types/settings.types'

/** Homepage hero + shop-by-category heading fields (admin → Home). */
interface HomeForm {
  hero_eyebrow: string
  hero_title: string
  hero_title_accent: string
  hero_description: string
  hero_primary_button_text: string
  hero_primary_button_url: string
  hero_secondary_button_text: string
  hero_secondary_button_url: string
  hero_trust_note: string
  hero_side_text: string
  hero_image_url: string
  hero_secondary_image_url: string
  categories_eyebrow: string
  categories_title: string
  categories_title_accent: string
}

const IMAGE_URL_FIELDS = ['hero_image_url', 'hero_secondary_image_url'] as const
const BUTTON_URL_FIELDS = [
  'hero_primary_button_url',
  'hero_secondary_button_url',
] as const

function toForm(settings: BackendStoreSettings): HomeForm {
  return {
    hero_eyebrow: settings.hero_eyebrow,
    hero_title: settings.hero_title,
    hero_title_accent: settings.hero_title_accent,
    hero_description: settings.hero_description ?? '',
    hero_primary_button_text: settings.hero_primary_button_text,
    hero_primary_button_url: settings.hero_primary_button_url,
    hero_secondary_button_text: settings.hero_secondary_button_text,
    hero_secondary_button_url: settings.hero_secondary_button_url,
    hero_trust_note: settings.hero_trust_note ?? '',
    hero_side_text: settings.hero_side_text,
    hero_image_url: settings.hero_image_url ?? '',
    hero_secondary_image_url: settings.hero_secondary_image_url ?? '',
    categories_eyebrow: settings.categories_eyebrow,
    categories_title: settings.categories_title,
    categories_title_accent: settings.categories_title_accent,
  }
}

function buildPatch(form: HomeForm, snapshot: HomeForm): StoreSettingsUpdate {
  const patch: StoreSettingsUpdate = {}
  const nullableText = (key: keyof HomeForm) => {
    const value = String(form[key]).trim()
    if (value !== String(snapshot[key]).trim()) {
      ;(patch as Record<string, unknown>)[key] = value === '' ? null : value
    }
  }
  nullableText('hero_description')
  nullableText('hero_trust_note')
  nullableText('hero_image_url')
  nullableText('hero_secondary_image_url')
  const textFields = [
    'hero_eyebrow',
    'hero_title',
    'hero_title_accent',
    'hero_primary_button_text',
    'hero_primary_button_url',
    'hero_secondary_button_text',
    'hero_secondary_button_url',
    'hero_side_text',
    'categories_eyebrow',
    'categories_title',
    'categories_title_accent',
  ] as const
  for (const key of textFields) {
    if (form[key] !== snapshot[key]) {
      ;(patch as Record<string, unknown>)[key] = form[key]
    }
  }
  return patch
}

function validateForm(form: HomeForm): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const field of IMAGE_URL_FIELDS) {
    const value = form[field].trim()
    if (value !== '' && !/^https?:\/\//i.test(value)) {
      errors[field] = 'Please enter a valid http(s) URL.'
    }
  }
  for (const field of BUTTON_URL_FIELDS) {
    const value = form[field].trim()
    if (
      value !== '' &&
      !value.startsWith('/') &&
      !value.startsWith('#') &&
      !/^https?:\/\//i.test(value)
    ) {
      errors[field] =
        'Use an internal path (/products), an in-page anchor (#categories), or an http(s) URL.'
    }
  }
  return errors
}

function validateCategoryImageUrl(url: string): string | null {
  if (!url.trim()) return null
  try {
    const parsed = new URL(url.trim())
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return 'Image URL must use http or https.'
    }
    return null
  } catch {
    return 'Please enter a valid image URL.'
  }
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
  title,
  description,
}: {
  title: string
  description?: string
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight font-medium">
        {title}
      </h2>
      {description && (
        <p className="font-body-sm text-body-sm text-on-surface-variant">{description}</p>
      )}
    </div>
  )
}

function HomeSkeleton() {
  return (
    <div role="status" aria-label="Loading homepage settings" className="flex flex-col gap-6">
      <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
        <Skeleton className="h-5 w-48" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
        </div>
      </div>
    </div>
  )
}

export default function HomePage() {
  const [form, setForm] = useState<HomeForm | null>(null)
  const [snapshot, setSnapshot] = useState<HomeForm | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  // Shop by Category images: one draft URL per category, saved per row via
  // PATCH /categories/:id { image_url } (same endpoint as Categories page).
  const [categories, setCategories] = useState<BackendCategory[] | null>(null)
  const [catImages, setCatImages] = useState<Record<string, string>>({})
  const [catErrors, setCatErrors] = useState<Record<string, string>>({})
  const [catLoading, setCatLoading] = useState(true)
  const [catLoadError, setCatLoadError] = useState<string | null>(null)
  const [catSavingId, setCatSavingId] = useState<string | null>(null)

  const loadSettings = useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const settings = await storeSettingsService.getSettings()
      const loaded = toForm(settings)
      setForm(loaded)
      setSnapshot(loaded)
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : 'Failed to load homepage settings',
      )
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadSettings()
  }, [loadSettings])

  const loadCategories = useCallback(async () => {
    setCatLoading(true)
    setCatLoadError(null)
    try {
      const all = await categoryService.getAllCategories()
      const visible = all
        .filter((c) => c.is_active && !c.is_deleted)
        .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name))
      setCategories(visible)
      setCatImages(
        Object.fromEntries(visible.map((c) => [c.id, c.image_url ?? ''])),
      )
    } catch (err) {
      setCatLoadError(
        err instanceof Error ? err.message : 'Failed to load categories',
      )
    } finally {
      setCatLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadCategories()
  }, [loadCategories])

  const updateCategoryImage = (id: string, url: string) => {
    setCatImages((prev) => ({ ...prev, [id]: url }))
    const error = validateCategoryImageUrl(url)
    setCatErrors((prev) => {
      const next = { ...prev }
      if (error) next[id] = error
      else delete next[id]
      return next
    })
  }

  const handleSaveCategoryImage = async (category: BackendCategory) => {
    if (catSavingId) return
    const url = (catImages[category.id] ?? '').trim()
    const error = validateCategoryImageUrl(url)
    if (error) {
      setCatErrors((prev) => ({ ...prev, [category.id]: error }))
      return
    }
    setCatSavingId(category.id)
    try {
      const updated = await categoryService.updateCategory(category.id, {
        image_url: url === '' ? null : url,
      })
      setCategories((prev) =>
        prev ? prev.map((c) => (c.id === category.id ? updated : c)) : prev,
      )
      setCatImages((prev) => ({ ...prev, [category.id]: updated.image_url ?? '' }))
      setCatErrors((prev) => {
        const next = { ...prev }
        delete next[category.id]
        return next
      })
      notify.success(`Image updated for “${updated.name}”`, 'home-category-image')
    } catch (err) {
      const body = (err as { body?: { errors?: Record<string, string[]> } })?.body
      const imageError = body?.errors?.image_url?.[0]
      if (imageError) {
        setCatErrors((prev) => ({ ...prev, [category.id]: imageError }))
      }
      notify.error(err, 'Failed to update category image', 'home-category-image')
    } finally {
      setCatSavingId(null)
    }
  }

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

  const updateField = <K extends keyof HomeForm>(key: K, value: HomeForm[K]) => {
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
    if (Object.keys(patch).length === 0) {
      notify.success('All changes are already saved', 'home-save')
      return
    }
    setIsSaving(true)
    try {
      const updated = await storeSettingsService.updateSettings(patch)
      const saved = toForm(updated)
      setForm(saved)
      setSnapshot(saved)
      setFieldErrors({})
      notify.success('Homepage saved successfully', 'home-save')
    } catch (err) {
      const body = (err as { body?: { errors?: Record<string, string[]> } })?.body
      if (body?.errors) {
        const mapped: Record<string, string> = {}
        for (const [field, messages] of Object.entries(body.errors)) {
          mapped[field] = messages[0] ?? 'Invalid value.'
        }
        setFieldErrors(mapped)
      }
      notify.error(err, 'Failed to save homepage', 'home-save')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-20">
        <HomeSkeleton />
      </div>
    )
  }

  if (loadError || !form) {
    return (
      <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-20">
        <div className="flex flex-col items-center justify-center min-h-[320px] gap-4 text-center">
          <p className="font-body-md text-body-md text-error">
            {loadError ?? 'Failed to load homepage settings'}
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

  return (
    <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-20">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
        <div className="flex flex-col gap-1 max-w-2xl">
          <div className="flex items-center gap-2">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-mono">
              Storefront Content
            </span>
            <span className="text-secondary/40 text-[10px] font-mono">•</span>
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-mono">
              Homepage
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-normal">
            Home
          </h1>
          <p className="font-body-sm text-body-sm text-on-surface-variant">
            Edit what shoppers see at the top of the store — hero text, buttons,
            images and the Shop by Category heading.
          </p>
        </div>
        <div className="flex items-center gap-3 pt-2 md:pt-0">
          <button
            className="px-4 py-2 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm text-body-sm font-medium hover:bg-surface-container transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            type="button"
            onClick={handleDiscard}
            disabled={isSaving}
          >
            Discard
          </button>
          <button
            onClick={() => void handleSave()}
            disabled={isSaving}
            className={cn(
              'px-5 py-2 rounded-lg bg-primary-container text-white font-body-sm text-body-sm font-medium hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-all shadow-sm flex items-center gap-2 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed',
              isSaving && 'opacity-90 cursor-wait',
            )}
            type="button"
          >
            <Save size={18} aria-hidden="true" />
            <span className="text-white">{isSaving ? 'Saving…' : 'Save Changes'}</span>
          </button>
        </div>
      </section>

      {/* ---------- Homepage hero + shop by category ---------- */}
      <section className="flex flex-col gap-6">
        <SectionHeading
          title="Homepage Hero"
          description="The headline, buttons and images at the top of the home page. Leave an image URL empty to keep using the featured product photo."
        />
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-eyebrow">Eyebrow Text</label>
              <input id="hero-eyebrow" value={form.hero_eyebrow} onChange={(e) => updateField('hero_eyebrow', e.target.value)} className={inputClassName} type="text" maxLength={100} placeholder="New Season · The Latest Edit" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-side-text">Side Text (vertical)</label>
              <input id="hero-side-text" value={form.hero_side_text} onChange={(e) => updateField('hero_side_text', e.target.value)} className={inputClassName} type="text" maxLength={100} placeholder="UniqueKarts — Est. 2024" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-title">Title</label>
              <input id="hero-title" value={form.hero_title} onChange={(e) => updateField('hero_title', e.target.value)} className={inputClassName} type="text" maxLength={200} placeholder="Find the pieces that feel" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-title-accent">Title Accent (italic part)</label>
              <input id="hero-title-accent" value={form.hero_title_accent} onChange={(e) => updateField('hero_title_accent', e.target.value)} className={inputClassName} type="text" maxLength={200} placeholder="unmistakably you" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelClassName} htmlFor="hero-description">Description</label>
            <textarea id="hero-description" value={form.hero_description} onChange={(e) => updateField('hero_description', e.target.value)} className={cn(inputClassName, 'h-auto py-3 resize-none')} rows={3} maxLength={500} placeholder="Earrings, frames and sunglasses — thoughtfully selected designs…" />
            <FieldError message={fieldErrors.hero_description} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-primary-text">Primary Button Text</label>
              <input id="hero-primary-text" value={form.hero_primary_button_text} onChange={(e) => updateField('hero_primary_button_text', e.target.value)} className={inputClassName} type="text" maxLength={60} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-primary-url">Primary Button Link</label>
              <input id="hero-primary-url" value={form.hero_primary_button_url} onChange={(e) => updateField('hero_primary_button_url', e.target.value)} className={inputClassName} type="text" maxLength={300} placeholder="/products" />
              <FieldError message={fieldErrors.hero_primary_button_url} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-secondary-text">Secondary Button Text</label>
              <input id="hero-secondary-text" value={form.hero_secondary_button_text} onChange={(e) => updateField('hero_secondary_button_text', e.target.value)} className={inputClassName} type="text" maxLength={60} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-secondary-url">Secondary Button Link</label>
              <input id="hero-secondary-url" value={form.hero_secondary_button_url} onChange={(e) => updateField('hero_secondary_button_url', e.target.value)} className={inputClassName} type="text" maxLength={300} placeholder="#categories" />
              <FieldError message={fieldErrors.hero_secondary_button_url} />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className={labelClassName} htmlFor="hero-trust-note">
              Trust Line (optional override)
            </label>
            <input id="hero-trust-note" value={form.hero_trust_note} onChange={(e) => updateField('hero_trust_note', e.target.value)} className={inputClassName} type="text" maxLength={300} placeholder="Leave empty for the automatic secure-checkout line" />
            <p className={hintClassName}>
              Shown under the buttons. Empty = automatic line from shipping/COD settings.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-image-url">
                Main Image URL (optional override)
              </label>
              <input id="hero-image-url" value={form.hero_image_url} onChange={(e) => updateField('hero_image_url', e.target.value)} className={inputClassName} type="url" maxLength={2048} placeholder="https://… (empty = featured product photo)" />
              <FieldError message={fieldErrors.hero_image_url} />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="hero-secondary-image-url">
                Overlapping Image URL (optional override)
              </label>
              <input id="hero-secondary-image-url" value={form.hero_secondary_image_url} onChange={(e) => updateField('hero_secondary_image_url', e.target.value)} className={inputClassName} type="url" maxLength={2048} placeholder="https://… (empty = second featured product)" />
              <FieldError message={fieldErrors.hero_secondary_image_url} />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-outline-variant/60 pt-6">
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="categories-eyebrow">
                Shop by Category Eyebrow
              </label>
              <input id="categories-eyebrow" value={form.categories_eyebrow} onChange={(e) => updateField('categories_eyebrow', e.target.value)} className={inputClassName} type="text" maxLength={100} placeholder="The Collections" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="categories-title">Section Title</label>
              <input id="categories-title" value={form.categories_title} onChange={(e) => updateField('categories_title', e.target.value)} className={inputClassName} type="text" maxLength={100} placeholder="Shop by" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className={labelClassName} htmlFor="categories-title-accent">
                Title Accent (italic part)
              </label>
              <input id="categories-title-accent" value={form.categories_title_accent} onChange={(e) => updateField('categories_title_accent', e.target.value)} className={inputClassName} type="text" maxLength={100} placeholder="category" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Shop by category images ---------- */}
      <section className="flex flex-col gap-6">
        <SectionHeading
          title="Shop by Category Images"
          description="The photo shown on each category card on the home page. Paste an image URL — the preview updates as you type — then Save Image for that category. Leave empty and save to remove the photo (the card falls back to the category initial)."
        />
        <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-4">
          {catLoading ? (
            <div role="status" aria-label="Loading categories" className="flex flex-col gap-3">
              {[0, 1, 2].map((i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : catLoadError || !categories ? (
            <div className="flex flex-col items-center justify-center gap-3 py-8 text-center">
              <p className="font-body-md text-body-md text-error">
                {catLoadError ?? 'Failed to load categories'}
              </p>
              <button
                onClick={() => void loadCategories()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-medium shadow-sm hover:bg-primary/90 transition-colors"
                type="button"
              >
                <RefreshCw className="text-[16px]" /> Retry
              </button>
            </div>
          ) : categories.length === 0 ? (
            <p className="font-body-md text-body-md text-secondary py-6 text-center">
              No active categories yet — add one from the Categories page and its
              image can be changed here.
            </p>
          ) : (
            categories.map((category) => {
              const draft = catImages[category.id] ?? ''
              const saved = category.image_url ?? ''
              const unchanged = draft.trim() === saved.trim()
              const parent = category.parent_id
                ? categories.find((c) => c.id === category.parent_id)
                : undefined
              const isSaving = catSavingId === category.id
              return (
                <div
                  key={category.id}
                  className="flex flex-col gap-3 rounded-lg bg-surface-container-low p-4 lg:flex-row lg:items-center"
                >
                  <div className="flex items-center gap-3 shrink-0">
                    {draft.trim() !== '' ? (
                      <img
                        src={draft.trim()}
                        alt=""
                        className="h-16 w-24 rounded-lg object-cover bg-surface-container"
                        onLoad={(e) => {
                          ;(e.target as HTMLImageElement).style.display = ''
                        }}
                        onError={(e) => {
                          ;(e.target as HTMLImageElement).style.display = 'none'
                        }}
                      />
                    ) : (
                      <div className="flex h-16 w-24 items-center justify-center rounded-lg bg-surface-container text-secondary">
                        {saved === '' ? (
                          <ImageOff size={20} aria-hidden="true" />
                        ) : (
                          <span className="font-heading text-2xl italic">
                            {category.name.charAt(0)}
                          </span>
                        )}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0 lg:w-40">
                      <span className="font-body-md text-body-md font-medium text-on-surface truncate">
                        {category.name}
                      </span>
                      <span className="font-code-sm text-code-sm text-secondary truncate">
                        /{category.slug}
                        {parent ? ` · under ${parent.name}` : ''}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col gap-1.5 min-w-0">
                    <label
                      className={labelClassName}
                      htmlFor={`cat-image-${category.id}`}
                    >
                      Image URL
                    </label>
                    <input
                      id={`cat-image-${category.id}`}
                      value={draft}
                      onChange={(e) =>
                        updateCategoryImage(category.id, e.target.value)
                      }
                      className={inputClassName}
                      type="url"
                      maxLength={2048}
                      placeholder="https://… (empty = no photo, initial shown)"
                    />
                    {catErrors[category.id] && (
                      <FieldError message={catErrors[category.id]} />
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCategoryImage(category.id, '')}
                      disabled={draft === '' || isSaving}
                      className="px-3 py-2 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm text-body-sm font-medium hover:bg-surface-container transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSaveCategoryImage(category)}
                      disabled={unchanged || !!catErrors[category.id] || isSaving}
                      className="px-4 py-2 rounded-lg bg-primary-container text-white font-body-sm text-body-sm font-medium hover:bg-primary transition-all shadow-sm flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <Save size={15} aria-hidden="true" />
                      {isSaving ? 'Saving…' : 'Save Image'}
                    </button>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </section>
    </div>
  )
}
