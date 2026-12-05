const BASE = (process.env.SUPABASE_URL || '').replace(/\/$/, '')
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || ''
const TABLE = 'linkhub_links'

export function configured() {
  return Boolean(BASE && KEY)
}

function headers(extra = {}) {
  return { apikey: KEY, authorization: `Bearer ${KEY}`, 'content-type': 'application/json', ...extra }
}

async function query(path, init = {}) {
  if (!configured()) throw new Error('The database is not configured.')
  const res = await fetch(`${BASE}/rest/v1/${path}`, { ...init, headers: headers(init.headers) })
  const text = await res.text()
  if (!res.ok) throw new Error(`Database error (${res.status}).`)
  return text ? JSON.parse(text) : null
}

function toItem(row) {
  return {
    id: row.id,
    url: row.url,
    title: row.title,
    note: row.note ?? '',
    tags: row.tags ?? [],
    folder: row.folder || 'Bookmarks',
    savedAt: row.saved_at,
  }
}

export async function listItems() {
  const rows = await query(`${TABLE}?select=id,url,title,note,tags,folder,saved_at&order=saved_at.asc`)
  return (rows || []).map(toItem)
}

export async function createItem(input) {
  const rows = await query(TABLE, {
    method: 'POST',
    headers: { prefer: 'return=representation' },
    body: JSON.stringify({ ...input, saved_at: new Date().toISOString() }),
  })
  return rows && rows[0] ? toItem(rows[0]) : null
}

export async function updateItem(id, patch) {
  const rows = await query(`${TABLE}?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { prefer: 'return=representation' },
    body: JSON.stringify(patch),
  })
  return rows && rows[0] ? toItem(rows[0]) : null
}

export async function deleteItem(id) {
  await query(`${TABLE}?id=eq.${encodeURIComponent(id)}`, { method: 'DELETE', headers: { prefer: 'return=minimal' } })
  return true
}
