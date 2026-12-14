import { formatINR } from '@/features/orders/types/order.types'
import type { TopProductItem } from '@/features/dashboard/types/dashboard.types'

interface TopProductsProps {
  products: TopProductItem[]
  loading: boolean
}

export default function TopProducts({ products, loading }: TopProductsProps) {
  return (
    <div className="bg-surface-container-lowest rounded-lg shadow-sm p-4 flex flex-col gap-1.5">
      <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
        Top Selling Products
      </span>
      {loading ? (
        <div className="flex flex-col gap-2 pt-2" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-11 animate-pulse rounded bg-surface-container-low" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <p className="font-body-sm text-body-sm text-secondary py-3">
          No sales yet. Products will appear here once orders are placed.
        </p>
      ) : (
        <div className="flex flex-col divide-y divide-surface-container-low">
          {products.map((product) => (
            <div key={product.product_id} className="flex items-center gap-3 py-2.5">
              {product.image_url ? (
                <img
                  src={product.image_url}
                  alt=""
                  className="size-10 shrink-0 rounded object-cover bg-surface-container-low"
                />
              ) : (
                <span className="flex size-10 shrink-0 items-center justify-center rounded bg-surface-container-low text-secondary text-label-sm font-label-sm">
                  N/A
                </span>
              )}
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate font-body-sm text-body-sm font-medium text-on-surface">
                  {product.product_name}
                </span>
                <span className="font-code-sm text-code-sm text-secondary">
                  {product.quantity_sold} sold
                </span>
              </div>
              <span className="shrink-0 font-body-sm text-body-sm font-medium text-on-surface">
                {formatINR(product.sales_amount)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
