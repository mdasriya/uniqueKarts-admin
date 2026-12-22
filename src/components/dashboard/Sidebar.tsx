import { useLocation, Link } from 'react-router'
import {
  Home,
  Layout,
  LayoutDashboard,
  Package,
  ScrollText,
  List,
  ShoppingBag,
  Tag,
  Undo2,
  Users,
  Settings,
  X,
  PanelLeft,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth } from '@/features/auth/hooks/useAuth'

interface SidebarItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const MAIN_ITEMS: SidebarItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/home', label: 'Home', icon: Home },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/categories', label: 'Categories', icon: List },
  { href: '/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/users', label: 'Users', icon: Users },
  { href: '/coupons', label: 'Coupons', icon: Tag },
  { href: '/returns', label: 'Returns', icon: Undo2 },
]

const SYSTEM_ITEMS: SidebarItem[] = [
  { href: '/audit-logs', label: 'Audit Logs', icon: ScrollText },
  { href: '/admin-users', label: 'Admin Users', icon: Settings },
  { href: '/settings', label: 'Settings', icon: Settings },
]

const SectionLabel = ({
  children,
  className,
  collapsed,
}: {
  children: React.ReactNode
  className?: string
  collapsed?: boolean
}) => (
  <div
    className={cn(
      'font-label-sm text-label-sm uppercase tracking-wider text-secondary px-2 py-1',
      collapsed && 'lg:hidden',
      className,
    )}
  >
    {children}
  </div>
)

const NavLink = ({
  item,
  isActive,
  onClose,
  collapsed,
}: {
  item: SidebarItem
  isActive: boolean
  onClose: () => void
  collapsed?: boolean
}) => {
  const Icon = item.icon
  return (
    <Link
      to={item.href}
      onClick={onClose}
      title={item.label}
      className={cn(
        'flex items-center gap-2 px-3 py-2.5 rounded-lg transition-colors font-body-sm text-body-sm',
        collapsed && 'lg:justify-center lg:px-0',
        isActive
          ? 'bg-primary-container text-on-primary font-medium'
          : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
      )}
      aria-current={isActive ? 'page' : undefined}
    >
      <Icon className="text-[18px] shrink-0" />
      <span className={cn(collapsed && 'lg:hidden')}>{item.label}</span>
    </Link>
  )
}

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
  /** Desktop icon-rail mode (mobile drawer always expanded). */
  isCollapsed?: boolean
  onToggleCollapse?: () => void
}

export default function Sidebar({
  isOpen,
  onClose,
  isCollapsed = false,
  onToggleCollapse,
}: SidebarProps) {
  const location = useLocation()
  const { user } = useAuth()
  const displayName = user?.name?.trim() || user?.email || 'Admin'
  const displayRole = (user?.role ?? '').replace(/_/g, ' ').toLowerCase()

  const handleClose = () => {
    onClose()
  }

  return (
    <aside
      className={cn(
        // Fixed viewport sidebar rail: 260px wide, full viewport height, anchored at (0, 0).
        // Desktop stays fixed in the viewport so main content scrolls independently;
        // mobile slides in as a drawer controlled by isOpen.
        'fixed top-0 left-0 h-[100dvh] w-[260px] shrink-0 flex flex-col bg-surface-container-low',
        'shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-[width,transform] duration-300 ease-in-out',
        isCollapsed ? 'lg:w-[68px]' : 'lg:w-[260px]',
        'z-50 lg:z-30',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        'lg:translate-x-0',
      )}
      aria-label="Navigation"
    >
      {/* SidebarHeader: branding + mobile close trigger. shrink-0 so it never scrolls away. */}
      <div
        className={cn(
          'h-16 px-4 flex items-center justify-between bg-surface-container-low shrink-0',
          // Collapsed rail is 68px: brand group hides and the toggle centers
          // inside the rail. Previously logo+toggle (~66px + padding) overflowed
          // the rail and slid under the header (z-[35] > sidebar lg:z-30),
          // clipping the PanelLeft icon.
          isCollapsed && 'lg:justify-center',
        )}
      >
        <div className={cn('flex items-center gap-2', isCollapsed && 'lg:hidden')}>
          <div className="w-7 h-7 bg-primary flex items-center justify-center rounded shrink-0">
            <Layout className="text-on-primary text-[16px]" />
          </div>
          <span
            className={cn(
              'font-headline-md text-headline-md text-on-surface tracking-tight',
              isCollapsed && 'lg:hidden',
            )}
          >
            UniqueKarts
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={onToggleCollapse}
            className="hidden lg:inline-flex shrink-0 p-1.5 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
            aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!isCollapsed}
          >
            <PanelLeft className="text-[18px]" />
          </button>
          <button
            onClick={handleClose}
            className="lg:hidden p-1.5 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
            aria-label="Close navigation"
          >
            <X className="text-[18px]" />
          </button>
        </div>
      </div>
      {/* SidebarContent: scrollable navigation groups. Internal overflow only; header/footer stay fixed. */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2 mt-6">
        <nav className="flex flex-col gap-0.5">
          <SectionLabel collapsed={isCollapsed}>Main Overview</SectionLabel>
          {MAIN_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              collapsed={isCollapsed}
              isActive={
                item.href === '/products'
                  ? location.pathname.startsWith('/products') ||
                    location.pathname.startsWith('/admin/products')
                  : location.pathname === item.href
              }
              onClose={handleClose}
            />
          ))}
          <SectionLabel collapsed={isCollapsed} className="mt-6 pt-1">Governance / System</SectionLabel>
          {SYSTEM_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              collapsed={isCollapsed}
              isActive={location.pathname === item.href}
              onClose={handleClose}
            />
          ))}
        </nav>
      </div>
      {/* SidebarFooter: signed-in admin (real session data). */}
      <div className="p-4 m-2 bg-surface-container flex flex-col gap-1 rounded-lg shrink-0">
        <div className={cn('font-body-sm text-body-sm text-on-surface font-medium truncate', isCollapsed && 'lg:hidden')}>
          {displayName}
        </div>
        {displayRole && (
          <div className={cn('font-code-sm text-code-sm text-secondary truncate capitalize', isCollapsed && 'lg:hidden')}>
            {displayRole}
          </div>
        )}
      </div>
    </aside>
  )
}
