import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { FileUp, FolderPlus, Grid2X2, List, Search, ShieldCheck, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useDropzone, type FileRejection } from 'react-dropzone'
import { toast } from 'sonner'
import { MAX_PDF_SIZE } from '../lib/constants'
import { formatFileSize } from '../lib/format'
import { cn } from '../lib/utils'
import {
  useCreateFolder,
  useDataRoom,
  useDataRoomStats,
  useDeleteFile,
  useDeleteFolder,
  useFolderContents,
  useFolderDeleteSummary,
  useFolderPath,
  useRenameFile,
  useRenameFolder,
  useUploadFiles,
} from '../hooks/use-data-room'
import { ROOT_FOLDER_ID, type BrowserItem, type DataRoomFile } from '../types'
import type { RoomSearch } from '../app/router'
import { Breadcrumbs } from '../components/browser/breadcrumbs'
import { DeleteDialog } from '../components/browser/delete-dialog'
import { EmptyFolder } from '../components/browser/empty-folder'
import { ItemBrowser } from '../components/browser/item-browser'
import { NameDialog } from '../components/browser/name-dialog'
import { PdfPreview } from '../components/browser/pdf-preview'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'

function getUploadError(rejections: FileRejection[]): string {
  const firstError = rejections[0]?.errors[0]
  if (!firstError) return 'Some files could not be uploaded.'
  if (firstError.code === 'file-too-large') return `PDF files must be smaller than ${formatFileSize(MAX_PDF_SIZE)}.`
  if (firstError.code === 'file-invalid-type') return 'Only PDF files are supported.'
  return firstError.message
}

