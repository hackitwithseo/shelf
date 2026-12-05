import { createHmac, timingSafeEqual } from 'node:crypto'

const COOKIE = 'shelf_session'
const TTL_SECONDS = 60 * 60 * 12

const password = () => process.env.ADMIN_PASSWORD || 'admin123'
const secret = () => process.env.SESSION_SECRET || `shelf:${password()}`

function sign(payload) {
  return createHmac('sha256', secret()).update(payload).digest('hex')
}

export function checkPassword(value) {
  const given = Buffer.from(String(value ?? ''))
  const expected = Buffer.from(password())
  if (given.length !== expected.length) return false
  return timingSafeEqual(given, expected)
}

export function sessionCookie() {
  const payload = `ok.${Date.now() + TTL_SECONDS * 1000}`
  const token = `${payload}.${sign(payload)}`
  return `${COOKIE}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${TTL_SECONDS}`
}

export const clearedCookie = () => `${COOKIE}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0`

function readCookie(req) {
  const header = req.headers?.cookie || ''
  for (const part of header.split(';')) {
    const [name, ...rest] = part.trim().split('=')
    if (name === COOKIE) return rest.join('=')
  }
  return undefined
}

export function isAuthenticated(req) {
  const token = readCookie(req)
  if (!token) return false
  const parts = token.split('.')
  if (parts.length !== 3) return false
  const [state, exp, mac] = parts
  const expected = sign(`${state}.${exp}`)
  if (mac.length !== expected.length) return false
  if (!timingSafeEqual(Buffer.from(mac), Buffer.from(expected))) return false
  return state === 'ok' && Number(exp) > Date.now()
}
