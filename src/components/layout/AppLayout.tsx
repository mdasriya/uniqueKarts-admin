import { Outlet, useNavigate } from 'react-router'
import { useCallback, useEffect, useState } from 'react'
import Sidebar from '@/components/dashboard/Sidebar'
import Header from '@/components/dashboard/Header'
import { useAuth } from '@/features/auth/hooks/useAuth'

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isCollapsed, setIsCollapsed] = useState(false)
  const { isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()

  const closeSidebar = useCallback(() => setIsSidebarOpen(false), [])
  const toggleSidebar = useCallback(() => setIsSidebarOpen((p) => !p), [])
  const toggleCollapse = useCallback(() => setIsCollapsed((p) => !p), [])

  // Lock body scroll while the mobile drawer is open; restore on close / unmount.
  useEffect(() => {
    document.body.style.overflow = isSidebarOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [isSidebarOpen])

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!isAuthenticated) {
    navigate('/login')
    return null
  }

  return (
    <div
      className={`h-[100dvh] w-full bg-surface overflow-hidden transition-[padding] duration-300 ${
        isCollapsed ? 'lg:pl-[68px]' : 'lg:pl-[260px]'
      }`}
    >
      {/* Desktop: fixed viewport sidebar (260px expanded / 68px collapsed rail);
          main area offset via lg padding. Mobile: slide-in drawer with backdrop + scroll lock. */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={closeSidebar}
        isCollapsed={isCollapsed}
        onToggleCollapse={toggleCollapse}
      />
      {/* Mobile backdrop: covers header and main content when the drawer is open. */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
          aria-hidden="true"
        />
      )}
      <div className="h-full min-w-0 flex flex-col overflow-hidden">
        <Header onToggleSidebar={toggleSidebar} />
        <main
          className="flex-1 min-w-0 min-h-0 overflow-y-auto overflow-x-hidden bg-surface px-6 py-4"
        >
          <Outlet />
        </main>
      </div>
    </div>
  )
}
