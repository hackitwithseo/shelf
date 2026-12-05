import { clearedCookie } from './_lib/auth.js'

export default function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }
  res.setHeader('set-cookie', clearedCookie())
  return res.status(200).json({ ok: true })
}
