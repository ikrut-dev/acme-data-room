import { db } from './database'
import { collectDescendantFolderIds } from '../lib/tree'
import { hasDuplicateName, makeUniqueFileName, normalizeName } from '../lib/naming'
import { ROOT_FOLDER_ID, type DataRoom, type DataRoomFile, type Folder, type FolderContents } from '../types'

function now() {
  return Date.now()
}

function createId() {
  return crypto.randomUUID()
}

export async function listDataRooms(): Promise<DataRoom[]> {
  return db.dataRooms.orderBy('updatedAt').reverse().toArray()
}

export async function getDataRoom(id: string): Promise<DataRoom | undefined> {
  return db.dataRooms.get(id)
}

export async function createDataRoom(name: string): Promise<DataRoom> {
  const normalizedName = normalizeName(name)
  if (!normalizedName) throw new Error('A data room name is required.')

  const existingRooms = await db.dataRooms.toArray()
  if (hasDuplicateName(normalizedName, existingRooms.map((room) => room.name))) {
    throw new Error('A data room with this name already exists.')
  }

  const timestamp = now()
  const room: DataRoom = {
    id: createId(),
    name: normalizedName,
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  await db.dataRooms.add(room)
  return room
}

export async function renameDataRoom(id: string, name: string): Promise<void> {
  const normalizedName = normalizeName(name)
  if (!normalizedName) throw new Error('A data room name is required.')

  const rooms = await db.dataRooms.toArray()
  const otherNames = rooms.filter((room) => room.id !== id).map((room) => room.name)
  if (hasDuplicateName(normalizedName, otherNames)) {
    throw new Error('A data room with this name already exists.')
  }

  await db.dataRooms.update(id, { name: normalizedName, updatedAt: now() })
}

export async function deleteDataRoom(id: string): Promise<void> {
  await db.transaction('rw', db.dataRooms, db.folders, db.files, async () => {
    await Promise.all([
      db.files.where('dataRoomId').equals(id).delete(),
      db.folders.where('dataRoomId').equals(id).delete(),
      db.dataRooms.delete(id),
    ])
  })
}

export async function getFolderContents(dataRoomId: string, parentId = ROOT_FOLDER_ID): Promise<FolderContents> {
  const [folders, files] = await Promise.all([
    db.folders.where('[dataRoomId+parentId]').equals([dataRoomId, parentId]).toArray(),
    db.files.where('[dataRoomId+parentId]').equals([dataRoomId, parentId]).toArray(),
  ])

  folders.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))
  files.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }))

  return {
    folders,
    files,
    items: [
      ...folders.map((folder) => ({ ...folder, kind: 'folder' as const })),
      ...files.map((file) => ({ ...file, kind: 'file' as const })),
    ],
  }
}

export async function getFolder(id: string): Promise<Folder | undefined> {
  return db.folders.get(id)
}

export async function getFolderPath(dataRoomId: string, folderId: string): Promise<Folder[]> {
  if (folderId === ROOT_FOLDER_ID) return []

  const path: Folder[] = []
  let currentId = folderId
  const visited = new Set<string>()

  while (currentId !== ROOT_FOLDER_ID && !visited.has(currentId)) {
    visited.add(currentId)
    const folder = await db.folders.get(currentId)

    if (!folder || folder.dataRoomId !== dataRoomId) break
    path.unshift(folder)
    currentId = folder.parentId
  }

  return path
}

async function getSiblingNames(dataRoomId: string, parentId: string, excludeId?: string): Promise<string[]> {
  const contents = await getFolderContents(dataRoomId, parentId)

  return contents.items
    .filter((item) => item.id !== excludeId)
    .map((item) => item.name)
}

