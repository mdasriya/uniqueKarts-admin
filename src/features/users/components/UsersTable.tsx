import { Eye } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { User } from '@/features/users/types/user.types'
import {
  formatJoinedDate,
  formatUserRole,
  getUserInitials,
  isStaffRole,
} from '@/features/users/types/user.types'

interface UsersTableProps {
  users: User[]
  onViewDetails: (user: User) => void
}

export default function UsersTable({ users, onViewDetails }: UsersTableProps) {
  return (
    <div className="overflow-x-auto w-full">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-surface-container-low/60 font-label-sm text-label-sm text-secondary uppercase tracking-wider">
            <th className="px-4 py-3 font-semibold" scope="col">Customer</th>
            <th className="px-4 py-3 font-semibold" scope="col">Email</th>
            <th className="px-4 py-3 font-semibold" scope="col">Phone</th>
            <th className="px-4 py-3 font-semibold" scope="col">Role</th>
            <th className="px-4 py-3 font-semibold" scope="col">Joined Date</th>
            <th className="px-4 py-3 font-semibold" scope="col">Status</th>
            <th className="px-4 py-3 text-right font-semibold" scope="col">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-outline-variant/40 font-body-md text-body-md">
          {users.map((user) => (
            <tr
              key={user.id}
              className="hover:bg-surface-container-low/40 transition-colors group"
            >
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      'w-9 h-9 rounded-full flex items-center justify-center font-label-sm text-label-sm font-semibold shrink-0',
                      isStaffRole(user.role)
                        ? 'bg-primary text-on-primary'
                        : 'bg-secondary-container text-on-surface',
                    )}
                  >
                    {getUserInitials(user.name)}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-body-md text-body-md font-medium text-on-surface group-hover:text-primary truncate">
                      {user.name}
                    </span>
                    <span className="font-code-sm text-code-sm text-secondary font-mono tracking-tight truncate">
                      {user.id}
                    </span>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3.5">
                <span className="text-on-surface font-body-sm text-body-sm truncate max-w-[220px] block">
                  {user.email}
                </span>
              </td>
              <td className="px-4 py-3.5 font-code-sm text-code-sm font-mono text-on-surface-variant whitespace-nowrap">
                {user.phone ?? '—'}
              </td>
              <td className="px-4 py-3.5 whitespace-nowrap">
                <span
                  className={cn(
                    'inline-flex items-center px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-medium',
                    isStaffRole(user.role)
                      ? 'bg-primary text-on-primary'
                      : 'bg-surface-container text-on-surface-variant',
                  )}
                >
                  {formatUserRole(user.role)}
                </span>
              </td>
              <td className="px-4 py-3.5 font-body-sm text-body-sm text-secondary whitespace-nowrap">
                {formatJoinedDate(user.created_at)}
              </td>
              <td className="px-4 py-3.5 whitespace-nowrap">
                <span
                  className={cn(
                    'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full font-label-sm text-label-sm font-medium',
                    user.is_active
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-surface-container text-secondary',
                  )}
                >
                  <span
                    className={cn(
                      'w-1.5 h-1.5 rounded-full',
                      user.is_active ? 'bg-emerald-600' : 'bg-outline',
                    )}
                  />
                  {user.is_active ? 'Active' : 'Inactive'}
                </span>
              </td>
              <td className="px-4 py-3.5 text-right whitespace-nowrap">
                <button
                  className="p-1.5 rounded text-secondary hover:text-on-surface hover:bg-surface-container transition-colors"
                  title="View details"
                  aria-label={`View details for ${user.name}`}
                  type="button"
                  onClick={() => onViewDetails(user)}
                >
                  <Eye className="text-[18px]" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
