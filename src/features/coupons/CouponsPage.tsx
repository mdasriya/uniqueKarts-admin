import { useCallback, useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { couponService } from '@/features/coupons/services/couponService'
import type {
  BackendCoupon,
  CouponCreateInput,
  CouponUpdateInput,
  DiscountType,
} from '@/features/coupons/types/coupon.types'
import { getErrorMessage, notify } from '@/lib/notify'

interface FormState {
  code: string
  discount_type: DiscountType
  discount_value: string
  min_subtotal: string
  max_uses: string
  starts_at: string
  expires_at: string
  is_active: boolean
}

const emptyForm: FormState = {
  code: '',
  discount_type: 'percentage',
  discount_value: '',
  min_subtotal: '',
  max_uses: '',
  starts_at: '',
  expires_at: '',
  is_active: true,
}

function toInputDateTime(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function fromInputDateTime(value: string): string | null {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

export default function CouponsPage() {
  const [coupons, setCoupons] = useState<BackendCoupon[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<BackendCoupon | null>(null)
  const [form, setForm] = useState<FormState>(emptyForm)
  const [formError, setFormError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  const fetchCoupons = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setCoupons(await couponService.listCoupons())
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load coupons'))
      setCoupons([])
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchCoupons()
  }, [fetchCoupons])

  const set = (patch: Partial<FormState>) =>
    setForm((prev) => ({ ...prev, ...patch }))

  const openCreate = () => {
    setEditing(null)
    setForm(emptyForm)
    setFormError(null)
    setFormOpen(true)
  }

  const openEdit = (coupon: BackendCoupon) => {
    setEditing(coupon)
    setForm({
      code: coupon.code,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      min_subtotal: coupon.min_subtotal ?? '',
      max_uses: coupon.max_uses != null ? String(coupon.max_uses) : '',
      starts_at: toInputDateTime(coupon.starts_at),
      expires_at: toInputDateTime(coupon.expires_at),
      is_active: coupon.is_active,
    })
    setFormError(null)
    setFormOpen(true)
  }

  const handleSave = async () => {
    const value = parseFloat(form.discount_value)
    if (!editing && form.code.trim().length < 3) {
      setFormError('Coupon code must be at least 3 characters.')
      return
    }
    if (Number.isNaN(value) || value <= 0) {
      setFormError('Discount value must be greater than 0.')
      return
    }
    if (form.discount_type === 'percentage' && value > 100) {
      setFormError('Percentage discount must be 100 or less.')
      return
    }
    const common = {
      discount_type: form.discount_type,
      discount_value: form.discount_value,
      min_subtotal: form.min_subtotal ? form.min_subtotal : null,
      max_uses: form.max_uses ? parseInt(form.max_uses, 10) : null,
      starts_at: fromInputDateTime(form.starts_at),
      expires_at: fromInputDateTime(form.expires_at),
      is_active: form.is_active,
    }
    setIsSaving(true)
    setFormError(null)
    try {
      if (editing) {
        await couponService.updateCoupon(editing.id, common as CouponUpdateInput)
        notify.success('Coupon updated')
      } else {
        await couponService.createCoupon({
          ...common,
          code: form.code.trim().toUpperCase(),
        } as CouponCreateInput)
        notify.success('Coupon created')
      }
      setFormOpen(false)
      await fetchCoupons()
    } catch (err) {
      setFormError(getErrorMessage(err, 'Failed to save coupon'))
    } finally {
      setIsSaving(false)
    }
  }

  const handleToggleActive = async (coupon: BackendCoupon) => {
    try {
      await couponService.updateCoupon(coupon.id, {
        is_active: !coupon.is_active,
      })
      notify.success(
        coupon.is_active ? 'Coupon deactivated' : 'Coupon activated',
      )
      await fetchCoupons()
    } catch (err) {
      notify.error(err, 'Failed to update coupon')
    }
  }

  const handleDelete = async (coupon: BackendCoupon) => {
    if (!window.confirm(`Delete coupon ${coupon.code}?`)) return
    try {
      await couponService.deleteCoupon(coupon.id)
      notify.success('Coupon deleted')
      await fetchCoupons()
    } catch (err) {
      notify.error(err, 'Failed to delete coupon')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Coupons</h1>
          <p className="text-sm text-muted-foreground">
            Discount codes customers can apply at checkout.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="mr-1 h-4 w-4" /> New coupon
        </Button>
      </div>

      {formOpen && (
        <form
          className="space-y-3 rounded-lg border bg-card p-4"
          onSubmit={(e) => {
            e.preventDefault()
            void handleSave()
          }}
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-1">
              <Label htmlFor="coupon-code">Code</Label>
              <Input
                id="coupon-code"
                value={form.code}
                disabled={editing != null}
                onChange={(e) => set({ code: e.target.value.toUpperCase() })}
                placeholder="SAVE10"
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="coupon-type">Type</Label>
              <select
                id="coupon-type"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
                value={form.discount_type}
                onChange={(e) =>
                  set({ discount_type: e.target.value as DiscountType })
                }
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed_amount">Fixed amount (₹)</option>
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="coupon-value">Discount value</Label>
              <Input
                id="coupon-value"
                type="number"
                min="0"
                step="0.01"
                value={form.discount_value}
                onChange={(e) => set({ discount_value: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="coupon-min">Min subtotal (₹, optional)</Label>
              <Input
                id="coupon-min"
                type="number"
                min="0"
                step="0.01"
                value={form.min_subtotal}
                onChange={(e) => set({ min_subtotal: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="coupon-max">Max uses (optional)</Label>
              <Input
                id="coupon-max"
                type="number"
                min="1"
                step="1"
                value={form.max_uses}
                onChange={(e) => set({ max_uses: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="coupon-starts">Starts at</Label>
              <Input
                id="coupon-starts"
                type="datetime-local"
                value={form.starts_at}
                onChange={(e) => set({ starts_at: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="coupon-expires">Expires at</Label>
              <Input
                id="coupon-expires"
                type="datetime-local"
                value={form.expires_at}
                onChange={(e) => set({ expires_at: e.target.value })}
              />
            </div>
            <label className="flex items-end gap-2 pb-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => set({ is_active: e.target.checked })}
              />
              Active
            </label>
          </div>
          {formError && (
            <p className="text-sm font-medium text-destructive">{formError}</p>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={isSaving}>
              {isSaving ? 'Saving…' : editing ? 'Save changes' : 'Create coupon'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}

      {isLoading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Loading coupons…
        </p>
      ) : error ? (
        <div className="rounded-lg border border-destructive/40 p-4 text-sm">
          <p className="font-medium text-destructive">{error}</p>
          <Button
            variant="outline"
            className="mt-2"
            onClick={() => void fetchCoupons()}
          >
            Retry
          </Button>
        </div>
      ) : coupons.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No coupons yet. Create the first one.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left">
                <th className="px-3 py-2 font-medium">Code</th>
                <th className="px-3 py-2 font-medium">Discount</th>
                <th className="px-3 py-2 font-medium">Min subtotal</th>
                <th className="px-3 py-2 font-medium">Uses</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((coupon) => (
                <tr key={coupon.id} className="border-b last:border-0">
                  <td className="px-3 py-2 font-semibold">{coupon.code}</td>
                  <td className="px-3 py-2">
                    {coupon.discount_type === 'percentage'
                      ? `${coupon.discount_value}%`
                      : `₹${coupon.discount_value}`}
                  </td>
                  <td className="px-3 py-2">
                    {coupon.min_subtotal != null ? `₹${coupon.min_subtotal}` : '—'}
                  </td>
                  <td className="px-3 py-2">
                    {coupon.used_count}
                    {coupon.max_uses != null ? ` / ${coupon.max_uses}` : ''}
                  </td>
                  <td className="px-3 py-2">
                    {coupon.is_active ? 'Active' : 'Inactive'}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleToggleActive(coupon)}
                      >
                        {coupon.is_active ? 'Deactivate' : 'Activate'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEdit(coupon)}
                        aria-label={`Edit ${coupon.code}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => void handleDelete(coupon)}
                        aria-label={`Delete ${coupon.code}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
