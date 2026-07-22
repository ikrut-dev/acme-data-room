import { ChevronRight, Home } from 'lucide-react'
import type { DataRoom, Folder } from '../../types'
import { Button } from '../ui/button'

export function Breadcrumbs({
  room,
  path,
  onNavigate,
}: {
  room: DataRoom
  path: Folder[]
  onNavigate: (folderId?: string) => void
}) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1 text-sm">
      <Button
        variant="ghost"
        size="sm"
        className="min-w-0 px-2 text-slate-500"
        onClick={() => onNavigate(undefined)}
      >
        <Home className="size-3.5" />
        <span className="max-w-40 truncate">{room.name}</span>
      </Button>

      {path.map((folder, index) => (
        <div key={folder.id} className="flex min-w-0 items-center gap-1">
          <ChevronRight className="size-3.5 shrink-0 text-slate-300" />
          <Button
            variant="ghost"
            size="sm"
            className="min-w-0 px-2 text-slate-500 last:text-slate-900"
            onClick={() => onNavigate(folder.id)}
            aria-current={index === path.length - 1 ? 'page' : undefined}
          >
            <span className="max-w-44 truncate">{folder.name}</span>
          </Button>
        </div>
      ))}
    </nav>
  )
}
