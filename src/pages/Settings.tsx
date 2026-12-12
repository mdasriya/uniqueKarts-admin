import { useState } from 'react'
import {
  Lock,
  ChevronDown,
  Save,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { notify } from '@/lib/notify'

export default function SettingsPage() {
  const [currency, setCurrency] = useState('EUR')
  const [timezone, setTimezone] = useState('Europe/Paris')
  const [language, setLanguage] = useState('en-GB')
  const [storeName, setStoreName] = useState('Atelier Modern')
  const [supportEmail, setSupportEmail] = useState('contact@ateliermodern.com')
  const [supportPhone, setSupportPhone] = useState('+33 1 42 68 55 00')
  const [tagline, setTagline] = useState(
    'Curated contemporary ready-to-wear, leather goods, and architectural objects crafted in European ateliers.',
  )
  const [flatRate, setFlatRate] = useState('15.00')
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('250.00')
  const [isSaving, setIsSaving] = useState(false)

  const CURRENCY_OPTIONS = [
    { value: 'EUR', label: 'EUR (€) — Euro' },
    { value: 'GBP', label: 'GBP (£) — British Pound' },
    { value: 'USD', label: 'USD ($) — US Dollar' },
    { value: 'CHF', label: 'CHF (Fr) — Swiss Franc' },
  ]

  const TIMEZONE_OPTIONS = [
    { value: 'Europe/Paris', label: 'Europe/Paris (UTC+01:00) — CET' },
    { value: 'Europe/London', label: 'Europe/London (UTC+00:00) — GMT' },
    { value: 'America/New_York', label: 'America/New_York (UTC-05:00) — EST' },
    { value: 'Asia/Tokyo', label: 'Asia/Tokyo (UTC+09:00) — JST' },
  ]

  const LANGUAGE_OPTIONS = [
    { value: 'en-GB', label: 'English (UK) — Default Storefront' },
    { value: 'fr-FR', label: 'Français (FR) — French Locale' },
    { value: 'de-DE', label: 'Deutsch (DE) — German Locale' },
    { value: 'it-IT', label: 'Italiano (IT) — Italian Locale' },
  ]

  const handleSave = () => {
    setIsSaving(true)
    // NOTE: Settings has no backend persistence yet (local state only);
    // this wraps the existing simulated save with toast.promise feedback.
    const savePromise = new Promise<void>((resolve) => {
      setTimeout(resolve, 1500)
    })
    void notify
      .promise(
        savePromise,
        {
          loading: 'Saving settings...',
          success: 'Settings saved successfully',
          error: 'Failed to save settings',
        },
        'settings-save',
      )
      .finally(() => {
        setIsSaving(false)
      })
  }

  return (
    <div className="max-w-6xl mx-auto w-full flex flex-col gap-8 pb-20">
          <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2">
            <div className="flex flex-col gap-1 max-w-2xl">
              <div className="flex items-center gap-2">
                <span className="font-code-sm text-code-sm uppercase tracking-widest text-secondary font-mono">
                  Workspace Configuration
                </span>
                <span className="text-secondary/40 text-[10px] font-mono">
                  •
                </span>
                <span className="font-code-sm text-code-sm uppercase tracking-widest text-secondary font-mono">
                  General Preferences
                </span>
              </div>
              <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-normal">
                Store Settings
              </h1>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl leading-relaxed">
                Manage primary storefront identification, customer support
                endpoints, baseline localization, and core fulfillment rules
                for production launch.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pt-2 md:pt-0">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-container-high/60 self-start sm:self-auto">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-600 animate-pulse"></span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  Cluster Synchronized
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  className="px-4 py-2 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm text-body-sm font-medium hover:bg-surface-container transition-colors shadow-sm"
                  type="button"
                >
                  Discard
                </button>
                <button
                  onClick={handleSave}
                  className={cn(
                    'px-5 py-2 rounded-lg bg-primary-container text-on-primary font-body-sm text-body-sm font-medium hover:bg-primary transition-all shadow-sm flex items-center gap-2 active:scale-[0.99]',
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
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-mono">
                  01 //
                </span>
                <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight font-medium">
                  General Store Identity
                </h2>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Core public brand details visible to customers on receipts,
                packaging, and storefront metadata.
              </p>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
              <div className="p-4 rounded-lg bg-surface-container-low flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-lg bg-surface flex flex-col items-center justify-center shadow-inner relative select-none overflow-hidden">
                    <span className="font-display-lg text-display-lg font-normal tracking-tighter text-primary leading-none">
                      A
                    </span>
                    <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary text-[9px] -mt-1 font-mono">
                      Atelier
                    </span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-body-md text-body-md font-medium text-on-surface">
                        Storefront Wordmark &amp; Symbol
                      </span>
                      <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-highest text-on-surface-variant font-mono uppercase">
                        SVG Primary
                      </span>
                    </div>
                    <p className="font-body-sm text-body-sm text-secondary">
                      High-contrast monochrome SVG recommended for packaging
                      and email invoices.
                    </p>
                    <span className="font-code-sm text-code-sm text-outline font-mono">
                      dimensions: 240×60px • vector paths active
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 self-end md:self-auto">
                  <button
                    className="px-3.5 py-1.5 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm text-body-sm font-medium hover:bg-surface-container transition-colors shadow-sm"
                    type="button"
                  >
                    Upload New Logo
                  </button>
                  <button
                    className="px-3.5 py-1.5 rounded-lg bg-error-container/40 text-on-error-container font-body-sm text-body-sm font-medium hover:bg-error-container transition-colors"
                    type="button"
                  >
                    Remove
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label
                    className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                    htmlFor="store-name"
                  >
                    Legal / Brand Store Name
                  </label>
                  <div className="relative">
                    <input
                      id="store-name"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all"
                      type="text"
                    />
                    <span className="absolute right-3 top-2.5 text-secondary">
                      <span className="material-symbols-outlined text-[18px]">
                        storefront
                      </span>
                    </span>
                  </div>
                  <span className="font-code-sm text-code-sm text-secondary font-mono">
                    Visible on consumer checkout sessions and payment descriptors.
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between">
                    <label
                      className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                      htmlFor="support-email"
                    >
                      Customer Care Endpoint
                    </label>
                    <span className="inline-flex items-center gap-1 font-label-sm text-label-sm px-1.5 py-0.2 rounded bg-tertiary-fixed text-on-tertiary-fixed font-mono">
                      <span className="material-symbols-outlined text-[13px]">
                        verified_user
                      </span>
                      Domain Enforced
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      id="support-email"
                      value={supportEmail}
                      onChange={(e) => setSupportEmail(e.target.value)}
                      className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all"
                      type="email"
                    />
                    <span className="absolute right-3 top-2.5 text-secondary">
                      <span className="material-symbols-outlined text-[18px]">
                        mail
                      </span>
                    </span>
                  </div>
                  <span className="font-code-sm text-code-sm text-secondary font-mono">
                    Automatic reply-to header for transactional receipts and
                    support ticketing.
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 md:col-span-2">
                <div className="flex items-center justify-between">
                  <label
                    className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                    htmlFor="store-tagline"
                  >
                    Storefront Editorial Tagline &amp; Meta Description
                  </label>
                  <span className="font-code-sm text-code-sm text-secondary font-mono">
                    {tagline.length}/300
                  </span>
                </div>
                <textarea
                  id="store-tagline"
                  value={tagline}
                  onChange={(e) => setTagline(e.target.value)}
                  className="w-full p-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all resize-none"
                  rows={3}
                  defaultValue={tagline}
                />
                <span className="font-code-sm text-code-sm text-secondary font-mono">
                  Employed in primary OpenGraph tags and public footer summaries.
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                  htmlFor="support-phone"
                >
                  Concierge Telephone Line
                </label>
                <div className="relative">
                  <input
                    id="support-phone"
                    value={supportPhone}
                    onChange={(e) => setSupportPhone(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md font-mono focus:outline-none focus:bg-surface-container-lowest focus:ring-1 focus:ring-primary transition-all"
                    type="text"
                  />
                  <span className="absolute right-3 top-2.5 text-secondary">
                    <span className="material-symbols-outlined text-[18px]">
                      call
                    </span>
                  </span>
                </div>
                <span className="font-code-sm text-code-sm text-secondary font-mono">
                  E.164 international standard format with Paris regional code.
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                >
                  Registered Atelier Registry
                </label>
                <div className="w-full h-10 px-3 rounded-lg bg-surface-container/60 text-on-surface-variant font-body-md text-body-md flex items-center justify-between select-none">
                  <span className="truncate">
                    18 Place Vendôme, 75001 Paris, France
                  </span>
                  <span className="font-label-sm text-label-sm text-secondary uppercase font-mono">
                    HQ • Fiscal ID
                  </span>
                </div>
                <span className="font-code-sm text-code-sm text-secondary font-mono">
                  Tied to corporate registration and invoice generation engine.
                </span>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-mono">
                  02 //
                </span>
                <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight font-medium">
                  Storefront Localization &amp; Regional Defaults
                </h2>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Standard monetary denominations, time offsets for fulfillment
                ledgers, and default locale.
              </p>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="flex flex-col gap-1.5 md:col-span-1">
                  <div className="flex items-center justify-between">
                    <label
                      className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                      htmlFor="currency-select"
                    >
                      Operating Currency
                    </label>
                    <Lock className="text-[16px] text-secondary" />
                  </div>
                  <div className="relative">
                    <select
                      id="currency-select"
                      value={currency}
                      onChange={(e) => setCurrency(e.target.value)}
                      className="w-full h-10 px-3 pr-8 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:ring-1 focus:ring-primary transition-all cursor-pointer font-medium"
                    >
                      {CURRENCY_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <span
                      className="absolute right-3 top-2.5 pointer-events-none text-secondary"
                    >
                      <ChevronDown className="text-[18px]" />
                    </span>
                  </div>
                  <div className="mt-1 p-2 rounded bg-surface-container/70 flex items-start gap-2">
                    <span className="material-symbols-outlined text-[16px] text-secondary mt-0.5">
                      info
                    </span>
                    <p className="font-code-sm text-code-sm text-secondary leading-tight font-mono">
                      Base store currency locked for initial production launch.
                      Multi-currency exchange available post-launch.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-1">
                  <label
                    className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                    htmlFor="timezone-select"
                  >
                    Store Master Timezone
                  </label>
                  <div className="relative">
                    <select
                      id="timezone-select"
                      value={timezone}
                      onChange={(e) => setTimezone(e.target.value)}
                      className="w-full h-10 px-3 pr-8 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                    >
                      {TIMEZONE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <span
                      className="absolute right-3 top-2.5 pointer-events-none text-secondary"
                    >
                      <ChevronDown className="text-[18px]" />
                    </span>
                  </div>
                  <span className="font-code-sm text-code-sm text-secondary font-mono">
                    Applied to audit logs, ledger cut-off timestamps, and fiscal reporting cycles.
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 md:col-span-1">
                  <label
                    className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                    htmlFor="language-select"
                  >
                    Primary Catalog Language
                  </label>
                  <div className="relative">
                    <select
                      id="language-select"
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="w-full h-10 px-3 pr-8 rounded-lg bg-surface-container-low text-on-surface font-body-md text-body-md appearance-none focus:outline-none focus:ring-1 focus:ring-primary transition-all cursor-pointer"
                    >
                      {LANGUAGE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <span
                      className="absolute right-3 top-2.5 pointer-events-none text-secondary"
                    >
                      <ChevronDown className="text-[18px]" />
                    </span>
                  </div>
                  <span className="font-code-sm text-code-sm text-secondary font-mono">
                    Dynamic client-side locale switch enabled on storefront navigation.
                  </span>
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 font-code-sm text-code-sm text-secondary font-mono bg-surface-container-low/50 px-4 py-2.5 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600"></span>
                  <span>
                    Numeric Formatting: 1 250,00 € (Decimal comma convention)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span>Date Standard: ISO 8601 (DD/MM/YYYY)</span>
                </div>
                <div>
                  <span>Encoding: UTF-8 Unicode</span>
                </div>
              </div>
            </div>
          </section>

          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary font-mono">
                  03 //
                </span>
                <h2 className="font-headline-sm text-headline-sm text-primary tracking-tight font-medium">
                  Baseline Fulfillment &amp; Shipping Policy
                </h2>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant">
                Essential shipping calculations applied at checkout during
                initial launch operations.
              </p>
            </div>

            <div className="bg-surface-container-lowest rounded-xl p-6 shadow-sm flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-2 p-4 rounded-lg bg-surface-container-low">
                  <div className="flex items-center justify-between">
                    <label
                      className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                      htmlFor="flat-rate"
                    >
                      Standard Ground Dispatch
                    </label>
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-surface-container-highest text-on-surface-variant font-mono uppercase">
                      Zone 1 Flat Rate
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 font-body-md text-body-md text-secondary font-mono">
                      €
                    </span>
                    <input
                      id="flat-rate"
                      value={flatRate}
                      onChange={(e) => setFlatRate(e.target.value)}
                      step="0.01"
                      type="number"
                      className="w-full h-11 pl-8 pr-12 rounded-lg bg-surface-container-lowest text-on-surface font-body-lg text-body-lg font-medium font-mono focus:outline-none focus:ring-1 focus:ring-primary transition-all shadow-sm"
                    />
                    <span className="absolute right-3 font-code-sm text-code-sm text-secondary font-mono uppercase">
                      EUR
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-secondary leading-snug">
                    Applied automatically to standard ground dispatch within
                    European delivery zones (France, Benelux, Germany, Italy).
                  </p>
                </div>

                <div className="flex flex-col gap-2 p-4 rounded-lg bg-surface-container-low">
                  <div className="flex items-center justify-between">
                    <label
                      className="font-label-md text-label-md uppercase tracking-wider text-on-surface-variant font-medium"
                      htmlFor="free-shipping-threshold"
                    >
                      Complimentary Courier Minimum
                    </label>
                    <span className="font-label-sm text-label-sm px-2 py-0.5 rounded bg-secondary-fixed text-on-secondary-fixed font-mono uppercase">
                      Threshold
                    </span>
                  </div>
                  <div className="relative flex items-center">
                    <span className="absolute left-3 font-body-md text-body-md text-secondary font-mono">
                      €
                    </span>
                    <input
                      id="free-shipping-threshold"
                      value={freeShippingThreshold}
                      onChange={(e) => setFreeShippingThreshold(e.target.value)}
                      step="1.00"
                      type="number"
                      className="w-full h-11 pl-8 pr-12 rounded-lg bg-surface-container-lowest text-on-surface font-body-lg text-body-lg font-medium font-mono focus:outline-none focus:ring-1 focus:ring-primary transition-all shadow-sm"
                    />
                    <span className="absolute right-3 font-code-sm text-code-sm text-secondary font-mono uppercase">
                      EUR
                    </span>
                  </div>
                  <p className="font-body-sm text-body-sm text-secondary leading-snug">
                    Baskets matching or exceeding this amount automatically
                    qualify for complimentary insured white-glove delivery.
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-surface-container/50 flex items-start gap-4">
                <div className="p-1 rounded bg-surface-container-highest text-primary">
                  <span className="material-symbols-outlined text-[18px]">
                    local_shipping
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="font-body-md text-body-md font-medium text-on-surface">
                    Zero Carrier Lock-in Architecture
                  </span>
                  <p className="font-body-sm text-body-sm text-on-surface-variant leading-relaxed">
                    Automated carrier API webhook integrations (DHL Express,
                    FedEx, UPS) can be provisioned in advanced logistics once
                    store volume thresholds exceed 1,500 monthly transactions.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <aside
            className="sticky bottom-4 z-30 bg-surface-container-lowest/95 backdrop-blur-md rounded-xl p-4 shadow-lg flex flex-col md:flex-row items-center justify-between gap-4"
          >
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-2 font-code-sm text-code-sm font-mono text-secondary">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-600"></span>
                <span>System Node: eu-central-atelier-01</span>
                <span>•</span>
                <span>Database Replication: Realtime</span>
                <span>•</span>
                <span>API v2.14.9</span>
              </div>
              <div className="font-body-sm text-body-sm text-on-surface-variant">
                Last configuration update:
                <span className="font-medium text-on-surface">
                  Feb 16, 2025 at 14:32
                </span>{' '}
                by{' '}
                <span className="font-medium text-on-surface">
                  Christian Laurent (Super Admin)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <button
                className="px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm font-medium hover:bg-surface-container transition-colors"
                type="button"
              >
                Discard Changes
              </button>
              <button
                onClick={handleSave}
                className={cn(
                  'px-5 py-2 rounded-lg bg-primary-container text-on-primary font-body-sm text-body-sm font-medium hover:bg-primary transition-all shadow-sm flex items-center gap-2 active:scale-[0.98]',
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