export async function createFolder(dataRoomId: string, parentId: string, name: string): Promise<Folder> {
  const normalizedName = normalizeName(name)
  if (!normalizedName) throw new Error('A folder name is required.')

  const siblingNames = await getSiblingNames(dataRoomId, parentId)
  if (hasDuplicateName(normalizedName, siblingNames)) {
    throw new Error('An item with this name already exists in this folder.')
  }

  const timestamp = now()
  const folder: Folder = {
    id: createId(),
    dataRoomId,
    parentId,
    name: normalizedName,
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  await db.transaction('rw', db.folders, db.dataRooms, async () => {
    await db.folders.add(folder)
    await db.dataRooms.update(dataRoomId, { updatedAt: timestamp })
  })

  return folder
}

export async function renameFolder(id: string, name: string): Promise<void> {
  const folder = await db.folders.get(id)
  if (!folder) throw new Error('Folder not found.')

  const normalizedName = normalizeName(name)
  if (!normalizedName) throw new Error('A folder name is required.')

  const siblingNames = await getSiblingNames(folder.dataRoomId, folder.parentId, folder.id)
  if (hasDuplicateName(normalizedName, siblingNames)) {
    throw new Error('An item with this name already exists in this folder.')
  }

  const timestamp = now()
  await db.transaction('rw', db.folders, db.dataRooms, async () => {
    await db.folders.update(id, { name: normalizedName, updatedAt: timestamp })
    await db.dataRooms.update(folder.dataRoomId, { updatedAt: timestamp })
  })
}

export async function getFolderDeleteSummary(folderId: string): Promise<{ folders: number; files: number }> {
  const folder = await db.folders.get(folderId)
  if (!folder) return { folders: 0, files: 0 }

  const allFolders = await db.folders.where('dataRoomId').equals(folder.dataRoomId).toArray()
  const folderIds = collectDescendantFolderIds(folderId, allFolders)
  const files = await db.files.where('dataRoomId').equals(folder.dataRoomId).toArray()

  return {
    folders: folderIds.length,
    files: files.filter((file) => folderIds.includes(file.parentId)).length,
  }
}

export async function deleteFolder(folderId: string): Promise<void> {
  const folder = await db.folders.get(folderId)
  if (!folder) throw new Error('Folder not found.')

  await db.transaction('rw', db.folders, db.files, db.dataRooms, async () => {
    const allFolders = await db.folders.where('dataRoomId').equals(folder.dataRoomId).toArray()
    const folderIds = collectDescendantFolderIds(folderId, allFolders)
    const allFiles = await db.files.where('dataRoomId').equals(folder.dataRoomId).toArray()
    const fileIds = allFiles.filter((file) => folderIds.includes(file.parentId)).map((file) => file.id)

    await Promise.all([
      db.files.bulkDelete(fileIds),
      db.folders.bulkDelete(folderIds),
      db.dataRooms.update(folder.dataRoomId, { updatedAt: now() }),
    ])
  })
}

export async function uploadFiles(dataRoomId: string, parentId: string, files: File[]): Promise<DataRoomFile[]> {
  const siblingNames = await getSiblingNames(dataRoomId, parentId)
  const usedNames = [...siblingNames]
  const timestamp = now()

  const records = files.map((file) => {
    const name = makeUniqueFileName(file.name, usedNames)
    usedNames.push(name)

    return {
      id: createId(),
      dataRoomId,
      parentId,
      name,
      originalName: file.name,
      mimeType: 'application/pdf' as const,
      size: file.size,
      blob: file,
      createdAt: timestamp,
      updatedAt: timestamp,
    }
  })

  await db.transaction('rw', db.files, db.dataRooms, async () => {
    await db.files.bulkAdd(records)
    await db.dataRooms.update(dataRoomId, { updatedAt: timestamp })
  })

  return records
}

export async function renameFile(id: string, name: string): Promise<void> {
  const file = await db.files.get(id)
  if (!file) throw new Error('File not found.')

  const normalizedName = normalizeName(name)
  if (!normalizedName) throw new Error('A file name is required.')

  const pdfName = normalizedName.toLocaleLowerCase().endsWith('.pdf') ? normalizedName : `${normalizedName}.pdf`
  const siblingNames = await getSiblingNames(file.dataRoomId, file.parentId, file.id)

  if (hasDuplicateName(pdfName, siblingNames)) {
    throw new Error('An item with this name already exists in this folder.')
  }

  const timestamp = now()
  await db.transaction('rw', db.files, db.dataRooms, async () => {
    await db.files.update(id, { name: pdfName, updatedAt: timestamp })
    await db.dataRooms.update(file.dataRoomId, { updatedAt: timestamp })
  })
}

export async function deleteFile(id: string): Promise<void> {
  const file = await db.files.get(id)
  if (!file) throw new Error('File not found.')

  await db.transaction('rw', db.files, db.dataRooms, async () => {
    await db.files.delete(id)
    await db.dataRooms.update(file.dataRoomId, { updatedAt: now() })
  })
}

export async function getDataRoomStats(dataRoomId: string): Promise<{ folders: number; files: number; bytes: number }> {
  const [folders, files] = await Promise.all([
    db.folders.where('dataRoomId').equals(dataRoomId).count(),
    db.files.where('dataRoomId').equals(dataRoomId).toArray(),
  ])

  return {
    folders,
    files: files.length,
    bytes: files.reduce((sum, file) => sum + file.size, 0),
  }
}

export async function seedDemoData(): Promise<void> {
  if ((await db.dataRooms.count()) > 0) return

  const timestamp = now()
  const roomId = createId()
  const legalId = createId()

  const room: DataRoom = {
    id: roomId,
    name: 'Acme Acquisition',
    createdAt: timestamp,
    updatedAt: timestamp,
  }

  const folders: Folder[] = [
    {
      id: legalId,
      dataRoomId: roomId,
      parentId: ROOT_FOLDER_ID,
      name: '01 Legal',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: createId(),
      dataRoomId: roomId,
      parentId: legalId,
      name: 'Material Contracts',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: createId(),
      dataRoomId: roomId,
      parentId: ROOT_FOLDER_ID,
      name: '02 Financial',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: createId(),
      dataRoomId: roomId,
      parentId: ROOT_FOLDER_ID,
      name: '03 Corporate',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
    {
      id: createId(),
      dataRoomId: roomId,
      parentId: ROOT_FOLDER_ID,
      name: '04 People',
      createdAt: timestamp,
      updatedAt: timestamp,
    },
  ]

  await db.transaction('rw', db.dataRooms, db.folders, async () => {
    await db.dataRooms.add(room)
    await db.folders.bulkAdd(folders)
  })
}
