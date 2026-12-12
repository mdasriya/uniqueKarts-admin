export type OrderStatus = 'paid' | 'shipped' | 'delivered' | 'pending' | 'refunded' | 'cancelled'

export type PaymentStatus = 'paid' | 'pending' | 'refunded' | 'failed'

export type FulfillmentStatus = 'processing' | 'shipped' | 'delivered' | 'pending' | 'cancelled'

export type LifecycleStage = 'processing' | 'shipped' | 'delivered' | 'hold'

export interface OrderLineItem {
  id: string
  name: string
  sku: string
  variant?: string
  quantity: number
  unitPrice: number
  imageUrl: string
}

export interface OrderAddress {
  name: string
  street: string
  postalCode: string
  city: string
  country: string
}

export interface Order {
  id: string
  date: string
  customerName: string
  customerEmail: string
  customerPhone: string
  customerInitials: string
  customerAddress: OrderAddress
  items: number
  itemImages: string[]
  lineItems: OrderLineItem[]
  total: number
  subtotal: number
  shippingCost: number
  vat: number
  paymentStatus: PaymentStatus
  paymentMethod: string
  paymentProvider: string
  paymentAuthStatus: string
  fulfillmentStatus: FulfillmentStatus
  carrier: string
  deliveryInstructions: string
  trackingNumber: string | null
  trackingStatus: string
  lifecycleStage: LifecycleStage
  internalNotes: string
}

export type SortOption =
  | 'newest'
  | 'oldest'
  | 'total_asc'
  | 'total_desc'

export interface FilterState {
  search: string
  status: string
  payment: string
  dateRange: string
  sort: SortOption
}

export interface PaginationState {
  page: number
  pageSize: number
}
