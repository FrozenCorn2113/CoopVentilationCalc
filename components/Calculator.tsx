'use client'

import * as React from 'react'
import {
  calculateResult,
  defaultLoadingCopy,
  type CalculatorInputs as Inputs,
  type CalculatorResultData,
} from '@/lib/formulas'
import { sources, lastReviewed } from '@/lib/sources'
import { CalculatorInputs } from './CalculatorInputs'
import { CalculatorLoadingState } from './CalculatorLoadingState'
import { CalculatorResult } from './CalculatorResult'
import { RelatedProducts } from './RelatedProducts'
import { isInternalTraffic } from '@/lib/internal-traffic'
import { Card, CardContent } from '@/components/ui/card'

// Stateful shell. Owns inputs, loading, result. Implements the
// calculator-ux skill mandatory pattern:
//   1. fake 1500-2200ms loading delay between submit and reveal
//   2. verdict + interpretation + breakdown + sources result structure
//   3. post-result affiliate surface (RelatedProducts), never before
//
// Wrapped in shadcn <Card> so theme tokens (border, background) flow from
// app/globals.css. The post-result surface (RelatedProducts) renders OUTSIDE
// the card, in editorial-list form, per affiliate-surface rules.

const PRODUCTS_ID = 'vents-that-fit'

type PosthogLike = {
  capture: (event: string, properties?: Record<string, unknown>) => void
}

export function Calculator({
  showRelated = true,
  loadingCopy = defaultLoadingCopy,
  className,
}: {
  showRelated?: boolean
  loadingCopy?: string[]
  className?: string
}) {
  const [loading, setLoading] = React.useState(false)
  const [result, setResult] = React.useState<CalculatorResultData | null>(null)
  const [submittedInputs, setSubmittedInputs] = React.useState<Inputs | null>(null)
  const resultRef = React.useRef<HTMLDivElement>(null)

  // On a phone the result lands below the button, often under the fold. Bring
  // the verdict to the top of the screen and move focus there so a screen
  // reader announces it. Skipped when the verdict already sits high on screen.
  React.useEffect(() => {
    const el = resultRef.current
    if (!result || !el) return
    const top = el.getBoundingClientRect().top
    if (top < 0 || top > window.innerHeight * 0.4) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
    }
    el.focus({ preventScroll: true })
  }, [result])

  // The post-result product panel takes 93% of this site's affiliate clicks and
  // has no denominator: pageviews are not submissions, so nothing could say
  // whether a change moved the panel's rate or just its traffic. One event fixes
  // that for the next read. The same payload goes to GA4. Built before the
  // PostHog guard so GA4 still fires when PostHog is blocked, slow, or not
  // loaded — same split as affiliate_click.
  function reportSubmit(inputs: Inputs) {
    const properties =
      typeof window === 'undefined'
        ? undefined
        : {
            flock_size: inputs.flockSize,
            climate_zone: inputs.climateZone,
            floor_sq_ft: inputs.floorSqFt,
            page_path: window.location.pathname,
            internal: isInternalTraffic(),
          }

    try {
      if (typeof window !== 'undefined' && properties) {
        window.gtag?.('event', 'calculator_submit', properties)
      }
    } catch {
      // Analytics must never cost a result.
    }

    try {
      const ph = (window as unknown as { posthog?: PosthogLike }).posthog
      if (!ph || typeof ph.capture !== 'function' || !properties) return
      ph.capture('calculator_submit', properties)
    } catch {
      // Analytics must never cost a result.
    }
  }

  // Once per completed calculation, when the result is committed — not on
  // keystroke. floorSqFt is the coop floor area the form collects.
  function reportResultViewed(inputs: Inputs) {
    try {
      if (typeof window === 'undefined') return
      window.gtag?.('event', 'calculator_result_viewed', {
        flock_size: Number(inputs.flockSize),
        coop_sqft: Number(inputs.floorSqFt),
      })
    } catch {
      // Analytics must never cost a result.
    }
  }

  async function handleSubmit(inputs: Inputs) {
    reportSubmit(inputs)
    setSubmittedInputs(inputs)
    setResult(null)
    setLoading(true)
    const delay = 1500 + Math.random() * 700 // 1500-2200ms
    await new Promise((r) => setTimeout(r, delay))
    setResult(calculateResult(inputs))
    setLoading(false)
    reportResultViewed(inputs)
  }

  return (
    <section id="calculator" className={className}>
      <Card>
        <CardContent>
          <CalculatorInputs onSubmit={handleSubmit} disabled={loading} />
          {loading && <CalculatorLoadingState copy={loadingCopy} />}
          {result && submittedInputs && (
            <div ref={resultRef} tabIndex={-1} className="scroll-mt-4 outline-none">
              <CalculatorResult
                verdict={result.verdict}
                verdictLabel={result.verdictLabel}
                verdictLabelColor={result.verdictLabelColor}
                interpretation={result.interpretation}
                breakdown={result.breakdown}
                sources={sources}
                lastReviewed={lastReviewed}
                productsHref={showRelated ? `#${PRODUCTS_ID}` : undefined}
              />
            </div>
          )}
        </CardContent>
      </Card>
      {result && submittedInputs && showRelated && (
        <RelatedProducts inputs={submittedInputs} max={3} id={PRODUCTS_ID} />
      )}
    </section>
  )
}
