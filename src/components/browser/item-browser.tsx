import {
  type ColumnDef,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  type SortingState,
  useReactTable,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronsUpDown, FileText, Folder, SearchX } from 'lucide-react'
import { useMemo, useState } from 'react'
import { formatFileSize, formatRelativeDate } from '../../lib/format'
import { cn } from '../../lib/utils'
import type { BrowserItem } from '../../types'
import { ItemMenu } from './item-menu'

function NameCell({ item }: { item: BrowserItem }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span
        className={cn(
          'flex size-9 shrink-0 items-center justify-center rounded-xl',
          item.kind === 'folder' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600',
        )}
      >
        {item.kind === 'folder' ? <Folder className="size-4.5 fill-current/15" /> : <FileText className="size-4.5" />}
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold text-slate-800">{item.name}</p>
        <p className="mt-0.5 text-xs text-slate-400 lg:hidden">
          {item.kind === 'folder' ? 'Folder' : formatFileSize(item.size)}
        </p>
      </div>
    </div>
  )
}

function SortIcon({ direction }: { direction: false | 'asc' | 'desc' }) {
  if (direction === 'asc') return <ArrowUp className="size-3.5" />
  if (direction === 'desc') return <ArrowDown className="size-3.5" />
  return <ChevronsUpDown className="size-3.5 opacity-40" />
}

type ItemBrowserProps = {
  items: BrowserItem[]
  view: 'list' | 'grid'
  isSearching: boolean
  onOpen: (item: BrowserItem) => void
  onRename: (item: BrowserItem) => void
  onDelete: (item: BrowserItem) => void
  onClearSearch: () => void
}

export function ItemBrowser({ items, view, isSearching, onOpen, onRename, onDelete, onClearSearch }: ItemBrowserProps) {
  const [sorting, setSorting] = useState<SortingState>([])

  const columns = useMemo<ColumnDef<BrowserItem>[]>(
    () => [
      {
        accessorKey: 'name',
        header: 'Name',
        cell: ({ row }) => <NameCell item={row.original} />,
      },
      {
        id: 'type',
        accessorFn: (item) => (item.kind === 'folder' ? 'Folder' : 'PDF document'),
        header: 'Type',
        cell: ({ row }) => (
          <span className="text-sm text-slate-500">{row.original.kind === 'folder' ? 'Folder' : 'PDF document'}</span>
        ),
      },
      {
        id: 'size',
        accessorFn: (item) => (item.kind === 'file' ? item.size : -1),
        header: 'Size',
        cell: ({ row }) => (
          <span className="text-sm text-slate-500">{row.original.kind === 'file' ? formatFileSize(row.original.size) : '—'}</span>
        ),
      },
      {
        accessorKey: 'updatedAt',
        header: 'Modified',
        cell: ({ row }) => <span className="text-sm text-slate-500">{formatRelativeDate(row.original.updatedAt)}</span>,
      },
      {
        id: 'actions',
        enableSorting: false,
        cell: ({ row }) => (
          <div onClick={(event) => event.stopPropagation()}>
            <ItemMenu
              item={row.original}
              onOpen={() => onOpen(row.original)}
              onRename={() => onRename(row.original)}
              onDelete={() => onDelete(row.original)}
            />
          </div>
        ),
      },
    ],
    [onDelete, onOpen, onRename],
  )

  const table = useReactTable({
    data: items,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  })

  if (items.length === 0 && isSearching) {
    return (
      <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
          <SearchX className="size-6" />
        </div>
        <h3 className="mt-4 text-base font-bold text-slate-900">No matching documents</h3>
        <p className="mt-1 max-w-sm text-sm leading-6 text-slate-500">Try another name or clear the search to see everything in this folder.</p>
        <button type="button" className="mt-4 text-sm font-semibold text-indigo-600 hover:text-indigo-500" onClick={onClearSearch}>
          Clear search
        </button>
      </div>
    )
  }

  if (view === 'grid') {
    return (
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
        {table.getRowModel().rows.map((row) => {
          const item = row.original
          return (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              className="group relative min-w-0 cursor-pointer rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              onClick={() => onOpen(item)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') onOpen(item)
              }}
            >
              <div className="flex items-start justify-between gap-3">
                <span
                  className={cn(
                    'flex size-11 items-center justify-center rounded-2xl',
                    item.kind === 'folder' ? 'bg-amber-50 text-amber-600' : 'bg-rose-50 text-rose-600',
                  )}
                >
                  {item.kind === 'folder' ? <Folder className="size-5 fill-current/15" /> : <FileText className="size-5" />}
                </span>
                <div onClick={(event) => event.stopPropagation()}>
                  <ItemMenu item={item} onOpen={() => onOpen(item)} onRename={() => onRename(item)} onDelete={() => onDelete(item)} />
                </div>
              </div>
              <p className="mt-5 truncate text-sm font-bold text-slate-900">{item.name}</p>
              <div className="mt-2 flex items-center justify-between gap-3 text-xs text-slate-400">
                <span>{item.kind === 'folder' ? 'Folder' : formatFileSize(item.size)}</span>
                <span>{formatRelativeDate(item.updatedAt)}</span>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[760px] border-collapse">
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="border-b border-slate-200 bg-slate-50/70">
              {headerGroup.headers.map((header) => (
                <th
                  key={header.id}
                  className={cn(
                    'h-11 px-5 text-left text-[11px] font-bold uppercase tracking-[0.12em] text-slate-400',
                    header.id === 'name' && 'w-[46%]',
                    header.id === 'actions' && 'w-14 px-2',
                  )}
                >
                  {header.isPlaceholder ? null : header.column.getCanSort() ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1.5 transition hover:text-slate-700"
                      onClick={header.column.getToggleSortingHandler()}
                    >
                      {flexRender(header.column.columnDef.header, header.getContext())}
                      <SortIcon direction={header.column.getIsSorted()} />
                    </button>
                  ) : (
                    flexRender(header.column.columnDef.header, header.getContext())
                  )}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr
              key={row.id}
              tabIndex={0}
              className="group cursor-pointer border-b border-slate-100 transition last:border-0 hover:bg-indigo-50/35 focus-visible:bg-indigo-50/35 focus-visible:outline-none"
              onClick={() => onOpen(row.original)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') onOpen(row.original)
              }}
            >
              {row.getVisibleCells().map((cell) => (
                <td
                  key={cell.id}
                  className={cn('h-[68px] px-5', cell.column.id === 'actions' && 'px-2')}
                >
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