export function RoomPage() {
  const { roomId } = useParams({ strict: false }) as { roomId: string }
  const search = useSearch({ strict: false }) as RoomSearch
  const navigate = useNavigate()
  const currentFolderId = search.folder ?? ROOT_FOLDER_ID
  const view = search.view ?? 'list'
  const searchQuery = search.q ?? ''
  const searchInputRef = useRef<HTMLInputElement>(null)

  const { data: room, isLoading: roomLoading } = useDataRoom(roomId)
  const { data: contents, isLoading: contentsLoading } = useFolderContents(roomId, currentFolderId)
  const { data: path = [], isFetched: pathFetched } = useFolderPath(roomId, currentFolderId)
  const { data: stats } = useDataRoomStats(roomId)

  const createFolderMutation = useCreateFolder(roomId, currentFolderId)
  const uploadMutation = useUploadFiles(roomId, currentFolderId)

  const [createFolderOpen, setCreateFolderOpen] = useState(false)
  const [renameItem, setRenameItem] = useState<BrowserItem>()
  const [deleteItem, setDeleteItem] = useState<BrowserItem>()
  const [previewFile, setPreviewFile] = useState<DataRoomFile>()

  const renameFolderMutation = useRenameFolder(roomId, renameItem?.kind === 'folder' ? renameItem.id : '')
  const renameFileMutation = useRenameFile(roomId, renameItem?.kind === 'file' ? renameItem.id : '')
  const deleteFolderMutation = useDeleteFolder(roomId, deleteItem?.kind === 'folder' ? deleteItem.id : '')
  const deleteFileMutation = useDeleteFile(roomId, deleteItem?.kind === 'file' ? deleteItem.id : '')
  const { data: deleteSummary } = useFolderDeleteSummary(deleteItem?.kind === 'folder' ? deleteItem.id : undefined)

  const updateSearch = useCallback(
    (patch: Partial<RoomSearch>) => {
      void navigate({
        to: '/rooms/$roomId',
        params: { roomId },
        search: (previous: RoomSearch) => ({ ...previous, ...patch }),
        replace: true,
      })
    },
    [navigate, roomId],
  )

  const navigateToFolder = useCallback(
    (folderId?: string) => {
      void navigate({
        to: '/rooms/$roomId',
        params: { roomId },
        search: { folder: folderId, q: undefined, view },
      })
    },
    [navigate, roomId, view],
  )

  useEffect(() => {
    if (currentFolderId === ROOT_FOLDER_ID || !pathFetched) return
    if (path.at(-1)?.id !== currentFolderId) navigateToFolder(undefined)
  }, [currentFolderId, navigateToFolder, path, pathFetched])

  useEffect(() => {
    setPreviewFile(undefined)
  }, [currentFolderId])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        event.preventDefault()
        searchInputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const onUpload = useCallback(
    async (files: File[]) => {
      if (files.length === 0) return

      try {
        const uploaded = await uploadMutation.mutateAsync(files)
        const renamedCount = uploaded.filter((file) => file.name !== file.originalName).length
        toast.success(`${uploaded.length} PDF${uploaded.length === 1 ? '' : 's'} uploaded`, {
          description: renamedCount > 0 ? `${renamedCount} duplicate name${renamedCount === 1 ? ' was' : 's were'} adjusted automatically.` : undefined,
        })
      } catch (error) {
        toast.error('Upload failed', {
          description: error instanceof Error ? error.message : 'Please try again.',
        })
      }
    },
    [uploadMutation],
  )

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    accept: { 'application/pdf': ['.pdf'] },
    maxSize: MAX_PDF_SIZE,
    multiple: true,
    noClick: true,
    noKeyboard: true,
    onDropAccepted: (files) => void onUpload(files),
    onDropRejected: (rejections) => toast.error('Upload blocked', { description: getUploadError(rejections) }),
  })

  const filteredItems = useMemo(() => {
    const items = contents?.items ?? []
    const normalizedQuery = searchQuery.trim().toLocaleLowerCase()
    if (!normalizedQuery) return items
    return items.filter((item) => item.name.toLocaleLowerCase().includes(normalizedQuery))
  }, [contents?.items, searchQuery])

  const openItem = useCallback(
    (item: BrowserItem) => {
      if (item.kind === 'folder') navigateToFolder(item.id)
      else setPreviewFile(item)
    },
    [navigateToFolder],
  )

  if (roomLoading) {
    return (
      <div className="p-5 sm:p-8">
        <div className="h-7 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-7 h-[560px] animate-pulse rounded-3xl border border-slate-200 bg-white" />
      </div>
    )
  }

  if (!room) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-center">
        <div>
          <h1 className="text-xl font-extrabold text-slate-950">Data room not found</h1>
          <p className="mt-2 text-sm text-slate-500">It may have been deleted in another tab.</p>
          <Button className="mt-5" onClick={() => void navigate({ to: '/' })}>
            Return home
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div {...getRootProps()} className="relative min-h-screen p-4 sm:p-6 xl:p-8">
      <input {...getInputProps()} />

      {isDragActive && (
        <div className="pointer-events-none fixed inset-4 z-40 flex items-center justify-center rounded-3xl border-2 border-dashed border-indigo-400 bg-indigo-600/10 backdrop-blur-sm lg:left-[300px]">
          <div className="rounded-2xl bg-white px-8 py-6 text-center shadow-2xl">
            <FileUp className="mx-auto size-8 text-indigo-600" />
            <p className="mt-3 font-extrabold text-slate-950">Drop PDFs to upload</p>
            <p className="mt-1 text-sm text-slate-500">They will be added to this folder.</p>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-[1540px]">
        <div className="mb-5 flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="min-w-0">
            <Breadcrumbs room={room} path={path} onNavigate={navigateToFolder} />
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <h1 className="truncate text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">
                {path.at(-1)?.name ?? room.name}
              </h1>
              <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">
                <ShieldCheck className="mr-1 size-3" /> Local workspace
              </Badge>
            </div>
            <p className="mt-2 text-sm text-slate-500">
              {stats ? `${stats.folders} folders · ${stats.files} PDFs · ${formatFileSize(stats.bytes)}` : 'Loading workspace details…'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setCreateFolderOpen(true)}>
              <FolderPlus /> New folder
            </Button>
            <Button onClick={open}>
              <FileUp /> Upload PDFs
            </Button>
          </div>
        </div>

        <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_20px_50px_-35px_rgba(15,23,42,0.35)]">
          <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative w-full sm:max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <Input
                ref={searchInputRef}
                value={searchQuery}
                onChange={(event) => updateSearch({ q: event.target.value || undefined })}
                className="pl-9 pr-16"
                placeholder="Search this folder…"
                aria-label="Search this folder"
              />
              {searchQuery ? (
                <button
                  type="button"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                  onClick={() => updateSearch({ q: undefined })}
                  aria-label="Clear search"
                >
                  <X className="size-4" />
                </button>
              ) : (
                <kbd className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-bold text-slate-400">/</kbd>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <p className="text-xs font-semibold text-slate-400">
                {filteredItems.length} item{filteredItems.length === 1 ? '' : 's'}
              </p>
              <div className="flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                <Button
                  variant={view === 'list' ? 'secondary' : 'ghost'}
                  size="icon"
                  className={cn('size-8', view === 'list' && 'border-0 shadow-sm')}
                  onClick={() => updateSearch({ view: 'list' })}
                  aria-label="List view"
                >
                  <List />
                </Button>
                <Button
                  variant={view === 'grid' ? 'secondary' : 'ghost'}
                  size="icon"
                  className={cn('size-8', view === 'grid' && 'border-0 shadow-sm')}
                  onClick={() => updateSearch({ view: 'grid' })}
                  aria-label="Grid view"
                >
                  <Grid2X2 />
                </Button>
              </div>
            </div>
          </div>

          {contentsLoading ? (
            <div className="space-y-1 p-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="h-16 animate-pulse rounded-xl bg-slate-50" />
              ))}
            </div>
          ) : (contents?.items.length ?? 0) === 0 ? (
            <EmptyFolder onCreateFolder={() => setCreateFolderOpen(true)} onUpload={open} />
          ) : (
            <ItemBrowser
              items={filteredItems}
              view={view}
              isSearching={Boolean(searchQuery)}
              onOpen={openItem}
              onRename={setRenameItem}
              onDelete={setDeleteItem}
              onClearSearch={() => updateSearch({ q: undefined })}
            />
          )}
        </section>
      </div>

      <NameDialog
        open={createFolderOpen}
        onOpenChange={setCreateFolderOpen}
        title="Create a folder"
        description="Use concise, predictable names so reviewers can find documents quickly."
        label="Folder name"
        submitLabel="Create folder"
        onSubmit={async (name) => {
          await createFolderMutation.mutateAsync(name)
          toast.success('Folder created')
        }}
      />

      <NameDialog
        open={Boolean(renameItem)}
        onOpenChange={(openState) => !openState && setRenameItem(undefined)}
        title={`Rename ${renameItem?.kind ?? 'item'}`}
        description={renameItem?.kind === 'file' ? 'The .pdf extension will be preserved automatically.' : 'Use a unique name within this folder.'}
        label={renameItem?.kind === 'file' ? 'File name' : 'Folder name'}
        initialValue={renameItem?.name ?? ''}
        submitLabel="Save changes"
        onSubmit={async (name) => {
          if (!renameItem) return
          if (renameItem.kind === 'folder') await renameFolderMutation.mutateAsync(name)
          else await renameFileMutation.mutateAsync(name)
          toast.success(`${renameItem.kind === 'folder' ? 'Folder' : 'File'} renamed`)
        }}
      />

      <DeleteDialog
        open={Boolean(deleteItem)}
        onOpenChange={(openState) => !openState && setDeleteItem(undefined)}
        title={`Delete “${deleteItem?.name ?? ''}”?`}
        description={
          deleteItem?.kind === 'folder' ? (
            <div className="space-y-2">
              <p>This folder and all of its nested content will be permanently removed.</p>
              <p className="font-semibold text-slate-700">
                {deleteSummary ? `${deleteSummary.folders} folder${deleteSummary.folders === 1 ? '' : 's'} and ${deleteSummary.files} PDF${deleteSummary.files === 1 ? '' : 's'} will be deleted.` : 'Calculating nested content…'}
              </p>
            </div>
          ) : (
            <p>This PDF will be permanently removed from the data room. This action cannot be undone.</p>
          )
        }
        isDeleting={deleteFolderMutation.isPending || deleteFileMutation.isPending}
        onConfirm={async () => {
          if (!deleteItem) return
          if (deleteItem.kind === 'folder') await deleteFolderMutation.mutateAsync()
          else {
            await deleteFileMutation.mutateAsync()
            if (previewFile?.id === deleteItem.id) setPreviewFile(undefined)
          }
          toast.success(`${deleteItem.kind === 'folder' ? 'Folder' : 'File'} deleted`)
        }}
      />

      <PdfPreview file={previewFile} onClose={() => setPreviewFile(undefined)} />
    </div>
  )
}
