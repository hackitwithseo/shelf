import { checkPassword, sessionCookie } from './_lib/auth.js'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }
  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {}
  // A small pause makes guessing less comfortable without slowing real use.
  await new Promise((resolve) => setTimeout(resolve, 250))
  if (!checkPassword(body.password)) return res.status(401).json({ error: 'Wrong password.' })
  res.setHeader('set-cookie', sessionCookie())
  res.setHeader('cache-control', 'no-store')
  return res.status(200).json({ ok: true })
}

function safeParse(raw) {
  try {
    return JSON.parse(raw)
  } catch {
    return {}
  }
}
