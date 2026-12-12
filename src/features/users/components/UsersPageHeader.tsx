import { cn } from '@/lib/utils'
import { ChevronDown, Download, Share2, Upload } from 'lucide-react'

interface UsersPageHeaderProps {
  onExportCsv: () => void
  onImportCsv: (file: File) => void
  onDownloadTemplate: () => void
  onAddUser: () => void
  isImportExportOpen: boolean
  onToggleImportExport: () => void
}

export default function UsersPageHeader({
  onExportCsv,
  onImportCsv,
  onDownloadTemplate,
  onAddUser,
  isImportExportOpen,
  onToggleImportExport,
}: UsersPageHeaderProps) {
  return (
    <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 pt-0.5">
      <div className="flex flex-col gap-1">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-1">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">
              Customer Directory
            </span>
            <span className="w-1 h-1 rounded-full bg-outline-variant"></span>
            <span className="font-code-sm text-code-sm text-secondary">
              Global Storefronts
            </span>
          </div>
          <h1 className="font-headline-lg text-headline-lg text-primary tracking-tight font-normal">
            Users
          </h1>
          <p className="font-body-md text-body-md text-secondary max-w-xl">
            Manage and view registered customer accounts, order histories, and
            lifetime value across global storefronts.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 self-start md:self-end">
        <div
          className="relative"
          onClick={onToggleImportExport}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              onToggleImportExport()
            }
          }}
        >
          <button
            className="flex items-center gap-1 px-3 h-10 rounded-lg bg-surface-container-lowest text-on-surface font-body-sm text-body-sm font-medium shadow-sm hover:bg-surface-container-low transition-colors"
            type="button"
          >
            <Share2 className="text-[18px] text-secondary" />
            <span>Import / Export</span>
            <ChevronDown className="text-[16px] text-secondary" />
          </button>
          <div
            className={cn(
              'absolute right-0 mt-1 w-52 bg-surface-container-lowest rounded-xl shadow-xl z-30 py-1.5 flex flex-col',
              isImportExportOpen ? '' : 'hidden',
            )}
          >
            <button
              onClick={(e) => {
                e.stopPropagation()
                onExportCsv()
              }}
              className="flex items-center gap-2 px-3 py-2 text-left text-body-sm font-body-sm text-on-surface hover:bg-surface-container-low transition-colors"
              type="button"
            >
              <Download className="text-[18px] text-secondary" />
              <span>Export Directory (CSV)</span>
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation()
                const input = document.getElementById(
                  'bulk-import-input',
                ) as HTMLInputElement | null
                input?.click()
              }}
              className="flex items-center gap-2 px-3 py-2 text-left text-body-sm font-body-sm text-on-surface hover:bg-surface-container-low transition-colors"
              type="button"
            >
              <Upload className="text-[18px] text-secondary" />
              <span>Bulk Import (CSV)</span>
            </button>
            <div className="h-[1px] bg-surface-container-high my-1 mx-2"></div>
            <button
              onClick={(e) => {
                e.stopPropagation()
                onDownloadTemplate()
              }}
              className="flex items-center gap-2 px-3 py-2 text-left text-body-sm font-body-sm text-on-surface hover:bg-surface-container-low transition-colors"
              type="button"
            >
              <Download className="text-[18px] text-secondary" />
              <span>Download Template</span>
            </button>
            <input
              id="bulk-import-input"
              type="file"
              accept=".csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) {
                  onImportCsv(file)
                }
                e.target.value = ''
              }}
            />
          </div>
        </div>
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-on-primary shadow-sm hover:bg-primary-container transition-colors"
          type="button"
          onClick={onAddUser}
        >
          <span className="material-symbols-outlined text-[18px]">person_add</span>
          <span className="font-body-sm text-body-sm font-medium">
            New User
          </span>
        </button>
      </div>
    </section>
  )
}
