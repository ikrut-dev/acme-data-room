import { ExternalLink, FileText } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { DataRoomFile } from '../../types'
import { Button } from '../ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'

export function PdfPreview({ file, onClose }: { file?: DataRoomFile; onClose: () => void }) {
  const [url, setUrl] = useState<string>()

  useEffect(() => {
    if (!file) {
      setUrl(undefined)
      return
    }

    const objectUrl = URL.createObjectURL(file.blob)
    setUrl(objectUrl)
    return () => URL.revokeObjectURL(objectUrl)
  }, [file])

  return (
    <Dialog open={Boolean(file)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent data-dialog-size="large" className="flex h-[min(90dvh,920px)] max-w-6xl flex-col overflow-hidden p-0">
        <DialogHeader className="mb-0 flex-row items-center justify-between border-b border-slate-200 px-6 py-4 pr-14">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <FileText className="size-5" />
            </span>
            <div className="min-w-0">
              <DialogTitle className="truncate text-base">{file?.name}</DialogTitle>
              <DialogDescription>PDF preview · stored locally in this browser</DialogDescription>
            </div>
          </div>
          {url && (
            <Button variant="secondary" size="sm" asChild className="hidden sm:inline-flex">
              <a href={url} target="_blank" rel="noreferrer">
                <ExternalLink /> Open in new tab
              </a>
            </Button>
          )}
        </DialogHeader>

        <div className="min-h-0 flex-1 bg-slate-100 p-3 sm:p-5">
          {url ? (
            <iframe title={file?.name ?? 'PDF preview'} src={url} className="h-full w-full rounded-xl border border-slate-200 bg-white shadow-sm" />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-slate-500">Preparing preview…</div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
