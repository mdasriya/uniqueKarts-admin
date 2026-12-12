import { useMemo, useState } from 'react'
import type { User } from '@/features/users/types/user.types'
import { USERS, USERS_COUNT } from '@/features/users/data/users.data'
import UsersPageHeader from '@/features/users/components/UsersPageHeader'
import UserMetrics from '@/features/users/components/UserMetrics'
import UserFilters from '@/features/users/components/UserFilters'
import UsersTable from '@/features/users/components/UsersTable'
import UserPagination from '@/features/users/components/UserPagination'
import UserDetailsDrawer from '@/features/users/components/UserDetailsDrawer'
import { Group, CircleCheck, User as UserIcon } from 'lucide-react'

const INITIAL_FILTERS = {
  search: '',
  status: 'all',
  role: 'all',
  dateRange: 'all',
  sort: 'newest',
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>(USERS)
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(8)
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [drawerUser, setDrawerUser] = useState<User | null>(null)

  const closeAllMenus = () => {}

  const filtered = useMemo(() => {
    let result = users.filter((u) => {
      if (filters.search) {
        const q = filters.search.toLowerCase()
        if (
          !u.name.toLowerCase().includes(q) &&
          !u.email.toLowerCase().includes(q) &&
          !u.phone.toLowerCase().includes(q) &&
          !u.id.toLowerCase().includes(q)
        )
          return false
      }
      if (filters.status !== 'all' && u.status !== filters.status)
        return false
      if (filters.role !== 'all' && u.role !== filters.role) return false
      return true
    })
    switch (filters.sort) {
      case 'oldest':
        result = [...result].sort((a, b) =>
          new Date(a.joinedDate).getTime() - new Date(b.joinedDate).getTime(),
        )
        break
      case 'name_asc':
        result = [...result].sort((a, b) => a.name.localeCompare(b.name))
        break
      case 'name_desc':
        result = [...result].sort((a, b) => b.name.localeCompare(a.name))
        break
      case 'orders_asc':
        result = [...result].sort((a, b) => a.orders - b.orders)
        break
      case 'orders_desc':
        result = [...result].sort((a, b) => b.orders - a.orders)
        break
      case 'spend_asc':
        result = [...result].sort((a, b) => a.totalSpent - b.totalSpent)
        break
      case 'spend_desc':
        result = [...result].sort((a, b) => b.totalSpent - a.totalSpent)
        break
      default:
        break
    }
    return result
  }, [users, filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginated = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, currentPage, pageSize])

  const handleFilterChange = (next: typeof filters) => {
    setFilters(next)
    setPage(1)
    closeAllMenus()
  }

  const handleExportCsv = () => {
    const headers = [
      'id',
      'name',
      'email',
      'phone',
      'role',
      'status',
      'joinedDate',
      'orders',
      'totalSpent',
    ]
    const rows = users.map((u) =>
      [
        u.id,
        u.name,
        u.email,
        u.phone,
        u.role,
        u.status,
        u.joinedDate,
        u.orders,
        u.totalSpent,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(','),
    )
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'atelier-users-export.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleImportCsv = (file: File) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      const lines = text.trim().split('\n')
      if (lines.length < 2) return
      const header = lines[0].split(',').map((h) => h.trim().replace(/"/g, ''))
      const parsed: User[] = lines.slice(1).map((line) => {
        const values = line.split(',').map((v) => v.trim().replace(/"/g, ''))
        const row: Record<string, string> = {}
        header.forEach((h, i) => {
          row[h] = values[i] ?? ''
        })
        return {
          id: row.id || `usr-${Date.now()}`,
          name: row.name || 'New User',
          email: row.email || '',
          phone: row.phone || '',
          initials: row.name?.charAt(0) || 'U',
          avatarColor: 'secondary',
          role: (row.role as User['role']) || 'customer',
          status: (row.status as User['status']) || 'active',
          joinedDate: row.joinedDate || 'Just now',
          orders: parseInt(row.orders, 10) || 0,
          totalSpent: parseFloat(row.totalSpent) || 0,
          address: {
            street: '',
            postalCode: '',
            city: '',
            country: '',
          },
          lastOrderDate: null,
        }
      })
      setUsers(parsed)
      setSelectedIds([])
    }
    reader.readAsText(file)
    closeAllMenus()
  }

  const handleDownloadTemplate = () => {
    const blob = new Blob(
      ['id,name,email,phone,role,status,joinedDate,orders,totalSpent\nusr-001,Example User,user@example.com,+49 170 1234567,customer,active,Mar 01, 2025,0,0.00'],
      { type: 'text/csv;charset=utf-8;' },
    )
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'atelier-users-template.csv'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    closeAllMenus()
  }

  const handleAddUser = () => {
    // Placeholder for future implementation - New User action
    closeAllMenus()
  }

  const handleViewDetails = (user: User) => {
    setDrawerUser(user)
  }

  const handleSaveUser = (values: Partial<User>) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === drawerUser?.id ? { ...u, ...values } : u,
      ),
    )
    setDrawerUser(null)
  }

  return (
    <div className="flex flex-col w-full">
      <UsersPageHeader
        onExportCsv={handleExportCsv}
        onImportCsv={handleImportCsv}
        onDownloadTemplate={handleDownloadTemplate}
        onAddUser={handleAddUser}
        isImportExportOpen={false}
        onToggleImportExport={() => {}}
      />
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <UserMetrics
          label="Total Customers"
          value={users.length.toLocaleString()}
          icon={Group}
          supportingText="Lifetime registered across storefronts"
          iconVariant="default"
        />
        <UserMetrics
          label="Active Accounts"
          value={users.filter((u) => u.status === 'active').length.toLocaleString()}
          chip="95.1%"
          chipVariant="default"
          supportingText="Good standing & recent checkout activity"
          icon={CircleCheck}
          iconVariant="surface-high"
          variant="active"
        />
        <UserMetrics
          label="Inactive / Dormant"
          value={users.filter((u) => u.status === 'inactive').length.toLocaleString()}
          chip="Review Needed"
          chipVariant="urgent"
          supportingText="No activity in 12+ months or disabled"
          icon={UserIcon}
          iconVariant="default"
        />
      </section>
      <UserFilters onFilterChange={handleFilterChange} />
      <section className="bg-surface-container-lowest rounded-lg shadow-sm overflow-hidden flex flex-col">
        <UsersTable
          users={paginated}
          selectedIds={selectedIds}
          onSelect={(id, checked) => {
            setSelectedIds((prev) =>
              checked ? [...prev, id] : prev.filter((i) => i !== id),
            )
          }}
          onSelectAll={(checked) => {
            setSelectedIds(
              checked ? paginated.map((u) => u.id) : [],
            )
          }}
          onViewDetails={handleViewDetails}
        />
        <UserPagination
          totalCount={USERS_COUNT}
          page={currentPage}
          pageSize={pageSize}
          onPageChange={(p) => {
            setPage(p)
            closeAllMenus()
          }}
          onPageSizeChange={(size) => {
            setPageSize(size)
            setPage(1)
            closeAllMenus()
          }}
        />
      </section>

      <UserDetailsDrawer
        open={drawerUser !== null}
        user={drawerUser}
        onClose={() => setDrawerUser(null)}
        onSave={handleSaveUser}
      />
    </div>
  )
}
