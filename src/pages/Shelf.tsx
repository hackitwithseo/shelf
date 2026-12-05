import { useMemo, useState } from 'react'
import { Download, Plus, SearchX } from 'lucide-react'

import { ChipButton } from '../components/Chip'
import { Container } from '../components/Container'
import { EmptyState } from '../components/EmptyState'
import { LinkCard } from '../components/LinkCard'
import { SearchBox } from '../components/SearchBox'
import { SiteHeader } from '../components/SiteHeader'
import { ButtonLink } from '../components/Button'
import { foldersOf, folderId } from '../content'
import { useLibrary } from '../lib/library'

/** The public shelf: search, folders, and every saved link as a card. */
export function Shelf() {
  const { items, loading, error } = useLibrary()
  const [query, setQuery] = useState('')
  const [folder, setFolder] = useState<string | null>(null)

  const folders = useMemo(() => foldersOf(items), [items])
  const activeFolder = folder && folders.some((f) => f.id === folder) ? folder : null

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return items.filter((item) => {
      if (activeFolder && folderId(item.folder) !== activeFolder) return false
      if (!q) return true
      return [item.title, item.url, item.note, item.folder, ...item.tags]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    })
  }, [items, query, activeFolder])

  return (
    <div className="min-h-screen bg-canvas lg:px-3 lg:pt-3">
      <div className="min-h-screen overflow-x-clip bg-paper lg:rounded-t-[22px]">
        <SiteHeader />

        <main>
          <Container size="xl" className="pt-12 pb-8 sm:pt-16">
            <p className="text-[12.5px] tracking-[0.08em] text-subtle uppercase">
              {items.length} {items.length === 1 ? 'link' : 'links'} · {folders.length} {folders.length === 1 ? 'folder' : 'folders'}
            </p>
            <h1 className="mt-3 max-w-[24ch] text-[clamp(32px,5.2vw,50px)] leading-[1.03] font-semibold tracking-[-0.035em]">
              The links I open <span className="rounded-xs bg-lime px-1.5 decoration-clone">every morning</span>.
            </h1>
            <p className="mt-4 max-w-[54ch] text-[16px] leading-[1.55] text-muted">
              Daily puzzle games, one folder, no algorithm. Search it, or take the whole shelf with you as a
              bookmark file.
            </p>

            <div className="mt-8 overflow-hidden rounded-[20px] bg-panel shadow-card ring-1 ring-line has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ink">
              <div className="px-5 sm:px-7">
                <label htmlFor="shelf-search" className="sr-only">
                  Search the shelf
                </label>
                <SearchBox
                  id="shelf-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onClear={() => setQuery('')}
                  placeholder="Search by name, site or folder…"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <ChipButton tone={activeFolder === null ? 'active' : 'outline'} onClick={() => setFolder(null)}>
                All
              </ChipButton>
              {folders.map((f) => (
                <ChipButton key={f.id} tone={activeFolder === f.id ? 'active' : 'outline'} onClick={() => setFolder(f.id)}>
                  {f.name}
                </ChipButton>
              ))}
              <span className="ml-auto hidden items-center gap-2 sm:flex">
                <ButtonLink href="/api/export" target="_blank" rel="noopener" download variant="ghost" size="sm" icon={<Download aria-hidden className="size-4" />}>
                  Bookmarks file
                </ButtonLink>
              </span>
            </div>
          </Container>

          <Container size="xl" className="pb-16">
            {loading ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="skeleton h-[136px] rounded-xl" />
                ))}
              </div>
            ) : error ? (
              <EmptyState
                title="The shelf did not load"
                body={error}
                action={
                  <ButtonLink href="/admin" variant="soft" size="sm" icon={<Plus aria-hidden className="size-4" />}>
                    Open admin
                  </ButtonLink>
                }
              />
            ) : visible.length === 0 ? (
              <EmptyState
                icon={<SearchX aria-hidden className="size-5" />}
                title={query || activeFolder ? 'Nothing matches that' : 'The shelf is empty'}
                body={
                  query || activeFolder
                    ? 'Try a shorter word, or clear the folder filter.'
                    : 'Open the admin page and paste your first link.'
                }
                action={
                  <ButtonLink href="/admin" variant="soft" size="sm">
                    Add a link
                  </ButtonLink>
                }
              />
            ) : (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {visible.map((item) => (
                  <LinkCard key={item.id} item={item} />
                ))}
              </div>
            )}
          </Container>
        </main>

        <footer className="border-t border-line">
          <Container size="xl" className="flex flex-wrap items-center gap-x-2 gap-y-1 py-6 text-[13px] text-subtle">
            <span>Shelf</span>
            <span aria-hidden>·</span>
            <a href="/api/export" target="_blank" rel="noopener" download className="underline decoration-faint underline-offset-2 hover:text-ink">
              Download the bookmark file
            </a>
            <span className="ml-auto">Imports into Chrome, Firefox, Safari and Edge</span>
          </Container>
        </footer>
      </div>
    </div>
  )
}