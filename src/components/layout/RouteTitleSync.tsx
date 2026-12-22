import { useEffect } from 'react'
import { useLocation } from 'react-router'

/**
 * Centralized per-route browser tab titles: "<Page> | UniqueKarts".
 * Prefix-matched so nested routes (e.g. /products/:id/edit) inherit the
 * section title. Root "/" is Dashboard; unknown paths fall back to the
 * bare brand. Rendered once at the router root — no per-page title code.
 */
const ROUTE_TITLES: ReadonlyArray<readonly [prefix: string, label: string]> = [
  ['/admin/products', 'Products'],
  ['/products', 'Products'],
  ['/categories', 'Categories'],
  ['/orders', 'Orders'],
  ['/users', 'Customers'],
  ['/admin-users', 'Admin Users'],
  ['/home', 'Home'],
  ['/settings', 'Settings'],
  ['/inventory', 'Inventory'],
  ['/payments', 'Payments'],
  ['/about', 'About'],
  ['/login', 'Login'],
]

export function titleForPath(pathname: string): string {
  if (pathname === '/') return 'Dashboard | UniqueKarts'
  const match = ROUTE_TITLES.find(
    ([prefix]) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  )
  return match ? `${match[1]} | UniqueKarts` : 'UniqueKarts'
}

export default function RouteTitleSync() {
  const { pathname } = useLocation()

  useEffect(() => {
    document.title = titleForPath(pathname)
  }, [pathname])

  return null
}
