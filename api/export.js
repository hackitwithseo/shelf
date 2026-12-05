import { configured, listItems } from './_lib/db.js'
import { buildBookmarkFile } from './_lib/bookmarkFile.js'

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed.' })
  }
  if (!configured()) return res.status(500).json({ error: 'The database is not configured yet.' })

  try {
    const items = await listItems()
    const stamp = new Date().toISOString().slice(0, 10)
    res.setHeader('content-type', 'text/html; charset=utf-8')
    res.setHeader('content-disposition', `attachment; filename="bookmarks_${stamp}.html"`)
    res.setHeader('cache-control', 'no-store')
    return res.status(200).send(buildBookmarkFile(items))
  } catch (error) {
    return res.status(502).json({ error: error.message || 'Could not build the bookmark file.' })
  }
}
