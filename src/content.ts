export const BRAND = {
  name: 'Shelf',
  tagline: 'the links I open every morning',
}

export type LinkItem = {
  id: string
  url: string
  title: string
  note: string
  tags: string[]
  folder: string
  savedAt: string
}

export type Folder = { id: string; name: string }

export function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url.replace(/^https?:\/\//, '').split('/')[0]
  }
}

export function folderId(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'shelf'
}

export function foldersOf(items: LinkItem[]): Folder[] {
  const seen = new Map<string, Folder>()
  for (const item of items) {
    const name = item.folder?.trim() || 'Bookmarks'
    const id = folderId(name)
    if (!seen.has(id)) seen.set(id, { id, name })
  }
  return [...seen.values()].sort((a, b) => a.name.localeCompare(b.name))
}
