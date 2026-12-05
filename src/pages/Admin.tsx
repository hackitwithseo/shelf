import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Download, LogOut, Pencil, Plus, Trash2, X } from 'lucide-react'

import { Button, ButtonLink, IconButton } from '../components/Button'
import { Container } from '../components/Container'
import { EmptyState } from '../components/EmptyState'
import { Field, Input, Textarea } from '../components/Field'
import { SiteHeader } from '../components/SiteHeader'
import { Tag } from '../components/Chip'
import { useToast } from '../components/Toast'
import { domainOf, foldersOf } from '../content'
import type { LinkItem } from '../content'
import { useLibrary } from '../lib/library'

type Draft = { url: string; title: string; folder: string; note: string; tags: string }
const EMPTY: Draft = { url: '', title: '', folder: '', note: '', tags: '' }

function parseTags(raw: string) {
  return raw
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean)
    .slice(0, 6)
}

function LoginCard() {
  const { login } = useLibrary()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(undefined)
    try {
      await login(password)
      setPassword('')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not sign in.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto mt-[6vh] max-w-[400px] rounded-2xl bg-panel p-7 shadow-card ring-1 ring-line">
      <h1 className="text-[21px] font-semibold tracking-[-0.025em]">Admin</h1>
      <p className="mt-1 mb-6 text-[14.5px] text-muted">The shelf is public. Editing it needs the password.</p>
      <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
        <Field label="Password" error={error}>
          {({ id, describedBy, invalid }) => (
            <Input
              id={id}
              type="password"
              value={password}
              autoComplete="current-password"
              autoFocus
              aria-invalid={invalid}
              aria-describedby={describedBy}
              onChange={(e) => {
                setPassword(e.target.value)
                setError(undefined)
              }}
            />
          )}
        </Field>
        <Button type="submit" variant="dark" loading={busy} disabled={!password}>
          Unlock
        </Button>
      </form>
      <p className="mt-5 text-[13px] leading-[1.5] text-subtle">
        Set <code className="rounded-xs bg-chip px-1 py-0.5">ADMIN_PASSWORD</code> in the Vercel project to change
        it. Until then the password is <code className="rounded-xs bg-chip px-1 py-0.5">admin123</code>.
      </p>
    </div>
  )
}

