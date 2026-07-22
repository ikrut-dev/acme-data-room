import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createDataRoom,
  createFolder,
  deleteDataRoom,
  deleteFile,
  deleteFolder,
  getDataRoom,
  getDataRoomStats,
  getFolderContents,
  getFolderDeleteSummary,
  getFolderPath,
  listDataRooms,
  renameDataRoom,
  renameFile,
  renameFolder,
  uploadFiles,
} from '../db/repository'
import { ROOT_FOLDER_ID } from '../types'

export const queryKeys = {
  rooms: ['rooms'] as const,
  room: (roomId: string) => ['room', roomId] as const,
  contents: (roomId: string, folderId: string) => ['contents', roomId, folderId] as const,
  path: (roomId: string, folderId: string) => ['path', roomId, folderId] as const,
  stats: (roomId: string) => ['stats', roomId] as const,
  deleteSummary: (folderId: string) => ['delete-summary', folderId] as const,
}

function useInvalidateWorkspace(roomId?: string) {
  const queryClient = useQueryClient()

  return async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.rooms })
    if (!roomId) return

    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['room', roomId] }),
      queryClient.invalidateQueries({ queryKey: ['contents', roomId] }),
      queryClient.invalidateQueries({ queryKey: ['path', roomId] }),
      queryClient.invalidateQueries({ queryKey: queryKeys.stats(roomId) }),
    ])
  }
}

export function useDataRooms() {
  return useQuery({
    queryKey: queryKeys.rooms,
    queryFn: listDataRooms,
  })
}

export function useDataRoom(roomId: string) {
  return useQuery({
    queryKey: queryKeys.room(roomId),
    queryFn: () => getDataRoom(roomId),
    enabled: Boolean(roomId),
  })
}

export function useFolderContents(roomId: string, folderId = ROOT_FOLDER_ID) {
  return useQuery({
    queryKey: queryKeys.contents(roomId, folderId),
    queryFn: () => getFolderContents(roomId, folderId),
    enabled: Boolean(roomId),
  })
}

export function useFolderPath(roomId: string, folderId = ROOT_FOLDER_ID) {
  return useQuery({
    queryKey: queryKeys.path(roomId, folderId),
    queryFn: () => getFolderPath(roomId, folderId),
    enabled: Boolean(roomId),
  })
}

export function useDataRoomStats(roomId: string) {
  return useQuery({
    queryKey: queryKeys.stats(roomId),
    queryFn: () => getDataRoomStats(roomId),
    enabled: Boolean(roomId),
  })
}

export function useFolderDeleteSummary(folderId?: string) {
  return useQuery({
    queryKey: queryKeys.deleteSummary(folderId ?? ''),
    queryFn: () => getFolderDeleteSummary(folderId ?? ''),
    enabled: Boolean(folderId),
  })
}

export function useCreateDataRoom() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createDataRoom,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.rooms })
    },
  })
}

export function useRenameDataRoom(roomId: string) {
  const invalidate = useInvalidateWorkspace(roomId)
  return useMutation({
    mutationFn: (name: string) => renameDataRoom(roomId, name),
    onSuccess: invalidate,
  })
}

export function useDeleteDataRoom(roomId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => deleteDataRoom(roomId),
    onSuccess: async () => {
      queryClient.removeQueries({ queryKey: ['room', roomId] })
      queryClient.removeQueries({ queryKey: ['contents', roomId] })
      await queryClient.invalidateQueries({ queryKey: queryKeys.rooms })
    },
  })
}

export function useCreateFolder(roomId: string, parentId: string) {
  const invalidate = useInvalidateWorkspace(roomId)
  return useMutation({
    mutationFn: (name: string) => createFolder(roomId, parentId, name),
    onSuccess: invalidate,
  })
}

export function useRenameFolder(roomId: string, folderId: string) {
  const invalidate = useInvalidateWorkspace(roomId)
  return useMutation({
    mutationFn: (name: string) => renameFolder(folderId, name),
    onSuccess: invalidate,
  })
}

export function useDeleteFolder(roomId: string, folderId: string) {
  const invalidate = useInvalidateWorkspace(roomId)
  return useMutation({
    mutationFn: () => deleteFolder(folderId),
    onSuccess: invalidate,
  })
}

export function useUploadFiles(roomId: string, parentId: string) {
  const invalidate = useInvalidateWorkspace(roomId)
  return useMutation({
    mutationFn: (files: File[]) => uploadFiles(roomId, parentId, files),
    onSuccess: invalidate,
  })
}

export function useRenameFile(roomId: string, fileId: string) {
  const invalidate = useInvalidateWorkspace(roomId)
  return useMutation({
    mutationFn: (name: string) => renameFile(fileId, name),
    onSuccess: invalidate,
  })
}

export function useDeleteFile(roomId: string, fileId: string) {
  const invalidate = useInvalidateWorkspace(roomId)
  return useMutation({
    mutationFn: () => deleteFile(fileId),
    onSuccess: invalidate,
  })
}
