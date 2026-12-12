import { Plus } from 'lucide-react'

interface CategoriesPageHeaderProps {
  onAddCategory: () => void
}

export default function CategoriesPageHeader({
  onAddCategory,
}: CategoriesPageHeaderProps) {
  return (
    <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 items-center pt-0.5">
      <div className="flex flex-col gap-1">
        <div className="flex flex-col gap-1">

<h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight font-normal mt-0 mb-0">
            Categories
</h1>

        </div>
      </div>
      <div className="flex items-center gap-2 self-start md:self-end">
        <button
          className="flex items-center gap-1 px-4 py-2.5 rounded-lg bg-primary text-on-primary font-body-sm text-body-sm shadow-sm hover:bg-surface-tint transition-colors"
          type="button"
          onClick={onAddCategory}
        >
          <Plus className="text-[18px]" />
          <span className="font-medium">Add Category</span>
        </button>
      </div>
    </section>
  )
}