function Manage({ items }: { items: LinkItem[] }) {
  const { create, update, remove, logout } = useLibrary()
  const toast = useToast()
  const [draft, setDraft] = useState<Draft>(EMPTY)
  const [editing, setEditing] = useState<string | null>(null)
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  const folders = useMemo(() => foldersOf(items), [items])

  useEffect(() => {
    if (editing && !items.some((i) => i.id === editing)) {
      setEditing(null)
      setDraft(EMPTY)
    }
  }, [editing, items])

  const startEdit = (item: LinkItem) => {
    setEditing(item.id)
    setError(undefined)
    setDraft({ url: item.url, title: item.title, folder: item.folder, note: item.note, tags: item.tags.join(', ') })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const reset = () => {
    setEditing(null)
    setDraft(EMPTY)
    setError(undefined)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(undefined)
    const payload = {
      url: draft.url.trim(),
      title: draft.title.trim(),
      folder: draft.folder.trim(),
      note: draft.note.trim(),
      tags: parseTags(draft.tags),
    }
    try {
      if (editing) {
        await update(editing, payload)
        toast('Link updated')
      } else {
        await create(payload)
        toast('Link added to the shelf')
      }
      reset()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not save the link.')
    } finally {
      setBusy(false)
    }
  }

  const onDelete = async (item: LinkItem) => {
    if (!window.confirm(`Remove “${item.title}”?`)) return
    try {
      await remove(item.id)
      if (editing === item.id) reset()
      toast('Link removed')
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Could not remove it.')
    }
  }

  return (
    <Container size="xl" className="py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] leading-tight font-semibold tracking-[-0.03em]">Manage the shelf</h1>
          <p className="mt-1 text-[14.5px] text-muted">
            {items.length} {items.length === 1 ? 'link' : 'links'} · changes go live as soon as you save.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ButtonLink href="/api/export" target="_blank" rel="noopener" download variant="outline" size="sm" icon={<Download aria-hidden className="size-4" />}>
            Download .html
          </ButtonLink>
          <Button
            variant="ghost"
            size="sm"
            icon={<LogOut aria-hidden className="size-4" />}
            onClick={() => {
              void logout()
            }}
          >
            Log out
          </Button>
        </div>
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[400px_minmax(0,1fr)]">
        <section className="h-fit rounded-2xl bg-panel p-6 shadow-card ring-1 ring-line">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold tracking-[-0.02em]">{editing ? 'Edit link' : 'Add a link'}</h2>
              <p className="mt-0.5 text-[13.5px] text-muted">
                {editing ? 'Change anything and save.' : 'Paste a URL, add a folder, done.'}
              </p>
            </div>
            {editing && <IconButton label="Cancel editing" size="sm" onClick={reset}><X aria-hidden className="size-4" /></IconButton>}
          </div>

          <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
            <Field label="URL" error={error}>
              {({ id, describedBy, invalid }) => (
                <Input
                  id={id}
                  value={draft.url}
                  inputMode="url"
                  placeholder="krillion.io"
                  autoComplete="off"
                  aria-invalid={invalid}
                  aria-describedby={describedBy}
                  onChange={(e) => setDraft({ ...draft, url: e.target.value })}
                />
              )}
            </Field>
            <Field label="Title" optional hint="Left empty, the domain is used.">
              {({ id }) => (
                <Input id={id} value={draft.title} placeholder="Krillion · the daily dive" onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              )}
            </Field>
            <Field label="Folder" optional>
              {({ id }) => (
                <>
                  <Input
                    id={id}
                    value={draft.folder}
                    list="folder-options"
                    placeholder={folders[0]?.name ?? 'Krillion-like games'}
                    onChange={(e) => setDraft({ ...draft, folder: e.target.value })}
                  />
                  <datalist id="folder-options">
                    {folders.map((f) => (
                      <option key={f.id} value={f.name} />
                    ))}
                  </datalist>
                </>
              )}
            </Field>
            <Field label="Note" optional>
              {({ id }) => (
                <Textarea id={id} value={draft.note} maxLength={160} placeholder="Why is it here?" onChange={(e) => setDraft({ ...draft, note: e.target.value })} />
              )}
            </Field>
            <Field label="Tags" optional hint="Comma separated.">
              {({ id }) => (
                <Input id={id} value={draft.tags} placeholder="trivia, daily" onChange={(e) => setDraft({ ...draft, tags: e.target.value })} />
              )}
            </Field>
            <div className="flex gap-2 pt-1">
              <Button type="submit" variant="lime" loading={busy} className="flex-1" icon={<Plus aria-hidden className="size-4" />}>
                {editing ? 'Save changes' : 'Add to shelf'}
              </Button>
              {editing && (
                <Button variant="ghost" onClick={reset}>
                  Cancel
                </Button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-2xl bg-panel p-2 shadow-card ring-1 ring-line">
          {items.length === 0 ? (
            <EmptyState title="Nothing saved yet" body="Add your first link on the left; it appears on the shelf instantly." className="m-4" />
          ) : (
            <ul className="divide-y divide-line">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-3 py-3">
                  <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-sm bg-chip text-[14px] font-semibold text-ink-2">
                    {(item.title || item.url).trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14.5px] font-medium">{item.title}</p>
                    <p className="truncate text-[12.5px] text-subtle">
                      {domainOf(item.url)} · {item.folder}
                    </p>
                    {item.tags.length > 0 && (
                      <span className="mt-1 flex flex-wrap gap-1">
                        {item.tags.map((tag) => (
                          <Tag key={tag}>{tag}</Tag>
                        ))}
                      </span>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <IconButton label={`Edit ${item.title}`} size="sm" onClick={() => startEdit(item)}>
                      <Pencil aria-hidden className="size-4" />
                    </IconButton>
                    <IconButton label={`Remove ${item.title}`} size="sm" onClick={() => void onDelete(item)}>
                      <Trash2 aria-hidden className="size-4" />
                    </IconButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Container>
  )
}

export function Admin() {
  const { items, authenticated, loading } = useLibrary()
  return (
    <div className="min-h-screen bg-canvas lg:px-3 lg:pt-3">
      <div className="min-h-screen overflow-x-clip bg-paper lg:rounded-t-[22px]">
        <SiteHeader />
        <main>
          {loading ? (
            <div className="mx-auto mt-[8vh] max-w-[400px] space-y-3 px-6">
              <div className="skeleton h-10 rounded-md" />
              <div className="skeleton h-10 rounded-md" />
            </div>
          ) : authenticated ? (
            <Manage items={items} />
          ) : (
            <LoginCard />
          )}
        </main>
      </div>
    </div>
  )
}