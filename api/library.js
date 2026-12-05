import { configured, listItems } from './_lib/db.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed.' })
  }
  if (!configured()) return res.status(500).json({ error: 'The database is not configured yet.' })
  try {
    const items = await listItems()
    res.setHeader('cache-control', 'no-store')
    return res.status(200).json({ items })
  } catch (error) {
    return res.status(502).json({ error: error.message || 'Could not read the shelf.' })
  }
}
