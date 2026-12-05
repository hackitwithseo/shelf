import { isAuthenticated } from './_lib/auth.js'

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed.' })
  }
  res.setHeader('cache-control', 'no-store')
  return res.status(200).json({ authenticated: isAuthenticated(req) })
}
