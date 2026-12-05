import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'

import type { LinkItem } from '../content'
import { domainOf } from '../content'
import { Tag } from './Chip'

/** One saved link. The whole card opens the site in a new tab. */
export function LinkCard({ item }: { item: LinkItem }) {
  const domain = domainOf(item.url)
  const initial = (item.title || domain).trim().charAt(0).toUpperCase()
  const favicon = `https://www.google.com/s2/favicons?sz=64&domain=${encodeURIComponent(domain)}`
  const [iconFailed, setIconFailed] = useState(false)

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex h-full flex-col gap-3 rounded-xl bg-panel p-5 shadow-[inset_0_0_0_1px_var(--color-line)] transition-[box-shadow,transform] duration-(--duration-base) ease-out-soft hover:-translate-y-0.5 hover:shadow-[inset_0_0_0_1px_var(--color-line-2),0_14px_30px_-18px_rgb(30_30_15/0.3)] focus-visible:-translate-y-0.5"
    >
      <div className="flex items-start gap-3">
        <span aria-hidden className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-md bg-chip text-[17px] font-semibold text-ink-2">
          {iconFailed ? (
            initial
          ) : (
            <img
              src={favicon}
              alt=""
              loading="lazy"
              className="size-7"
              onError={() => setIconFailed(true)}
            />
          )}
        </span>
        <span className="min-w-0">
          <span className="block text-[15.5px] leading-[1.3] font-medium tracking-[-0.015em] text-ink">{item.title}</span>
          <span className="mt-0.5 block truncate text-[13px] text-subtle">{domain}</span>
        </span>
        <ArrowUpRight
          aria-hidden
          className="ml-auto size-4 shrink-0 text-subtle opacity-0 transition-opacity duration-(--duration-fast) group-hover:opacity-100 group-focus-visible:opacity-100"
        />
      </div>

      {item.note && <p className="line-clamp-2 text-[14px] leading-[1.45] text-muted">{item.note}</p>}

      <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
        {item.tags.slice(0, 3).map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
        <span className="ml-auto text-[12.5px] text-subtle">{item.folder}</span>
      </div>
    </a>
  )
}