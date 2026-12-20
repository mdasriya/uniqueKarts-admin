import { lazy, Suspense } from 'react'
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router'
import { Toaster } from 'react-hot-toast'
import AppLayout from '@/components/layout/AppLayout'
import RouteTitleSync from '@/components/layout/RouteTitleSync'
import { AuthProvider } from '@/features/auth/hooks/useAuth'

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const About = lazy(() => import('./pages/About'))
const ProductsPage = lazy(() => import('./features/products/ProductsPage'))
const CreateProductPage = lazy(() => import('./features/products/pages/CreateProductPage'))
const CategoriesPage = lazy(() => import('./features/categories/CategoriesPage'))
const OrdersPage = lazy(() => import('./features/orders/OrdersPage'))
const UsersPage = lazy(() => import('./features/users/UsersPage'))
const CouponsPage = lazy(() => import('./features/coupons/CouponsPage'))
const ReturnsPage = lazy(() => import('./features/returns/ReturnsPage'))
const AuditLogsPage = lazy(() => import('./features/audit/AuditLogsPage'))
const SettingsPage = lazy(() => import('./pages/Settings'))
const ComingSoon = lazy(() => import('./pages/ComingSoon'))

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <AuthProvider>
        <RouteTitleSync />
        <Outlet />
      </AuthProvider>
    ),
    children: [
      { path: 'login', element: <LoginPage /> },
      {
        path: '/',
        element: <AppLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'about', element: <About /> },
          { path: 'products', element: <ProductsPage /> },
          { path: 'products/create', element: <CreateProductPage mode="create" /> },
          { path: 'products/:id/edit', element: <CreateProductPage mode="edit" /> },
          { path: 'products/:id/view', element: <CreateProductPage mode="view" /> },
          { path: 'admin/products', element: <ProductsPage /> },
          { path: 'admin/products/create', element: <CreateProductPage mode="create" /> },
          { path: 'admin/products/:id/edit', element: <CreateProductPage mode="edit" /> },
          { path: 'admin/products/:id/view', element: <CreateProductPage mode="view" /> },
          { path: 'categories', element: <CategoriesPage /> },
          { path: 'orders', element: <OrdersPage /> },
          { path: 'users', element: <UsersPage /> },
          { path: 'coupons', element: <CouponsPage /> },
          { path: 'returns', element: <ReturnsPage /> },
          { path: 'audit-logs', element: <AuditLogsPage /> },
          { path: 'settings', element: <SettingsPage /> },
          { path: 'admin-users', element: <ComingSoon title="Admin Users" /> },
        ],
      },
    ],
  },
])

function App() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-surface flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        </div>
      }
    >
      <RouterProvider router={router} />
      {/* Single global toaster for the whole admin panel (incl. login page).
          Styled to match admin design tokens: white surface, subtle border,
          soft shadow, charcoal text, green success / red error icons. */}
      <Toaster
        position="top-right"
        reverseOrder={false}
        gutter={8}
        containerStyle={{ zIndex: 9999 }}
        toastOptions={{
          duration: 4000,
          style: {
            background: '#ffffff',
            color: '#1a1c1b',
            border: '1px solid #ccc6bd',
            borderRadius: '10px',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1)',
            fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            fontSize: '13px',
            lineHeight: '18px',
            maxWidth: 'calc(100vw - 32px)',
            padding: '10px 14px',
          },
          success: {
            iconTheme: { primary: '#16a34a', secondary: '#ffffff' },
          },
          error: {
            iconTheme: { primary: '#ba1a1a', secondary: '#ffffff' },
          },
          loading: {
            iconTheme: { primary: '#1a1c1b', secondary: '#e9e8e6' },
          },
        }}
      />
    </Suspense>
  )
}

export default App
