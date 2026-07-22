import Dexie, { type EntityTable } from 'dexie'
import type { DataRoom, DataRoomFile, Folder } from '../types'

class AcmeDataRoomDatabase extends Dexie {
  dataRooms!: EntityTable<DataRoom, 'id'>
  folders!: EntityTable<Folder, 'id'>
  files!: EntityTable<DataRoomFile, 'id'>

  constructor() {
    super('acme-data-room')

    this.version(1).stores({
      dataRooms: 'id, name, createdAt, updatedAt',
      folders: 'id, dataRoomId, parentId, [dataRoomId+parentId], name, createdAt, updatedAt',
      files: 'id, dataRoomId, parentId, [dataRoomId+parentId], name, createdAt, updatedAt',
    })
  }
}

export const db = new AcmeDataRoomDatabase()
