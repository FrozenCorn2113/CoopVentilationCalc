import { filterProducts } from '@/lib/affiliate-products'
import { AffiliateLink } from '@/components/AffiliateLink'
import Link from 'next/link'
import { Card } from '@/components/ui/card'

// Inline editorial product list. Each product is a shadcn <Card> wrapper so
// theme tokens flow, but rendered as a horizontal row (copy + CTA only),
// NOT as a uniform grid. Max 3 items. Filters by current page's flock +
// climate axes.
//
// Anti-patterns enforced: no equal-height grid, no badges, no card hover-lift.
// Note: Amazon product images dropped 2026-05-10 — Amazon CDN URLs constructed
// from ASIN don't resolve without PA-API credentials, leading to broken
// thumbnails. Text-only cards until Brett enrolls in PA-API or PA-equivalent.

export function AffiliateProducts({
  flock,
  climate,
  cohort,
  max = 3,
  heading = 'Products that match this setup',
  showHeading = true,
  surface = 'affiliate-products',
  id,
}: {
  flock?: number
  climate?: string
  cohort?: string
  max?: number
  heading?: string
  showHeading?: boolean
  /** Reported on affiliate_click so the two blocks are countable apart. */
  surface?: string
  /** Anchor target, e.g. for the jump link under a calculator result. */
  id?: string
}) {
  // `cohort` is the operator-facing name (used in MDX blog content); maps to
  // the category filter under the hood. Scribe writes `<AffiliateProducts cohort="ventilation-fans" />`
  // in monetizable blog posts; calculator-result pages still use flock+climate.
  const picks = filterProducts({ flockSize: flock, climate, category: cohort }, max)
  if (picks.length === 0) return null

  return (
    <section id={id} className="my-12">
      {showHeading && (
        <h2 className="font-display text-2xl font-medium text-ink mb-6">{heading}</h2>
      )}
      {/* FTC: disclosure sits next to the links, not only in the footer. */}
      <p className="text-sm text-[var(--color-ink-soft)] mb-4">
        Affiliate links: we may earn a commission if you buy, at no cost to you.{' '}
        <Link href="/privacy#affiliate-disclosure" className="underline">Disclosure</Link>
      </p>
      <ul className="space-y-3">
        {picks.map((p) => (
          <li key={p.asin}>
            <Card className="flex flex-row gap-5 items-start p-5 shadow-none">
              <div className="flex-1 min-w-0">
                <p className="text-base text-ink font-medium leading-snug">{p.title}</p>
                <p className="mt-1 text-sm text-charcoal leading-relaxed">{p.why}</p>
                <div className="mt-3 flex flex-col gap-3 text-sm sm:flex-row sm:items-center sm:justify-between">
                  <span className="text-[var(--color-ink-soft)]">{p.price_range}</span>
                  <AffiliateLink
                    asin={p.asin}
                    title={p.title}
                    surface={surface}
                    className="inline-flex min-h-11 w-full items-center justify-center bg-primary px-4 py-3 text-center text-sm font-semibold text-primary-foreground no-underline transition-colors hover:bg-primary/90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary sm:w-auto sm:min-w-48"
                  >
                    View on Amazon →
                  </AffiliateLink>
                </div>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  )
}
