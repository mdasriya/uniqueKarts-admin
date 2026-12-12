import { Outlet, useNavigate } from 'react-router'
import { useCallback, useEffect, useState } from 'react'
import Sidebar from '@/components/dashboard/Sidebar'
import Header from '@/components/dashboard/Header'
import { useAuth } from '@/features/auth/hooks/useAuth'

export default function AppLayout() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const { isAuthenticated, isLoading } = useAuth()
  const navigate = useNavigate()

  const closeSidebar = useCallback(() => setIsSidebarOpen(false), [])
  const toggleSidebar = useCallback(() => setIsSidebarOpen((p) => !p), [])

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
    <div className="flex min-h-screen bg-surface overflow-hidden">
      {/* Desktop: persistent sidebar (static flex child, 260px) with main taking the remaining width.
          Mobile: slide-in drawer controlled by isSidebarOpen, with a backdrop and body scroll lock. */}
      <Sidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
        <Header onToggleSidebar={toggleSidebar} />
        <main
          className="flex-1 min-w-0 min-h-0 overflow-y-auto pt-20 lg:pt-24 bg-surface px-6 py-6"
        >
          {/* Mobile backdrop: only present when the drawer is open, never blurs the desktop dashboard. */}
          {isSidebarOpen && (
            <div
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
              onClick={closeSidebar}
              aria-hidden="true"
            />
          )}
          <Outlet />
        </main>
      </div>
    </div>
  )
}
