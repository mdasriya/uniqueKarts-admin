import { useCallback, useEffect, useState } from 'react'
import { CircleCheck, Group, RefreshCw, ShieldCheck, User as UserIcon } from 'lucide-react'
import type {
  BackendUser,
  UserPaginationMeta,
  UserStats,
} from '@/features/users/types/user.types'
import { userService } from '@/features/users/services/userService'
import UsersPageHeader from '@/features/users/components/UsersPageHeader'
import UserMetrics from '@/features/users/components/UserMetrics'
import UserFilters from '@/features/users/components/UserFilters'
import UsersTable from '@/features/users/components/UsersTable'
import UsersTableSkeleton from '@/features/users/components/UsersTableSkeleton'
import UserPagination from '@/features/users/components/UserPagination'
import UserDetailsDrawer from '@/features/users/components/UserDetailsDrawer'
import { Skeleton } from '@/components/ui/skeleton'

const DEFAULT_META: UserPaginationMeta = {
  page: 1,
  page_size: 20,
  total_records: 0,
  total_pages: 0,
}

function StatsCardsSkeleton() {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6"
      role="status"
      aria-label="Loading user statistics"
    >
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="relative overflow-hidden bg-surface-container-lowest rounded-lg p-4 shadow-sm flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="w-8 h-8 rounded" />
          </div>
          <Skeleton className="h-7 w-20 mt-3" />
        </div>
      ))}
    </div>
  )
}

export default function UsersPage() {
  const [users, setUsers] = useState<BackendUser[]>([])
  const [meta, setMeta] = useState<UserPaginationMeta>(DEFAULT_META)
  const [stats, setStats] = useState<UserStats | null>(null)
  const [isStatsLoading, setIsStatsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [role, setRole] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [drawerUserId, setDrawerUserId] = useState<string | null>(null)
  const [isInitialLoading, setIsInitialLoading] = useState(true)
  const [isFetching, setIsFetching] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchUsers = useCallback(async () => {
    setIsFetching(true)
    try {
      const result = await userService.listUsers({ page, pageSize, search, status, role })
      setUsers(result.items)
      setMeta(result.pagination)
      setError(null)
      if (result.pagination.total_pages > 0 && page > result.pagination.total_pages) {
        setPage(result.pagination.total_pages)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    } finally {
      setIsFetching(false)
      setIsInitialLoading(false)
    }
  }, [page, pageSize, search, status, role])

  const fetchStats = useCallback(async () => {
    try {
      setStats(await userService.getUserStats())
    } catch {
      setStats(null)
    } finally {
      setIsStatsLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchUsers()
  }, [fetchUsers])

  useEffect(() => {
    void fetchStats()
  }, [fetchStats])

  const hasActiveFilters = search.trim() !== '' || status !== 'all' || role !== 'all'

  const handleResetFilters = () => {
    setSearch('')
    setStatus('all')
    setRole('all')
    setPage(1)
  }

  const handleUserUpdated = (updated: BackendUser) => {
    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)))
    void fetchStats()
  }

  const drawerUser = users.find((u) => u.id === drawerUserId) ?? null
  const statValue = (value: number | undefined) =>
    value !== undefined ? value.toLocaleString() : '—'

  return (
    <div className="flex flex-col w-full">
      <UsersPageHeader />

      {isStatsLoading ? (
        <StatsCardsSkeleton />
      ) : (
        <section
          className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6 mb-6"
          aria-label="User summary statistics"
        >
          <UserMetrics
            label="Total Users"
            value={statValue(stats?.total_users)}
            icon={Group}
            iconVariant="default"
          />
          <UserMetrics
            label="Active Users"
            value={statValue(stats?.active_users)}
            icon={CircleCheck}
            iconVariant="surface-high"
            variant="active"
          />
          <UserMetrics
            label="Inactive Users"
            value={statValue(stats?.inactive_users)}
            icon={UserIcon}
            iconVariant="default"
          />
          <UserMetrics
            label="Admin Users"
            value={statValue(stats?.admin_users)}
            icon={ShieldCheck}
            iconVariant="secondary"
          />
        </section>
      )}

      <UserFilters
        search={search}
        status={status}
        role={role}
        onSearchChange={(value) => {
          setSearch(value)
          setPage(1)
        }}
        onStatusChange={(value) => {
          setStatus(value)
          setPage(1)
        }}
        onRoleChange={(value) => {
          setRole(value)
          setPage(1)
        }}
        onReset={handleResetFilters}
      />

      {error && users.length > 0 && (
        <div className="rounded-md bg-error/10 px-4 py-3 text-sm text-error border border-error/20 mb-4 flex items-center justify-between gap-3">
          <span>{error}</span>
          <button
            onClick={() => void fetchUsers()}
            className="inline-flex items-center gap-1.5 font-medium shrink-0 hover:underline"
            type="button"
          >
            <RefreshCw className="text-[14px]" /> Retry
          </button>
        </div>
      )}

      <section className="bg-surface-container-lowest rounded-lg shadow-sm overflow-hidden flex flex-col">
        {isInitialLoading ? (
          <UsersTableSkeleton />
        ) : error && users.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[320px] gap-4 px-4">
            <p className="font-body-md text-body-md text-error text-center">{error}</p>
            <button
              onClick={() => void fetchUsers()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm font-medium shadow-sm hover:bg-primary/90 transition-colors"
              type="button"
            >
              <RefreshCw className="text-[16px]" /> Retry
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[320px] gap-2 px-4 text-center">
            <p className="font-headline-sm text-headline-sm text-on-surface">No users found</p>
            <p className="font-body-sm text-body-sm text-secondary max-w-md">
              {hasActiveFilters
                ? 'No users match your search or filters.'
                : 'Users will appear here once accounts are created.'}
            </p>
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="mt-2 px-4 py-2 rounded-lg bg-surface-container-low text-on-surface font-body-sm text-body-sm font-medium shadow-sm hover:bg-surface-container transition-colors"
                type="button"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <div
            aria-busy={isFetching}
            className={isFetching ? 'opacity-60 transition-opacity' : 'transition-opacity'}
          >
            <UsersTable users={users} onViewDetails={(user) => setDrawerUserId(user.id)} />
          </div>
        )}
        {!isInitialLoading && (
          <UserPagination
            totalCount={meta.total_records}
            page={meta.page}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(size) => {
              setPageSize(size)
              setPage(1)
            }}
          />
        )}
      </section>

      <UserDetailsDrawer
        open={drawerUser !== null}
        user={drawerUser}
        onClose={() => setDrawerUserId(null)}
        onUserUpdated={handleUserUpdated}
      />
    </div>
  )
}
