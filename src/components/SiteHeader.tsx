import type { ReactNode } from 'react'
import { Download, Lock } from 'lucide-react'

import { BRAND } from '../content'
import { Link, isCurrent, useLocation } from '../lib/router'
import { ButtonLink } from './Button'
import { Container } from './Container'
import { Logo } from './Logo'

/** Slim top bar shared by the shelf and the admin page. */
export function SiteHeader({ actions }: { actions?: ReactNode }) {
  const { path } = useLocation()
  return (
    <header className="border-b border-line">
      <Container size="xl" className="flex h-[68px] items-center justify-between gap-3">
        <Link href="/" aria-label={`${BRAND.name} home`} className="inline-flex h-11 items-center">
          <Logo />
        </Link>
        <div className="flex items-center gap-2">
          {actions}
          <ButtonLink
            href="/export/bookmarks.html"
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
