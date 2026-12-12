import { Wifi } from 'lucide-react'

interface CatalogHealthItem {
  label: string
  status: string
  detail?: string
  chip?: string
}

export interface CatalogHealthProps {
  items: CatalogHealthItem[]
}

export default function CatalogHealth({ items }: CatalogHealthProps) {
  return (
    <div className="bg-surface-container-lowest rounded-lg shadow-sm p-4 flex flex-col gap-1.5">
      <div className="flex items-center justify-between pb-1">
        <span className="font-label-sm text-label-sm uppercase tracking-wider text-secondary">
          Catalog Health & Sync
        </span>
        <Wifi className="text-secondary text-[18px]" />
      </div>
      <div className="flex flex-col gap-2.5 pt-1">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-primary"></span>
              <span className="font-body-sm text-body-sm text-on-surface">
                {item.label}
              </span>
            </div>
            {item.chip ? (
              <span className="font-code-sm text-code-sm text-on-surface font-medium bg-surface-container-low px-1.5 py-0.5 rounded">
                {item.chip}
              </span>
            ) : item.detail ? (
              <div className="flex items-center gap-1.5 text-secondary font-code-sm text-code-sm">
                <span className="text-on-surface font-medium">{item.status}</span>
                <span className="text-secondary/40">•</span>
                <span>{item.detail}</span>
              </div>
            ) : (
              <span className="font-code-sm text-code-sm text-secondary">
                {item.status}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
