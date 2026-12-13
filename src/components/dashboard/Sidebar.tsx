import { useLocation, Link } from 'react-router'
import {
  Layout,
  LayoutDashboard,
  Package,
  List,
  ShoppingBag,
  Users,
  Settings,
  X,
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface SidebarItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
}

const MAIN_ITEMS: SidebarItem[] = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/products', label: 'Products', icon: Package },
  { href: '/categories', label: 'Categories', icon: List },
  { href: '/orders', label: 'Orders', icon: ShoppingBag },
  { href: '/users', label: 'Users', icon: Users },
]

const SYSTEM_ITEMS: SidebarItem[] = [
  { href: '/admin-users', label: 'Admin Users', icon: Settings },
  { href: '/settings', label: 'Settings', icon: Settings },
]

const SectionLabel = ({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) => (
  <div className={cn('font-label-sm text-label-sm uppercase tracking-wider text-secondary px-2 py-1', className)}>
    {children}
  </div>
)

const NavLink = ({
  item,
  isActive,
  onClose,
}: {
  item: SidebarItem
  isActive: boolean
  onClose: () => void
}) => {
  const Icon = item.icon
  return (
    <Link
      to={item.href}
      onClick={onClose}
      className={cn(
        'flex items-center gap-2 px-3 py-2.5 rounded-lg transition-colors font-body-sm text-body-sm',
        isActive
          ? 'bg-primary-container text-on-primary font-medium'
          : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface',
      )}
      aria-current={isActive ? 'page' : undefined}
    >
      <Icon className="text-[18px]" />
      <span>{item.label}</span>
    </Link>
  )
}

interface SidebarProps {
  isOpen: boolean
  onClose: () => void
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const location = useLocation()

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
        'shadow-[0_1px_8px_rgba(0,0,0,0.04)] transition-transform duration-300 ease-in-out',
        'z-50 lg:z-30',
        isOpen ? 'translate-x-0' : '-translate-x-full',
        'lg:translate-x-0',
      )}
      aria-label="Navigation"
    >
      {/* SidebarHeader: branding + mobile close trigger. shrink-0 so it never scrolls away. */}
      <div className="h-16 px-4 flex items-center justify-between bg-surface-container-low shrink-0">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary flex items-center justify-center rounded">
            <Layout className="text-on-primary text-[16px]" />
          </div>
          <span className="font-headline-md text-headline-md text-on-surface tracking-tight">
            uniqueKarts
          </span>
        </div>
        <button
          onClick={handleClose}
          className="lg:hidden p-1.5 rounded text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
          aria-label="Close navigation"
        >
          <X className="text-[18px]" />
        </button>
      </div>
      {/* SidebarContent: scrollable navigation groups. Internal overflow only; header/footer stay fixed. */}
      <div className="flex-1 min-h-0 overflow-y-auto px-2 mt-6">
        <nav className="flex flex-col gap-0.5">
          <SectionLabel>Main Overview</SectionLabel>
          {MAIN_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              isActive={
                item.href === '/products'
                  ? location.pathname.startsWith('/products') ||
                    location.pathname.startsWith('/admin/products')
                  : location.pathname === item.href
              }
              onClose={handleClose}
            />
          ))}
          <SectionLabel className="mt-6 pt-1">Governance / System</SectionLabel>
          {SYSTEM_ITEMS.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              isActive={location.pathname === item.href}
              onClose={handleClose}
            />
          ))}
        </nav>
      </div>
      {/* SidebarFooter: status / account info. shrink-0 so it stays at the bottom. */}
      <div className="p-4 m-2 bg-surface-container flex flex-col gap-1 rounded-lg shrink-0">
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
          <span className="font-code-sm text-code-sm text-on-surface font-medium">
            mTLS Active • v2.14.9
          </span>
        </div>
        <div className="font-code-sm text-code-sm text-secondary truncate">
          Node: eu-central-uniquekarts-01
        </div>
      </div>
    </aside>
  )
}
