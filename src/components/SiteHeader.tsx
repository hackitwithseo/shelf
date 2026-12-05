import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Download, Lock, Moon, Sun } from 'lucide-react'

import { BRAND } from '../content'
import { Link, isCurrent, useLocation } from '../lib/router'
import { ButtonLink } from './Button'
import { Container } from './Container'
import { Logo } from './Logo'

/** Slim top bar shared by the shelf and the admin page. */
function useTheme() {
  const [dark, setDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false
    const stored = window.localStorage.getItem('shelf-theme')
    if (stored === 'dark') return true
    if (stored === 'light') return false
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    window.localStorage.setItem('shelf-theme', dark ? 'dark' : 'light')
    const meta = document.querySelector('meta[name="color-scheme"]')
    if (meta) meta.setAttribute('content', dark ? 'dark' : 'light')
  }, [dark])
  return [dark, setDark] as const
}

export function SiteHeader({ actions }: { actions?: ReactNode }) {
  const { path } = useLocation()
  const [dark, setDark] = useTheme()
  return (
    <header className="border-b border-line">
      <Container size="xl" className="flex h-[68px] items-center justify-between gap-3">
        <Link href="/" aria-label={`${BRAND.name} home`} className="inline-flex h-11 items-center">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            onClick={() => setDark((d) => !d)}
            className="inline-flex size-9 items-center justify-center rounded-sm text-ink transition-colors hover:bg-chip"
          >
            {dark ? <Sun aria-hidden className="size-4" /> : <Moon aria-hidden className="size-4" />}
          </button>
          {actions}
          <ButtonLink
            href="/api/export"
            target="_blank"
            rel="noopener"
            download
            variant="outline"
            size="sm"
            icon={<Download aria-hidden className="size-4" />}
            className="hidden sm:inline-flex"
          >
            Download .html
          </ButtonLink>
          {!isCurrent('/admin', path, { exact: true }) && (
            <ButtonLink href="/admin" variant="soft" size="sm" icon={<Lock aria-hidden className="size-4" />}>
              Admin
            </ButtonLink>
          )}
        </div>
      </Container>
    </header>
  )
}