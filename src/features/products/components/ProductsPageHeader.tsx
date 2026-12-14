import { Plus } from 'lucide-react'

interface ProductsPageHeaderProps {
  onAddProduct: () => void
}

export default function ProductsPageHeader({
  onAddProduct,
}: ProductsPageHeaderProps) {
  return (
    <section className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-0.5">
      <div className="flex flex-col gap-1">
        <p className="font-headline-lg text-headline-lg tracking-tight font-normal text-dark">
          Products
        </p>
      </div>
      <div className="flex items-center gap-2">
        <button
          className="flex items-center gap-1 px-4 py-2 rounded-lg bg-primary-container text-on-primary font-body-sm text-body-sm font-medium shadow-sm hover:bg-primary transition-all duration-150 cursor-pointer"
          type="button"
          onClick={onAddProduct}
        >
          <Plus className="text-[16px]" />
          <span>Add Product</span>
        </button>
      </div>
    </section>
  )
}
