import type { LinkItem } from '../content'

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    headers: init.body ? { 'content-type': 'application/json' } : undefined,
    ...init,
  })
  let data: any = {}
  try {
    data = await res.json()
  } catch {
    data = {}
  }
  if (!res.ok) throw new Error(data.error || 'Something went wrong.')
  return data as T
}

export type LinkInput = { url: string; title: string; note: string; folder: string; tags: string[] }

export const api = {
  library: () => request<{ items: LinkItem[] }>('/api/library'),
  session: () => request<{ authenticated: boolean }>('/api/session'),
  login: (password: string) => request<{ ok: true }>('/api/login', { method: 'POST', body: JSON.stringify({ password }) }),
  logout: () => request<{ ok: true }>('/api/logout', { method: 'POST' }),
  create: (input: LinkInput) => request<{ item: LinkItem }>('/api/links', { method: 'POST', body: JSON.stringify(input) }),
  update: (id: string, input: Partial<LinkInput>) =>
    request<{ item: LinkItem }>(`/api/links/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(input) }),
  remove: (id: string) => request<{ ok: true }>(`/api/links/${encodeURIComponent(id)}`, { method: 'DELETE' }),
}
