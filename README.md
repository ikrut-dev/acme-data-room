# Acme Vault

A local-first data room for organizing due-diligence documents. You can create separate workspaces, build nested folder structures, upload PDFs, preview them, rename and delete everything, and search within any folder. All data — including file blobs — is stored in IndexedDB in the current browser.

## Run locally

Requires Node.js 20.19+ (Node 22 also works) and npm 10+.

```bash
npm install
npm run dev
```

Open the URL shown in the terminal, usually `http://localhost:5173`.

## Main features

- Create, rename, and delete data rooms
- Create folders at any nesting depth
- Breadcrumb navigation
- Upload one or multiple PDFs (drag-and-drop or file picker)
- Duplicate file names get a numbered suffix automatically (`report (1).pdf`)
- Inline validation prevents duplicate folder or room names
- Preview any PDF without leaving the app
- Rename and delete files and folders
- Recursive folder deletion with a pre-confirmation count of what will be removed
- Search within the current folder
- List and grid view
- Data survives page refresh

## Technical decisions

**Why IndexedDB instead of localStorage**

PDF blobs can be several megabytes. `localStorage` is string-only and has a tight quota, so it was never a real option. IndexedDB handles binary data natively and behaves closer to an async database, which made it easier to layer TanStack Query on top.

**Flat structure with parentId**

Folders and files each store a `parentId` instead of the whole tree being one nested object. This keeps individual reads and writes simple, lets the breadcrumb query traverse upward one step at a time, and maps to a future PostgreSQL schema without restructuring.

Top-level items use the sentinel value `__root__` as their `parentId`. That lets root and nested folder queries share the same code path through a Dexie compound index.

**Duplicate name handling**

When uploading multiple files at once, duplicates are auto-renamed with a counter suffix (`report.pdf` → `report (1).pdf`). For folder and room creation or rename, it's better to tell the user immediately rather than silently change what they typed.

**Recursive deletion**

`collectDescendantFolderIds` builds a flat list of all descendant folder IDs using BFS. The repository then bulk-deletes all matching files and folders in a single Dexie transaction.

**Repository layer**

UI components and hooks don't touch Dexie directly. All IndexedDB work lives in `src/db/repository.ts`. TanStack Query wraps those functions and handles caching and invalidation. If you wanted to swap IndexedDB for a real API later, the hooks and components would need minimal changes.

## Trade-offs

- Files exist only in this browser — no sync, no backup, no sharing
- No authentication or server
- Search is name-only; there's no full-text search inside PDFs
- This was a time-boxed MVP, so some things that would matter in production (pagination, versioning, audit logs) are not here

## Available scripts

```bash
npm run dev        # start dev server
npm run build      # production build
npm run check      # tests + typecheck + lint + build
npm test           # unit tests only
npm run typecheck  # TypeScript only
npm run lint       # oxlint only
npm run preview    # preview the production build locally
```

## Deployment

`vercel.json` includes an SPA rewrite. Build command: `npm run build`, output directory: `dist`. No other configuration needed.
