// Local preview of the Vercel build: serves dist/ and hands /api/* to the same
// Node handlers Vercel runs, so behaviour is identical before deploying.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { existsSync, readFileSync } from 'node:fs'
import { extname, join, normalize } from 'node:path'
import { pathToFileURL } from 'node:url'

const root = process.cwd()
const dist = join(root, 'dist')
const port = Number(process.env.LINKHUB_PORT || 3000)

// Minimal .env.local / .env loader (Bun and Node both run this file).
for (const name of ['.env.local', '.env']) {
  const file = join(root, name)
  if (!existsSync(file)) continue
  for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/)
    if (!match) continue
    const value = match[2].replace(/^["']|["']$/g, '')
    if (!process.env[match[1]]) process.env[match[1]] = value
  }
}

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
}

const ROUTES = {
  '/api/library': '../api/library.js',
  '/api/session': '../api/session.js',
  '/api/login': '../api/login.js',
  '/api/logout': '../api/logout.js',
  '/api/links': '../api/links.js',
  '/api/export': '../api/export.js',
}

function enhance(res) {
  res.status = (code) => {
    res.statusCode = code
    return res
  }
  res.json = (payload) => {
    if (!res.getHeader('content-type')) res.setHeader('content-type', 'application/json; charset=utf-8')
    res.end(JSON.stringify(payload))
    return res
  }
  res.send = (body) => {
    res.end(body)
    return res
  }
  return res
}

async function body(req) {
  if (req.method === 'GET' || req.method === 'HEAD') return undefined
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  const raw = Buffer.concat(chunks).toString('utf8')
  if (!raw) return undefined
  try {
    return JSON.parse(raw)
  } catch {
    return raw
  }
}

async function serveStatic(pathname, res) {
  const clean = normalize(pathname).replace(/^(\.\.[/\\])+/, '')
  let file = join(dist, clean)
  if (!existsSync(file) || pathname.endsWith('/')) file = join(dist, 'index.html')
  if (!existsSync(file)) file = join(dist, 'index.html')
  if (!existsSync(file)) {
    res.statusCode = 404
    res.end('Build the site first: bun run build')
    return
  }
  const data = await readFile(file)
  res.setHeader('content-type', TYPES[extname(file)] || 'application/octet-stream')
  res.end(data)
}

createServer(async (req, res) => {
  enhance(res)
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
  const pathname = url.pathname
  req.query = Object.fromEntries(url.searchParams)

  try {
    const itemMatch = pathname.match(/^\/api\/links\/([^/]+)$/)
    let target = ROUTES[pathname]
    if (!target && itemMatch) target = '../api/links/[id].js'

    if (target || pathname.startsWith('/api/')) {
      const mod = target ? await import(pathToFileURL(join(root, 'api', target.replace('../api/', ''))).href) : null
      if (!mod?.default) return res.status(404).json({ error: 'Not found.' })
      if (itemMatch) req.query = { ...req.query, id: decodeURIComponent(itemMatch[1]) }
      req.body = await body(req)
      return await mod.default(req, res)
    }

    await serveStatic(pathname, res)
  } catch (error) {
    console.error(error)
    if (!res.writableEnded) {
      res.statusCode = 500
      res.end(JSON.stringify({ error: error.message }))
    }
  }
}).listen(port, '127.0.0.1', () => {
  console.log(`Shelf running at http://127.0.0.1:${port}`)
  console.log(`Database: ${process.env.SUPABASE_URL ? 'configured' : 'MISSING SUPABASE_URL'}`)
})
