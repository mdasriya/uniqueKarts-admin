import { Link } from 'react-router'
import {
  Upload,
  Tag,
  ShieldCheck,
  ChevronRight,
  Zap,
  type LucideProps,
} from 'lucide-react'

interface ShortcutProps {
  label: string
  icon: React.ComponentType<LucideProps>
  badge?: string | number
  href?: string
  withArrow?: boolean
  onClick?: React.MouseEventHandler<HTMLAnchorElement>
}

const Shortcut = ({
  label,
  icon: Icon,
  badge,
  href = '#',
  withArrow = false,
  onClick,
}: ShortcutProps) => {
  return (
    <Link
      to={href}
      onClick={onClick}
      className="flex items-center justify-between p-2.5 rounded-lg bg-surface-container-low hover:bg-surface-container transition-colors group"
    >
      <div className="flex items-center gap-2">
        <Icon className="text-secondary text-[18px] group-hover:text-on-surface" />
        <span className="font-body-sm text-body-sm font-medium text-on-surface">
          {label}
        </span>
      </div>
      {badge !== undefined ? (
        <span className="font-code-sm text-[11px] text-secondary uppercase bg-surface-container-lowest px-1.5 py-0.5 rounded">
          {badge}
        </span>
      ) : withArrow ? (
        <ChevronRight className="text-secondary text-[16px] group-hover:translate-x-0.5 transition-transform" />
      ) : null}
    </Link>
  )
}

interface QuickOperationsProps {
  onPendingApprovals: () => void
}

export default function QuickOperations({ onPendingApprovals }: QuickOperationsProps) {
  return (
    <div className="bg-surface-container-lowest rounded-lg shadow-sm p-4 flex flex-col gap-1.5">
      <div className="flex items-center justify-between pb-1">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Quick Operations
        </span>
        <Zap className="text-secondary text-[18px]" />
      </div>
      <div className="flex flex-col gap-1">
        <Shortcut
          label="Import Inventory Catalog"
          icon={Upload}
          badge="CSV"
          href="/products"
        />
        <Shortcut label="Manage Price Tiers" icon={Tag} withArrow href="/products" />
        <Shortcut
          label="Review Pending Approvals"
          icon={ShieldCheck}
          badge={3}
          href="#"
          onClick={() => {
            onPendingApprovals()
          }}
        />
      </div>
    </div>
  )
}
