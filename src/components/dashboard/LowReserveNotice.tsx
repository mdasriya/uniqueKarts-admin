import { Link } from 'react-router'
import { Bell, ChevronRight } from 'lucide-react'

interface LowReserveNoticeProps {
  /** Real count of active products with variants at/below threshold. */
  count: number
  loading: boolean
}

export default function LowReserveNotice({ count, loading }: LowReserveNoticeProps) {
  return (
    <div className="mt-1 p-3 rounded-lg bg-surface-container flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <Bell className="text-on-surface text-[16px]" />
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-semibold">
          Low Reserve Notice
        </span>
      </div>
      <p className="font-body-sm text-body-sm text-secondary">
        {loading
          ? 'Checking current stock levels…'
          : count > 0
            ? `${count} product${count === 1 ? '' : 's'} ha${count === 1 ? 's' : 've'} variants at or below their low-stock threshold.`
            : 'All products are adequately stocked right now.'}
      </p>
      <Link
        to="/products"
        className="font-body-sm text-body-sm text-on-surface font-medium underline underline-offset-4 hover:text-secondary self-start pt-0.5 transition-colors"
      >
        View items <ChevronRight className="inline text-[14px]" />
      </Link>
    </div>
  )
}
