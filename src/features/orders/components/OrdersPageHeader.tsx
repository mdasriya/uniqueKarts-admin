interface OrdersPageHeaderProps {
  onExportCsv: () => void
  onFilterPresets: () => void
}

export default function OrdersPageHeader({
  onExportCsv,
  onFilterPresets,
}: OrdersPageHeaderProps) {
  return (
    <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 pt-0.5">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-1">
          <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">
            Operational Ledger
          </span>
          <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
          <span className="font-code-sm text-code-sm text-secondary">
            Global Storefronts
          </span>
        </div>
        <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight">
          Orders
        </h1>
        <p className="font-body-md text-body-md text-on-surface-variant max-w-2xl">
          Manage customer purchases, fulfillment workflows, and payment statuses
          across global storefronts.
        </p>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onFilterPresets}
          className="group inline-flex items-center gap-1 px-3.5 py-2 rounded bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-high transition-colors font-body-sm text-body-sm"
          type="button"
        >
          <span className="material-symbols-outlined text-[17px] text-secondary group-hover:text-primary transition-colors">
            tune
          </span>
          <span>Filter Presets</span>
        </button>
        <button
          onClick={onExportCsv}
          className="group inline-flex items-center gap-1 px-3.5 py-2 rounded bg-surface-container-lowest text-on-surface shadow-sm hover:bg-surface-container-high transition-colors font-body-sm text-body-sm"
          type="button"
        >
          <span className="material-symbols-outlined text-[17px] text-secondary group-hover:text-primary transition-colors">
            download
          </span>
          <span>Export CSV</span>
        </button>
      </div>
    </section>
  )
}
