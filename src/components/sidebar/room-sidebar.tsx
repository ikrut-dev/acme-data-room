import { Link, useNavigate, useRouterState } from '@tanstack/react-router'
import { Database, Ellipsis, FolderLock, Pencil, Plus, ShieldCheck, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import {
  useCreateDataRoom,
  useDataRooms,
  useDeleteDataRoom,
  useRenameDataRoom,
} from '../../hooks/use-data-room'
import type { DataRoom } from '../../types'
import { NameDialog } from '../browser/name-dialog'
import { DeleteDialog } from '../browser/delete-dialog'
import { Button } from '../ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu'
import { cn } from '../../lib/utils'

function RoomActions({ room, active }: { room: DataRoom; active: boolean }) {
  const navigate = useNavigate()
  const renameMutation = useRenameDataRoom(room.id)
  const deleteMutation = useDeleteDataRoom(room.id)
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className={cn(
              'size-7 opacity-0 group-hover:opacity-100 focus:opacity-100',
              active ? 'text-white hover:bg-white/10 hover:text-white' : 'text-slate-400 hover:bg-white/10 hover:text-white',
            )}
            aria-label={`Actions for ${room.name}`}
            onClick={(event) => event.preventDefault()}
          >
            <Ellipsis className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => setRenameOpen(true)}>
            <Pencil /> Rename
          </DropdownMenuItem>
          <DropdownMenuItem className="text-rose-600 focus:bg-rose-50 focus:text-rose-700" onSelect={() => setDeleteOpen(true)}>
            <Trash2 /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <NameDialog
        open={renameOpen}
        onOpenChange={setRenameOpen}
        title="Rename data room"
        description="Choose a clear name that deal participants will recognize."
        label="Data room name"
        initialValue={room.name}
        submitLabel="Save changes"
        onSubmit={async (name) => {
          await renameMutation.mutateAsync(name)
          toast.success('Data room renamed')
        }}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete “${room.name}”?`}
        description={
          <p>
            This permanently removes the data room and every folder and PDF stored inside it. This action cannot be undone.
          </p>
        }
        confirmLabel="Delete data room"
        isDeleting={deleteMutation.isPending}
        onConfirm={async () => {
          await deleteMutation.mutateAsync()
          toast.success('Data room deleted')
          if (active) await navigate({ to: '/' })
        }}
      />
    </>
  )
}

type RoomSidebarProps = {
  mobileOpen?: boolean
  onMobileOpenChange?: (open: boolean) => void
}

export function RoomSidebar({ mobileOpen = false, onMobileOpenChange }: RoomSidebarProps) {
  const { data: rooms = [], isLoading } = useDataRooms()
  const createMutation = useCreateDataRoom()
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const [createOpen, setCreateOpen] = useState(false)

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-slate-950/35 backdrop-blur-sm lg:hidden"
          onClick={() => onMobileOpenChange?.(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[284px] flex-col border-r border-white/5 bg-[#0c1424] text-white transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/8 px-5">
          <Link to="/" className="flex items-center gap-3" onClick={() => onMobileOpenChange?.(false)}>
            <div className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-950/40">
              <FolderLock className="size-5" />
            </div>
            <div>
              <p className="text-sm font-extrabold tracking-tight">Acme Vault</p>
              <p className="text-[11px] font-medium text-slate-400">Secure data rooms</p>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="text-slate-400 hover:bg-white/10 hover:text-white lg:hidden"
            onClick={() => onMobileOpenChange?.(false)}
          >
            <X />
          </Button>
        </div>

        <div className="flex items-center justify-between px-5 pb-3 pt-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-500">Data rooms</p>
          <span className="rounded-full bg-white/8 px-2 py-0.5 text-[10px] font-bold text-slate-400">{rooms.length}</span>
        </div>

        <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 pb-5">
          {isLoading &&
            Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="h-11 animate-pulse rounded-xl bg-white/5" />
            ))}

          {!isLoading && rooms.length === 0 && (
            <div className="mx-2 rounded-xl border border-dashed border-white/10 p-4 text-center">
              <Database className="mx-auto size-5 text-slate-500" />
              <p className="mt-2 text-xs leading-5 text-slate-400">Create your first workspace to start organizing documents.</p>
            </div>
          )}

          {rooms.map((room) => {
            const active = pathname.startsWith(`/rooms/${room.id}`)

            return (
              <div key={room.id} className="group relative">
                <Link
                  to="/rooms/$roomId"
                  params={{ roomId: room.id }}
                  search={{ folder: undefined, q: undefined, view: undefined }}
                  onClick={() => onMobileOpenChange?.(false)}
                  className={cn(
                    'flex h-11 items-center gap-3 rounded-xl px-3 pr-10 text-sm font-semibold transition',
                    active ? 'bg-indigo-500/18 text-white ring-1 ring-inset ring-indigo-400/20' : 'text-slate-400 hover:bg-white/6 hover:text-white',
                  )}
                >
                  <span className={cn('flex size-7 items-center justify-center rounded-lg', active ? 'bg-indigo-500/25 text-indigo-300' : 'bg-white/5 text-slate-500')}>
                    <FolderLock className="size-3.5" />
                  </span>
                  <span className="min-w-0 flex-1 truncate">{room.name}</span>
                </Link>
                <div className="absolute right-2 top-2">
                  <RoomActions room={room} active={active} />
                </div>
              </div>
            )
          })}
        </nav>

        <div className="border-t border-white/8 p-4">
          <Button
            className="w-full bg-white text-slate-950 hover:bg-slate-100"
            onClick={() => setCreateOpen(true)}
          >
            <Plus /> New data room
          </Button>
          <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-white/[0.04] p-3">
            <ShieldCheck className="mt-0.5 size-4 text-emerald-400" />
            <div>
              <p className="text-[11px] font-bold text-slate-300">test task</p>
              <p className="mt-0.5 text-[10px] leading-4 text-slate-500">Files stay in this browser via IndexedDB.</p>
            </div>
          </div>
        </div>
      </aside>

      <NameDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create a data room"
        description="Set up a secure workspace for a transaction, audit, or diligence process."
        label="Data room name"
        submitLabel="Create data room"
        onSubmit={async (name) => {
          const room = await createMutation.mutateAsync(name)
          toast.success('Data room created')
          await navigate({ to: '/rooms/$roomId', params: { roomId: room.id }, search: {} })
          onMobileOpenChange?.(false)
        }}
      />
    </>
  )
}
