import { FileUp, FolderPlus, Inbox } from 'lucide-react'
import { Button } from '../ui/button'

export function EmptyFolder({ onCreateFolder, onUpload }: { onCreateFolder: () => void; onUpload: () => void }) {
  return (
    <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">
      <div className="relative">
        <div className="absolute inset-0 scale-150 rounded-full bg-indigo-100/60 blur-2xl" />
        <div className="relative flex size-16 items-center justify-center rounded-2xl border border-indigo-100 bg-white text-indigo-600 shadow-lg shadow-indigo-100/70">
          <Inbox className="size-7" />
        </div>
      </div>
      <h3 className="mt-6 text-lg font-extrabold tracking-tight text-slate-950">This folder is ready for documents</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        Upload due-diligence PDFs or create a clear folder structure before inviting stakeholders.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button onClick={onUpload}>
          <FileUp /> Upload PDFs
        </Button>
        <Button variant="secondary" onClick={onCreateFolder}>
          <FolderPlus /> New folder
        </Button>
      </div>
      <p className="mt-5 text-xs text-slate-400">Tip: you can also drag PDF files anywhere into this panel.</p>
    </div>
  )
}
