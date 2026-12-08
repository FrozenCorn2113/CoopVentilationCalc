'use client'

import * as React from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import type { site } from '@/lib/site'

// Phone menu. Below md the header nav is hidden, so without this a phone
// visitor had no way to reach the guides or the FAQ from the top of a page.
// Closes on a link tap (most links are same-page anchors, so no route change
// would close it), on Escape, and on a tap outside the header.
export function MobileNav({ items }: { items: typeof site.nav }) {
  const [open, setOpen] = React.useState(false)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const buttonRef = React.useRef<HTMLButtonElement>(null)

  React.useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    function onPointer(e: PointerEvent) {
      const header = rootRef.current?.closest('header')
      if (header && !header.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  return (
    <div ref={rootRef} className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setOpen((v) => !v)}
        className="-mr-2 inline-flex size-11 items-center justify-center text-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink)]"
      >
        {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
      </button>
      <nav
        id="mobile-nav"
        aria-label="Main"
        hidden={!open}
        className="absolute inset-x-0 top-full border-b-2 border-[var(--color-ink)] bg-[var(--color-paper)] shadow-[0_8px_16px_rgba(26,27,23,0.12)]"
      >
        <ul className="mx-auto max-w-[1320px] px-5 py-2">
          {items.map((item) => (
            <li key={item.href} className="border-b border-[var(--color-line)] last:border-b-0">
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex min-h-12 items-center text-[15px] font-semibold uppercase tracking-[0.08em] text-[var(--color-ink)]"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
