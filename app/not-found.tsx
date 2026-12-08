import Link from 'next/link'

// Without this file Next served its bare default 404: a white box with no
// way forward on a phone except the logo.
export const metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-5 sm:px-12 py-10 sm:py-16">
      <h1 className="font-display text-4xl sm:text-5xl leading-[1.05] tracking-[-0.02em] text-[var(--color-ink)]">
        Page not found
      </h1>
      <p className="mt-4 text-base text-[var(--color-ink-soft)]">
        That page has moved or never existed.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          href="/#calculator"
          className="inline-flex min-h-12 items-center justify-center bg-[var(--color-ink)] px-6 text-base font-semibold text-[var(--color-paper)] hover:bg-[var(--color-ink-soft)]"
        >
          Open the calculator
        </Link>
        <Link
          href="/blog"
          className="inline-flex min-h-12 items-center justify-center border-2 border-[var(--color-ink)] px-6 text-base font-semibold text-[var(--color-ink)] hover:bg-[var(--color-paper-2)]"
        >
          Browse the guides
        </Link>
      </div>
    </main>
  )
}
