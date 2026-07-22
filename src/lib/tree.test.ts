import { describe, expect, it } from 'vitest'
import type { Folder } from '../types'
import { collectDescendantFolderIds } from './tree'

const createFolder = (id: string, parentId: string): Folder => ({
  id,
  parentId,
  dataRoomId: 'room-1',
  name: id,
  createdAt: 1,
  updatedAt: 1,
})

describe('collectDescendantFolderIds', () => {
  it('returns the selected folder and every nested descendant', () => {
    const folders = [
      createFolder('legal', '__root__'),
      createFolder('contracts', 'legal'),
      createFolder('customer-contracts', 'contracts'),
      createFolder('financial', '__root__'),
    ]

    expect(collectDescendantFolderIds('legal', folders)).toEqual(['legal', 'contracts', 'customer-contracts'])
  })

  it('returns only the selected folder when it has no children', () => {
    expect(collectDescendantFolderIds('financial', [createFolder('financial', '__root__')])).toEqual(['financial'])
  })
})
