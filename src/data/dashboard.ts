import type { ComponentType } from 'react'
import {
  Package,
  Layers,
  Users,
  ShoppingBag,
  Upload,
  Tag,
  ShieldCheck,
} from 'lucide-react'

export type OrderStatus =
  | 'paid-processing'
  | 'shipped'
  | 'delivered'
  | 'payment-pending'

export interface DashboardOrder {
  id: string
  customerName: string
  customerLocation: string
  customerInitials: string
  timeAgo: string
  items: string
  status: OrderStatus
  statusLabel: string
  total: string
}

export interface DashboardMetric {
  label: string
  value: string
  icon: ComponentType<{ className?: string }>
  supportingText: string
  secondaryText: string
}

export interface DashboardQuickOperation {
  label: string
  description?: string
  icon: ComponentType<{ className?: string }>
  badge?: string | number
  href?: string
}

export interface CatalogHealthItem {
  label: string
  status: string
  detail?: string
}

export const DASHBOARD_ORDERS: DashboardOrder[] = [
  {
    id: '#ORD-8921',
    customerName: 'Elena Rostova',
    customerLocation: 'Milan, IT',
    customerInitials: 'ER',
    timeAgo: '14 mins ago',
    items: '3 items',
    status: 'paid-processing',
    statusLabel: 'Paid & Processing',
    total: '€1,450.00',
  },
  {
    id: '#ORD-8920',
    customerName: 'Julian Thorne',
    customerLocation: 'London, UK',
    customerInitials: 'JT',
    timeAgo: '42 mins ago',
    items: '1 item',
    status: 'shipped',
    statusLabel: 'Shipped',
    total: '€620.00',
  },
  {
    id: '#ORD-8919',
    customerName: 'Claire Delacroix',
    customerLocation: 'Paris, FR',
    customerInitials: 'CD',
    timeAgo: '1 hour ago',
    items: '4 items',
    status: 'delivered',
    statusLabel: 'Delivered',
    total: '€2,890.00',
  },
  {
    id: '#ORD-8918',
    customerName: 'Marcus Vance',
    customerLocation: 'Geneva, CH',
    customerInitials: 'MV',
    timeAgo: '3 hours ago',
    items: '2 items',
    status: 'payment-pending',
    statusLabel: 'Payment Pending',
    total: '€410.00',
  },
  {
    id: '#ORD-8917',
    customerName: 'Sofia Lindqvist',
    customerLocation: 'Stockholm, SE',
    customerInitials: 'SL',
    timeAgo: '5 hours ago',
    items: '1 item',
    status: 'delivered',
    statusLabel: 'Delivered',
    total: '€980.00',
  },
]

export const DASHBOARD_METRICS: DashboardMetric[] = [
  {
    label: 'Total Products',
    value: '1,428',
    supportingText: 'Across 24 curated categories',
    secondaryText: '+12 mo',
    icon: Package,
  },
  {
    label: 'Total Categories',
    value: '24',
    supportingText: 'Active collections & archives',
    secondaryText: '100% indexed',
    icon: Layers,
  },
  {
    label: 'Total Customers',
    value: '8,920',
    supportingText: 'Verified buyer accounts',
    secondaryText: '+8.4%',
    icon: Users,
  },
  {
    label: 'Total Orders',
    value: '3,842',
    supportingText: '34 pending fulfillment',
    secondaryText: '99.2% rate',
    icon: ShoppingBag,
  },
]

export const DASHBOARD_QUICK_OPERATIONS: DashboardQuickOperation[] = [
  {
    label: 'Import Inventory Catalog',
    description: 'CSV',
    icon: Upload,
    badge: 'CSV',
  },
  {
    label: 'Manage Price Tiers',
    icon: Tag,
  },
  {
    label: 'Review Pending Approvals',
    badge: 3,
    icon: ShieldCheck,
  },
]

export const CATALOG_HEALTH_ITEMS: CatalogHealthItem[] = [
  {
    label: 'Inventory Sync',
    status: 'Operational',
    detail: '2m ago',
  },
  {
    label: 'Payment Gateway',
    status: 'Stripe mTLS',
  },
  {
    label: 'CDN Cache',
    status: '100% Synced',
  },
]
