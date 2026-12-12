import { Link } from 'react-router'
import { Bell, ChevronRight } from 'lucide-react'

export default function LowReserveNotice() {
  return (
    <div className="mt-1 p-3 rounded-lg bg-surface-container flex flex-col gap-1.5">
      <div className="flex items-center gap-1.5">
        <Bell className="text-on-surface text-[16px]" />
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface font-semibold">
          Low Reserve Notice
        </span>
      </div>
      <p className="font-body-sm text-body-sm text-secondary">
        3 products currently low in stock (less than 5 units remaining in Zurich repository).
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
