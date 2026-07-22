import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowRight, FileCheck2, FolderTree, Plus, ShieldCheck, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { formatFileSize, formatRelativeDate } from '../lib/format'
import { useCreateDataRoom, useDataRooms, useDataRoomStats } from '../hooks/use-data-room'
import type { DataRoom } from '../types'
import { NameDialog } from '../components/browser/name-dialog'
import { Button } from '../components/ui/button'

function RoomCard({ room }: { room: DataRoom }) {
  const { data: stats } = useDataRoomStats(room.id)

  return (
    <Link
      to="/rooms/$roomId"
      params={{ roomId: room.id }}
      search={{}}
      className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
    >
      <div className="flex items-start justify-between gap-4">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <FolderTree className="size-5" />
        </span>
        <ArrowRight className="size-4 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
      </div>
      <h2 className="mt-5 truncate text-base font-extrabold text-slate-950">{room.name}</h2>
      <p className="mt-1 text-xs text-slate-400">Updated {formatRelativeDate(room.updatedAt)}</p>
      <div className="mt-4 flex items-center gap-3 border-t border-slate-100 pt-4 text-xs font-semibold text-slate-500">
        <span>{stats?.folders ?? '—'} folders</span>
        <span className="size-1 rounded-full bg-slate-300" />
        <span>{stats?.files ?? '—'} PDFs</span>
        <span className="ml-auto text-slate-400">{stats ? formatFileSize(stats.bytes) : '—'}</span>
      </div>
    </Link>
  )
}

export function HomePage() {
  const navigate = useNavigate()
  const { data: rooms = [], isLoading } = useDataRooms()
  const createMutation = useCreateDataRoom()
  const [createOpen, setCreateOpen] = useState(false)

  return (
    <div className="min-h-screen p-4 sm:p-6 xl:p-8">
      <div className="mx-auto max-w-6xl">
        <section className="relative overflow-hidden rounded-3xl bg-[#111b31] px-6 py-10 text-white shadow-2xl shadow-slate-300/70 sm:px-10 sm:py-14">
          <div className="absolute -right-20 -top-24 size-72 rounded-full bg-indigo-500/20 blur-3xl" />
          <div className="absolute -bottom-28 left-1/3 size-64 rounded-full bg-violet-500/15 blur-3xl" />
          <div className="relative max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-bold text-indigo-200">
              <Sparkles className="size-3.5" /> Due diligence, without the clutter
            </div>
            <h1 className="mt-6 text-3xl font-black leading-tight tracking-tight sm:text-5xl">
              One calm, organized place for every deal document.
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300 sm:text-base">
              Create data rooms, structure nested folders, upload PDFs, and review documents in a focused workspace built for transaction teams.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button className="bg-white text-slate-950 hover:bg-slate-100" onClick={() => setCreateOpen(true)}>
                <Plus /> Create data room
              </Button>
              {rooms[0] && (
                <Button variant="ghost" className="text-white hover:bg-white/10 hover:text-white" asChild>
                  <Link to="/rooms/$roomId" params={{ roomId: rooms[0].id }} search={{}}>
                    Open recent room <ArrowRight />
                  </Link>
                </Button>
              )}
            </div>
          </div>
        </section>

        <section className="mt-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-indigo-600">Workspaces</p>
              <h2 className="mt-1 text-xl font-black tracking-tight text-slate-950">Your data rooms</h2>
            </div>
            <p className="text-sm text-slate-400">{rooms.length} total</p>
          </div>

          {isLoading ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="h-48 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
          ) : rooms.length > 0 ? (
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <RoomCard key={room.id} room={room} />
              ))}
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="flex min-h-48 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/50 p-6 text-center transition hover:border-indigo-300 hover:bg-indigo-50/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <span className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
                  <Plus className="size-5" />
                </span>
                <span className="mt-3 text-sm font-bold text-slate-800">New data room</span>
                <span className="mt-1 text-xs text-slate-400">Start a separate document workspace</span>
              </button>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
              <FolderTree className="mx-auto size-8 text-slate-300" />
              <h3 className="mt-4 font-extrabold text-slate-900">No data rooms yet</h3>
              <p className="mt-1 text-sm text-slate-500">Create a workspace to begin organizing due-diligence documents.</p>
              <Button className="mt-5" onClick={() => setCreateOpen(true)}>
                <Plus /> Create data room
              </Button>
            </div>
          )}
        </section>

        <section className="mt-10 grid gap-4 md:grid-cols-3">
          {[
            {
              icon: FolderTree,
              title: 'Structured by default',
              copy: 'Nested folders and breadcrumbs keep complex diligence indexes easy to scan.',
            },
            {
              icon: FileCheck2,
              title: 'PDF-focused workflow',
              copy: 'Upload, rename, preview, and remove documents without leaving the workspace.',
            },
            {
              icon: ShieldCheck,
              title: 'Private local storage',
              copy: 'This MVP keeps document blobs in IndexedDB on the current device.',
            },
          ].map(({ icon: Icon, title, copy }) => (
            <div key={title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <Icon className="size-5 text-indigo-600" />
              <h3 className="mt-4 text-sm font-extrabold text-slate-900">{title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">{copy}</p>
            </div>
          ))}
        </section>
      </div>

      <NameDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        title="Create a data room"
        description="Set up a dedicated workspace for a transaction, audit, or diligence process."
        label="Data room name"
        submitLabel="Create data room"
        onSubmit={async (name) => {
          const room = await createMutation.mutateAsync(name)
          toast.success('Data room created')
          await navigate({ to: '/rooms/$roomId', params: { roomId: room.id }, search: {} })
        }}
      />
    </div>
  )
}
