import {
  MoreHorizontal,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import type { User } from '@/features/users/types/user.types'

const STATUS_BADGE: Record<
  User['status'],
  { bg: string; text: string; dot: string; label: string }
> = {
  active: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    dot: 'bg-emerald-600',
    label: 'Active',
  },
  inactive: {
    bg: 'bg-surface-container',
    text: 'text-secondary',
    dot: 'bg-outline',
    label: 'Inactive',
  },
  draft: {
    bg: 'bg-surface-container-highest',
    text: 'text-secondary',
    dot: 'bg-outline-variant',
    label: 'Draft',
  },
}

const AVATAR_COLOR: Record<
  User['avatarColor'],
  { bg: string; text: string }
> = {
  admin: { bg: 'bg-primary', text: 'text-on-primary' },
  editor: { bg: 'bg-tertiary-fixed', text: 'text-on-tertiary-fixed' },
  viewer: { bg: 'bg-surface-container-high', text: 'text-on-surface' },
  customer: { bg: 'bg-surface-container-low', text: 'text-on-surface-variant' },
  secondary: { bg: 'bg-secondary-container', text: 'text-on-secondary-fixed' },
  tertiary: { bg: 'bg-tertiary-fixed', text: 'text-on-tertiary-fixed' },
  'primary-fixed': { bg: 'bg-primary', text: 'text-on-primary' },
  surface: { bg: 'bg-surface-container', text: 'text-on-surface' },
  'surface-container-high': { bg: 'bg-surface-container-high', text: 'text-on-surface' },
  primary: { bg: 'bg-primary', text: 'text-on-primary' },
}

interface UsersTableProps {
  users: User[]
  selectedIds: string[]
  onSelect: (id: string, checked: boolean) => void
  onSelectAll: (checked: boolean) => void
  onViewDetails: (user: User) => void
}

export default function UsersTable({
  users,
  selectedIds,
  onSelect,
  onSelectAll,
  onViewDetails,
}: UsersTableProps) {
  const isAllSelected =
    users.length > 0 && users.every((u) => selectedIds.includes(u.id))

  return (
    <div className="bg-surface-container-lowest rounded-lg shadow-sm overflow-hidden flex flex-col">
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-surface-container-low/60 font-label-sm text-label-sm text-secondary uppercase tracking-wider">
              <th className="w-10 px-4 py-3 text-center">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={(e) => onSelectAll(e.target.checked)}
                  className="rounded text-primary focus:ring-primary cursor-pointer accent-primary align-middle"
                  id="selectAllUsers"
                />
              </th>
              <th className="px-4 py-3 font-semibold">Customer</th>
              <th className="px-4 py-3 font-semibold">Email</th>
              <th className="px-4 py-3 font-semibold">Phone</th>
              <th className="px-4 py-3 font-semibold">Joined Date</th>
              <th className="px-4 py-3 font-semibold">Orders &amp; Value</th>
              <th className="px-4 py-3 font-semibold">Status</th>
              <th className="px-4 py-3 text-right font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y-0 font-body-md text-body-md">
            {users.map((user) => {
              const isSelected = selectedIds.includes(user.id)
              const badge = STATUS_BADGE[user.status]
              const avatarStyle = AVATAR_COLOR[user.avatarColor]

              return (
                <tr
                  key={user.id}
                  className={cn(
                    'hover:bg-surface-container-low/40 transition-colors group',
                  )}
                >
                  <td className="px-4 py-3.5 text-center">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => onSelect(user.id, e.target.checked)}
                      className="row-checkbox rounded text-primary focus:ring-primary cursor-pointer accent-pointer"
                    />
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full flex items-center justify-center font-label-sm text-label-sm font-semibold shrink-0" style={{ backgroundColor: avatarStyle.bg, color: 'currentColor' }}>
                        {user.initials}
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-body-md text-body-md font-medium text-on-surface group-hover:text-primary truncate">
                          {user.name}
                        </span>
                        <span className="font-code-sm text-code-sm text-secondary font-mono tracking-tight">
                          {user.id}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5 group/copy">
                      <span className="text-on-surface font-body-sm text-body-sm truncate max-w-[190px]">
                        {user.email}
                      </span>
                      <button
                        className="opacity-0 group-hover/copy:opacity-100 text-secondary hover:text-on-surface transition-opacity"
                        title="Copy email"
                        type="button"
                      >
                        <span className="material-symbols-outlined text-[14px]">content_copy</span>
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-code-sm text-code-sm font-mono text-on-surface-variant">
                    {user.phone}
                  </td>
                  <td className="px-4 py-3.5 font-body-sm text-body-sm text-secondary">
                    {user.joinedDate}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-surface-container text-on-surface-variant font-label-sm text-label-sm font-medium">
                        {user.orders} orders
                      </span>
                      <span className="font-code-sm text-code-sm font-mono text-on-surface font-medium">
                        €{user.totalSpent.toFixed(2)}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={cn(
                        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-medium',
                        badge.bg,
                        badge.text,
                      )}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${badge.dot}`}></span>
                      {badge.label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <button
                        className="p-1 rounded text-secondary hover:text-on-surface hover:bg-surface-container transition-colors"
                        title="View details"
                        type="button"
                        onClick={() => onViewDetails(user)}
                      >
                        <span className="material-symbols-outlined text-[18px]">visibility</span>
                      </button>
                      <button
                        className="p-1 rounded text-secondary hover:text-on-surface hover:bg-surface-container transition-colors"
                        title="More options"
                        type="button"
                      >
                        <MoreHorizontal className="text-[18px]" />
                      </button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
