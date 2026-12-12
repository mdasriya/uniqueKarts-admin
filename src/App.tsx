import { lazy, Suspense } from 'react'
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router'
import AppLayout from '@/components/layout/AppLayout'
import { AuthProvider } from '@/features/auth/hooks/useAuth'

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const About = lazy(() => import('./pages/About'))
const ProductsPage = lazy(() => import('./features/products/ProductsPage'))
const CreateProductPage = lazy(() => import('./features/products/pages/CreateProductPage'))
const CategoriesPage = lazy(() => import('./features/categories/CategoriesPage'))
const OrdersPage = lazy(() => import('./features/orders/OrdersPage'))
const UsersPage = lazy(() => import('./features/users/UsersPage'))
const SettingsPage = lazy(() => import('./pages/Settings'))
const ComingSoon = lazy(() => import('./pages/ComingSoon'))

const router = createBrowserRouter([
  {
    path: '/',
    element: (
      <AuthProvider>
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
    </Suspense>
  )
}

export default App
