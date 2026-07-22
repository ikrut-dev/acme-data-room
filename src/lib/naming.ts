export function normalizeName(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}

export function hasDuplicateName(candidate: string, existingNames: string[]): boolean {
  const normalizedCandidate = normalizeName(candidate).toLocaleLowerCase()
  return existingNames.some((name) => normalizeName(name).toLocaleLowerCase() === normalizedCandidate)
}

export function makeUniqueFileName(fileName: string, existingNames: string[]): string {
  const normalizedFileName = normalizeName(fileName)
  if (!hasDuplicateName(normalizedFileName, existingNames)) return normalizedFileName

  const extensionIndex = normalizedFileName.lastIndexOf('.')
  const hasExtension = extensionIndex > 0
  const base = hasExtension ? normalizedFileName.slice(0, extensionIndex) : normalizedFileName
  const extension = hasExtension ? normalizedFileName.slice(extensionIndex) : ''

  let counter = 1
  let candidate = `${base} (${counter})${extension}`

  while (hasDuplicateName(candidate, existingNames)) {
    counter += 1
    candidate = `${base} (${counter})${extension}`
  }

  return candidate
}
