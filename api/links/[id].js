import { isAuthenticated } from '../_lib/auth.js'
import { deleteItem, updateItem } from '../_lib/db.js'
import { buildPayload } from '../_lib/links.js'

export default async function handler(req, res) {
  if (req.method !== 'PUT' && req.method !== 'DELETE') {
    res.setHeader('allow', 'PUT, DELETE')
    return res.status(405).json({ error: 'Method not allowed.' })
  }
  if (!isAuthenticated(req)) return res.status(401).json({ error: 'Not signed in.' })

  const id = String(req.query?.id ?? '')
  if (!id) return res.status(400).json({ error: 'Missing link id.' })

  try {
    if (req.method === 'DELETE') {
      await deleteItem(id)
      return res.status(200).json({ ok: true })
    }

    const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {}
    const payload = buildPayload(body)
    if (payload.error) return res.status(400).json({ error: payload.error })
    const item = await updateItem(id, payload)
    if (!item) return res.status(404).json({ error: 'That link no longer exists.' })
    res.setHeader('cache-control', 'no-store')
    return res.status(200).json({ item })
  } catch (error) {
    return res.status(502).json({ error: error.message || 'Could not update the link.' })
  }
}

function safeParse(raw) {
  try {
    return JSON.parse(raw)
  } catch {
    return {}
  }
}
