const esc = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

/** A Netscape bookmark file, grouped by folder, importable by every browser. */
export function buildBookmarkFile(items) {
  const now = Math.floor(Date.now() / 1000)
  const folders = new Map()
  for (const item of items) {
    const name = item.folder?.trim() || 'Bookmarks'
    if (!folders.has(name)) folders.set(name, [])
    folders.get(name).push(item)
  }

  const lines = [
    '<!DOCTYPE NETSCAPE-Bookmark-file-1>',
    '<!-- This is an automatically generated file.',
    '     It will be read and overwritten.',
    '     DO NOT EDIT! -->',
    '<META HTTP-EQUIV="Content-Type" CONTENT="text/html; charset=UTF-8">',
    '<TITLE>Bookmarks</TITLE>',
    '<H1>Bookmarks</H1>',
    '<DL><p>',
    `    <DT><H3 ADD_DATE="${now}" LAST_MODIFIED="${now}" PERSONAL_TOOLBAR_FOLDER="true">Bookmarks bar</H3>`,
    '    <DL><p>',
  ]

  for (const [name, group] of folders) {
    lines.push(`        <DT><H3 ADD_DATE="${now}" LAST_MODIFIED="${now}">${esc(name)}</H3>`)
    lines.push('        <DL><p>')
    for (const item of group) {
      const added = Math.floor(new Date(item.savedAt || Date.now()).getTime() / 1000) || now
      lines.push(`            <DT><A HREF="${esc(item.url)}" ADD_DATE="${added}">${esc(item.title)}</A>`)
      if (item.note) lines.push(`            <DD>${esc(item.note)}`)
    }
    lines.push('        </DL><p>')
  }

  lines.push('    </DL><p>', '</DL><p>', '')
  return lines.join('\n')
}
