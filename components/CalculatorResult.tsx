'use client'

import * as React from 'react'
import type { BreakdownRow } from '@/lib/formulas'
import type { Source } from '@/lib/sources'

// Result block: verdict + one-line interpretation + breakdown table (NOT a
// stat strip) + sources line. NOT a card. NO eyebrow above the verdict.
//
// On a phone the breakdown starts collapsed (calculator-ux: collapsible on
// mobile, visible on desktop) so the verdict and the products below it sit
// closer together, and a jump link points straight at the products. This
// renders only after a submit, so reading matchMedia in the initial state is
// safe: there is no server render to mismatch.

const LABEL_TONES: Record<'green' | 'amber' | 'red', string> = {
  green: 'text-accent',
  amber: 'text-warn',
  red: 'text-warn',
}

export function CalculatorResult({
  verdict,
  verdictLabel,
  verdictLabelColor,
  interpretation,
  breakdown,
  sources,
  lastReviewed,
  productsHref,
}: {
  verdict: string
  verdictLabel?: string
  verdictLabelColor?: 'green' | 'amber' | 'red'
  interpretation: string
  breakdown: BreakdownRow[]
  sources?: Source[]
  lastReviewed?: string
  /** In-page anchor of the product list shown under the result, if any. */
  productsHref?: string
}) {
  const [mathOpen, setMathOpen] = React.useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
  )

  return (
    <section className="mt-8 border-t border-hairline-soft pt-8">
      <p className="font-display text-5xl md:text-6xl font-medium leading-none tracking-[-0.02em] text-ink">
        {verdict}
      </p>
      {verdictLabel && (
        <p
          className={`mt-2 text-sm font-medium ${
            verdictLabelColor ? LABEL_TONES[verdictLabelColor] : 'text-charcoal'
          }`}
        >
          {verdictLabel}
        </p>
      )}
      <p className="mt-4 text-base text-charcoal leading-relaxed max-w-xl">
        {interpretation}
      </p>

      {productsHref && (
        <a
          href={productsHref}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 bg-[var(--color-accent-deep)] px-5 text-center text-base font-semibold text-[var(--color-paper)] no-underline transition-colors hover:bg-[var(--color-ink)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ink)] sm:w-auto"
        >
          See the vents that fit <span aria-hidden="true">↓</span>
        </a>
      )}

      <details
        open={mathOpen}
        onToggle={(e) => setMathOpen(e.currentTarget.open)}
        className="group mt-8 border-y border-hairline-soft"
      >
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
          Show the math
          <span aria-hidden="true" className="font-display text-xl leading-none text-[var(--color-accent)] transition-transform group-open:rotate-45">
            +
          </span>
        </summary>
        <dl className="divide-y divide-hairline-soft border-t border-hairline-soft">
          {breakdown.map((row) => (
            <div key={row.label} className="flex items-baseline justify-between py-3 gap-6">
              <dt className="text-sm text-stone">{row.label}</dt>
              <dd className="text-sm text-ink font-medium tabular-nums">{row.value}</dd>
            </div>
          ))}
        </dl>
      </details>

      {sources && sources.length > 0 && (
        <p className="mt-6 text-sm text-stone leading-relaxed">
          {lastReviewed && <>Last reviewed: {lastReviewed} · </>}
          Sources:{' '}
          {sources.map((s, i) => (
            <span key={s.url}>
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-ink underline decoration-hairline underline-offset-4 hover:decoration-ink"
              >
                {s.label}
              </a>
              {i < sources.length - 1 ? ' · ' : ''}
            </span>
          ))}
        </p>
      )}
    </section>
  )
}
