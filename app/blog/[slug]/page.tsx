import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { getBlogPost, allBlogPosts } from '@/lib/blog-posts'
import { pageTitle, clampDescription, stripDuplicateTitleHeading } from '@/lib/site'
import { Calculator } from '@/components/Calculator'
import { EmailCapture } from '@/components/EmailCapture'
import { articleNode, breadcrumbNode, faqPageNode, absoluteImageUrl, organizationNode, websiteNode, SITE_ORIGIN } from '@/lib/schema'
import { relatedSlugsFor } from '@/lib/related-guides'

// GitHub-style heading slug so in-page links like #what-is-a-dropping-board
// land on the matching heading. Punctuation drops; spaces become hyphens.
function githubHeadingId(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
}

function reactNodeText(node: ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(reactNodeText).join('')
  if (node && typeof node === 'object' && 'props' in node) {
    const el = node as { props?: { children?: ReactNode } }
    return reactNodeText(el.props?.children)
  }
  return ''
}

export function generateStaticParams() {
  return allBlogPosts.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) return {}
  return {
    title: { absolute: pageTitle(post.seoTitle ?? post.title) },
    description: clampDescription(post.description),
    alternates: { canonical: `/blog/${post.slug}` },
  }
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getBlogPost(slug)
  if (!post) notFound()

  const article = articleNode({
    slug: post.slug,
    title: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: post.dateModified,
    imageUrl: absoluteImageUrl(post.image?.src),
  })
  const breadcrumb = breadcrumbNode(post.slug, post.title)
  // The closing calculator line is body copy after the FAQ. faqPageNode reads
  // through the end of the body, so leaving it in would append that sentence
  // to the last FAQ answer. Strip only that trailing line before parsing.
  const faqSource =
    post.slug === 'winter-ventilation-without-drafts'
      ? post.body.replace(
          /\n+Not sure your coop has enough vent area for winter\?[\s\S]*$/,
          '',
        )
      : post.body
  const faqPage = faqPageNode(faqSource, `${SITE_ORIGIN}/blog/${post.slug}`)
  // The article's author/publisher and isPartOf point at #organization and
  // #website by @id. Those nodes were only ever emitted on the homepage, so a
  // consumer reading this URL in isolation (Rich Results Test, an answer
  // engine fetching one guide) saw dangling references. Emit them here too;
  // same @id, so a consumer that has both pages merges them into one entity.
  const articleGraph = { '@context': 'https://schema.org', '@graph': [organizationNode, websiteNode, article] }
  // Resolve through the live roster so a related entry naming an undeployed
  // post is dropped instead of rendering a link to a 404.
  const related = relatedSlugsFor(post.slug)
    .map((s) => getBlogPost(s))
    .filter((p): p is NonNullable<typeof p> => p !== null)
  const publishedLabel = post.publishedAt
    ? new Date(post.publishedAt + 'T00:00:00Z').toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      })
    : null
  // Title stays the Article headline. A post may carry a separate on-page H1.
  const pageHeading = post.h1 ?? post.title
  const headingIds = new Map<string, number>()
  const headingId = (children: ReactNode) => {
    const base = githubHeadingId(reactNodeText(children)) || 'section'
    const seen = headingIds.get(base) ?? 0
    headingIds.set(base, seen + 1)
    return seen === 0 ? base : `${base}-${seen}`
  }
  const anchorHeadings =
    post.slug === 'droppings-board-guide' || post.slug === 'coop-flooring-options' || post.slug === 'roosting-bar-setup'
      ? {
          h2: ({ node: _node, children, ...props }: { node?: unknown; children?: ReactNode }) => (
            <h2 id={headingId(children)} {...props} className="scroll-mt-24">
              {children}
            </h2>
          ),
          h3: ({ node: _node, children, ...props }: { node?: unknown; children?: ReactNode }) => (
            <h3 id={headingId(children)} {...props} className="scroll-mt-24">
              {children}
            </h3>
          ),
        }
      : {}

  return (
    <main className="mx-auto max-w-3xl px-5 sm:px-12 py-10 sm:py-16">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleGraph) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {faqPage && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPage) }} />
      )}
      <Link href="/blog" className="-my-3 inline-flex min-h-11 items-center text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-ink-soft)] hover:text-[var(--color-accent)]">
        ← Guides
      </Link>
      <article className="mt-6">
        <h1 className="font-display text-4xl sm:text-5xl leading-[1.05] tracking-[-0.02em] text-[var(--color-ink)]">
          {pageHeading}
        </h1>
        <p className="mt-4 text-base text-[var(--color-ink-soft)]">{post.description}</p>
        {publishedLabel && (
          <p className="mt-3 text-sm uppercase tracking-[0.1em] text-[var(--color-ink-soft)]">
            By Coop Ventilation Calculator · Updated {publishedLabel}
          </p>
        )}
        {/* After the dek/byline and before the body, so this sits above the
            post's first H2. id="calculator" is only on Calculator's root.
            Post-result products replace the generic hardware list. */}
        <div className="mt-8 border-2 border-[var(--color-ink)] bg-[var(--color-paper-2)] px-3 py-5 sm:mt-10 sm:px-6 sm:py-6">
          <h2
            id="size-your-coops-ventilation"
            className="font-display text-2xl leading-tight tracking-[-0.02em] text-[var(--color-ink)] sm:text-3xl"
          >
            Size your coop&apos;s ventilation
          </h2>
          <Calculator showRelated={true} className="mt-5" />
        </div>
        <div className="mt-10 prose-styled space-y-5 text-[17px] leading-[1.65] text-[var(--color-ink)] [&_h2]:font-display [&_h2]:text-2xl [&_h2]:sm:text-3xl [&_h2]:mt-10 [&_h2]:mb-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:mt-8 [&_h3]:mb-2 [&_a]:text-[var(--color-accent)] [&_a]:underline [&_strong]:text-[var(--color-ink)] [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:space-y-1 [&_li>a[href^='#']:only-child]:inline-block [&_li>a[href^='#']:only-child]:py-2.5 [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:space-y-1 [&_code]:bg-[var(--color-paper-warm)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-[15px] [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--color-accent)] [&_blockquote]:pl-4 [&_blockquote]:italic [&_th]:border-b-2 [&_th]:border-[var(--color-ink)] [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-semibold [&_td]:border-b [&_td]:border-[var(--color-line)] [&_td]:px-3 [&_td]:py-2 [&_td]:align-top">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              // The page title is the sole <h1>. A leading `#` in a post body that
              // merely restates that title is stripped upstream (stripDuplicateTitleHeading);
              // anything else that arrives as `#` renders one level down so every
              // /blog/* page still has exactly one h1.
              h1: ({ node: _node, ...props }) => <h2 {...props} />,
              ...anchorHeadings,
              // Markdown tables arrive unstyled, so cells butt against each
              // other and column labels read as one run-on word. On a phone the
              // table takes its natural width: value cells stay on one line
              // ("259 sq in", not "259 sq / in"), the first column wraps, and a
              // table wider than the screen scrolls inside its own box with a
              // shadow at the edge that still has columns hidden behind it.
              table: ({ node: _node, ...props }) => (
                <div className="table-scroll -mx-5 overflow-x-auto px-5 sm:mx-0 sm:px-0" tabIndex={0} role="region" aria-label="Table">
                  <table className="w-full border-collapse text-[15px] [&_td:not(:first-child)]:whitespace-nowrap [&_th:not(:first-child)]:whitespace-nowrap [&_td:first-child]:min-w-[8.5rem]" {...props} />
                </div>
              ),
              // This guide's opening callout is a blockquote. The shared prose
              // styles treat blockquote as an italic quotation. Render this one
              // as a bordered box in the site's ink / paper palette instead.
              ...(post.slug === 'winter-ventilation-without-drafts'
                ? {
                    blockquote: ({ node: _node, children }: { node?: unknown; children?: React.ReactNode }) => (
                      <aside className="border-2 border-[var(--color-ink)] bg-[var(--color-paper-2)] px-5 py-4 space-y-3">
                        {children}
                      </aside>
                    ),
                  }
                : {}),
            }}
          >
            {stripDuplicateTitleHeading(post.body, pageHeading)}
          </ReactMarkdown>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mt-16 border-t-2 border-[var(--color-ink)] pt-10">
          <h2 className="font-display text-2xl mb-5">Read next</h2>
          <ul className="space-y-4">
            {related.map((r) => (
              <li key={r.slug}>
                <Link
                  href={`/blog/${r.slug}`}
                  className="group block"
                >
                  <span className="font-display text-lg text-[var(--color-ink)] underline decoration-[var(--color-accent)] underline-offset-4 group-hover:text-[var(--color-accent)]">
                    {r.title}
                  </span>
                  <span className="mt-1 block text-sm leading-snug text-[var(--color-ink-soft)]">
                    {r.description}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mt-16 poster-card p-7">
        <h2 className="font-display text-2xl mb-2">Get the next guide when it lands</h2>
        <p className="text-sm text-[var(--color-ink-soft)] mb-4 max-w-md">
          One short note when a new ventilation guide or calculator drops. No marketing.
        </p>
        <EmailCapture />
      </section>
    </main>
  )
}
