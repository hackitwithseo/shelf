import { isAuthenticated } from './_lib/auth.js'
import { createItem } from './_lib/db.js'
import { buildPayload, makeId } from './_lib/links.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }
  if (!isAuthenticated(req)) return res.status(401).json({ error: 'Not signed in.' })

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {}
  const payload = buildPayload(body)
  if (payload.error) return res.status(400).json({ error: payload.error })

  try {
    const item = await createItem({ id: makeId(), ...payload })
    res.setHeader('cache-control', 'no-store')
    return res.status(201).json({ item })
  } catch (error) {
    return res.status(502).json({ error: error.message || 'Could not save the link.' })
  }
}

function safeParse(raw) {
  try {
    return JSON.parse(raw)
  } catch {
    return {}
  }
}
