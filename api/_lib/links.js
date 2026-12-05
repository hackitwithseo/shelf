/** Turn "krillion.io" into a real https URL, or return null. */
export function normalizeUrl(raw) {
  const value = String(raw ?? '').trim()
  if (!value || /\s/.test(value)) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(value) ? value : `https://${value}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null
    if (!url.hostname.includes('.')) return null
    return url.toString()
  } catch {
    return null
  }
}

export function cleanTags(value) {
  if (!Array.isArray(value)) return []
  return [
    ...new Set(
      value
        .map((tag) => String(tag).trim().toLowerCase().replace(/[^a-z0-9 -]/g, '').slice(0, 24))
        .filter(Boolean),
    ),
  ].slice(0, 8)
}

export function buildPayload(body) {
  const url = normalizeUrl(body?.url)
  if (!url) return { error: 'That URL does not look valid.' }
  const title = String(body?.title ?? '').trim().slice(0, 160) || new URL(url).hostname.replace(/^www\./, '')
  const folder = String(body?.folder ?? '').trim().slice(0, 60) || 'Bookmarks'
  const note = String(body?.note ?? '').trim().slice(0, 240)
  return { url, title, folder, note, tags: cleanTags(body?.tags) }
}

export function makeId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`
}
