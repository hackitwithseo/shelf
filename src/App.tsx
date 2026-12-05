import { lazy, Suspense, useEffect } from 'react'

import { BRAND } from './content'
import { LibraryProvider } from './lib/library'
import { ToastProvider } from './components/Toast'
import { match, useLocation } from './lib/router'
import { Shelf } from './pages/Shelf'

const Admin = lazy(() => import('./pages/Admin').then((m) => ({ default: m.Admin })))

const routes = [
  { path: '/', title: '', render: () => <Shelf /> },
  { path: '/admin', title: 'Admin', render: () => <Admin /> },
]

export function App() {
  const { path } = useLocation()
  const hit = routes.find((r) => match(r.path, path))

  useEffect(() => {
    document.title = hit?.title ? `${hit.title} | ${BRAND.name}` : `${BRAND.name} — ${BRAND.tagline}`
  }, [hit, path])

  return (
    <ToastProvider>
      <LibraryProvider>
        <Suspense fallback={<div className="min-h-screen bg-paper" />}>{hit ? hit.render() : <Shelf />}</Suspense>
      </LibraryProvider>
    </ToastProvider>
  )
}
