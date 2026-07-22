import type { Folder } from '../types'

export function collectDescendantFolderIds(folderId: string, folders: Folder[]): string[] {
  const childrenByParent = new Map<string, string[]>()

  for (const folder of folders) {
    const children = childrenByParent.get(folder.parentId) ?? []
    children.push(folder.id)
    childrenByParent.set(folder.parentId, children)
  }

  const result: string[] = []
  const queue = [folderId]

  while (queue.length > 0) {
    const currentId = queue.shift()
    if (!currentId) continue

    result.push(currentId)
    queue.push(...(childrenByParent.get(currentId) ?? []))
  }

  return result
}
