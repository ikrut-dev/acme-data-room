export const ROOT_FOLDER_ID = '__root__'

export type DataRoom = {
  id: string
  name: string
  createdAt: number
  updatedAt: number
}

export type Folder = {
  id: string
  dataRoomId: string
  parentId: string
  name: string
  createdAt: number
  updatedAt: number
}

export type DataRoomFile = {
  id: string
  dataRoomId: string
  parentId: string
  name: string
  originalName: string
  mimeType: 'application/pdf'
  size: number
  blob: Blob
  createdAt: number
  updatedAt: number
}

export type BrowserItem =
  | ({ kind: 'folder' } & Folder)
  | ({ kind: 'file' } & DataRoomFile)

export type FolderContents = {
  folders: Folder[]
  files: DataRoomFile[]
  items: BrowserItem[]
}
