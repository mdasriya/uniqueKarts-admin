import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  returnsService,
  type AdminReturn,
} from '@/features/returns/returnsService'
import { getErrorMessage, notify } from '@/lib/notify'

const STATUSES = ['all', 'requested', 'approved', 'rejected', 'refunded'] as const

export default function ReturnsPage() {
  const [returns, setReturns] = useState<AdminReturn[]>([])
  const [status, setStatus] = useState<(typeof STATUSES)[number]>('all')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      setReturns(await returnsService.listReturns(status))
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load returns'))
      setReturns([])
    } finally {
      setIsLoading(false)
    }
  }, [status])

  useEffect(() => {
    void load()
  }, [load])

  const act = async (
    ret: AdminReturn,
    next: 'approved' | 'rejected' | 'refunded',
  ) => {
    let refundReference: string | null = null
    if (next === 'refunded' && parseFloat(ret.refund_amount) > 0) {
      refundReference = window.prompt(
        'Enter the gateway refund reference (confirm the refund has completed):',
      )
      if (!refundReference?.trim()) return
    }
    setBusyId(ret.id)
    try {
      await returnsService.updateReturn(ret.id, {
        status: next,
        refund_reference: refundReference,
      })
      notify.success(`Return ${next}`)
      await load()
    } catch (err) {
      notify.error(err, 'Failed to update return')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Returns</h1>
          <p className="text-sm text-muted-foreground">
            Review customer returns. Approving restocks items; marking
            refunded records the reference and emails the customer.
          </p>
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as (typeof STATUSES)[number])}
          aria-label="Filter by status"
          className="flex h-9 rounded-md border border-input bg-transparent px-3 text-sm shadow-sm"
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === 'all' ? 'All statuses' : s}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Loading returns…
        </p>
      ) : error ? (
        <div className="rounded-lg border border-destructive/40 p-4 text-sm">
          <p className="font-medium text-destructive">{error}</p>
          <Button variant="outline" className="mt-2" onClick={() => void load()}>
            Retry
          </Button>
        </div>
      ) : returns.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          No returns in this state.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-lg border">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/40 text-left">
                <th className="px-3 py-2 font-medium">Order</th>
                <th className="px-3 py-2 font-medium">Reason</th>
                <th className="px-3 py-2 font-medium">Refund</th>
                <th className="px-3 py-2 font-medium">Status</th>
                <th className="px-3 py-2 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {returns.map((ret) => (
                <tr key={ret.id} className="border-b last:border-0">
                  <td className="px-3 py-2 font-medium">
                    {ret.order_number ?? ret.order_id}
                    {ret.description && (
                      <span className="block text-xs font-normal text-muted-foreground">
                        {ret.description}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2">{ret.reason}</td>
                  <td className="px-3 py-2">
                    ₹{ret.refund_amount}
                    {ret.refund_reference && (
                      <span className="block text-xs text-muted-foreground">
                        {ret.refund_reference}
                      </span>
                    )}
                  </td>
                  <td className="px-3 py-2 capitalize">{ret.status}</td>
                  <td className="px-3 py-2">
                    <div className="flex justify-end gap-1">
                      {ret.status === 'requested' && (
                        <>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busyId === ret.id}
                            onClick={() => void act(ret, 'approved')}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={busyId === ret.id}
                            onClick={() => void act(ret, 'rejected')}
                          >
                            Reject
                          </Button>
                        </>
                      )}
                      {ret.status === 'approved' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busyId === ret.id}
                          onClick={() => void act(ret, 'refunded')}
                        >
                          Mark refunded
                        </Button>
                      )}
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
