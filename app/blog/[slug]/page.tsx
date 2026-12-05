import type { Metadata } from 'next'
import Link from 'next/link'
import DemoPickerButton from '@/components/DemoPicker'
import { notFound } from 'next/navigation'
import { BLOG_POSTS, getPost, getRelatedPosts } from '@/lib/blog/posts'
import SeoFaq from '@/components/SeoFaq'

export function generateStaticParams() {
  return BLOG_POSTS.map((p) => ({ slug: p.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) return { title: 'Not found | Webbes' }
  return {
    title: `${post.title} | Webbes Blog`,
    description: post.description,
    robots: { index: true, follow: true },
    alternates: { canonical: `https://www.webbes.in/blog/${post.slug}` },
    openGraph: {
      type: 'article',
      url: `https://www.webbes.in/blog/${post.slug}`,
      title: post.title,
      description: post.description,
      siteName: 'Webbes',
      publishedTime: post.date,
      modifiedTime: post.updated || post.date,
      images: ['/og.png'],
    },
  }
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
}

// Paragraph text may contain [label](/path) links; render them as real links.
function Inline({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\))/g)
  return (
    <>
      {parts.map((part, i) => {
        const m = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
        if (!m) return <span key={i}>{part}</span>
        const style = { color: '#5fd58f', textDecoration: 'underline' }
        return /^https?:/.test(m[2]) ? (
          <a key={i} href={m[2]} target="_blank" rel="noopener" style={style}>{m[1]}</a>
        ) : (
          <Link key={i} href={m[2]} style={style}>{m[1]}</Link>
        )
      })}
    </>
  )
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const post = getPost(slug)
  if (!post) notFound()

  const related = getRelatedPosts(post)
  const url = `https://www.webbes.in/blog/${post.slug}`

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              '@context': 'https://schema.org',
              '@type': 'Article',
              headline: post.title,
              description: post.description,
              datePublished: post.date,
              dateModified: post.updated || post.date,
              keywords: post.keyword,
              image: 'https://www.webbes.in/og.png',
              author: { '@type': 'Organization', name: 'Webbes', url: 'https://www.webbes.in' },
              publisher: { '@type': 'Organization', name: 'Webbes', logo: { '@type': 'ImageObject', url: 'https://www.webbes.in/logo.png' } },
              mainEntityOfPage: url,
            },
            {
              '@context': 'https://schema.org',
              '@type': 'BreadcrumbList',
              itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.webbes.in/' },
                { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://www.webbes.in/blog' },
                { '@type': 'ListItem', position: 3, name: post.title, item: url },
              ],
            },
          ]),
        }}
      />

      <article style={{ background: '#0a0a0a', padding: 'clamp(130px,15vw,180px) clamp(20px,5vw,64px) clamp(80px,10vw,120px)' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
          <nav aria-label="Breadcrumb" style={{ fontSize: '13px', color: 'rgba(255,255,255,0.45)' }}>
            <Link href="/" style={{ color: 'rgba(255,255,255,0.6)' }}>Home</Link> / <Link href="/blog" style={{ color: 'rgba(255,255,255,0.6)' }}>Blog</Link>
          </nav>

          <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.45)', marginTop: 24, marginBottom: 12, letterSpacing: '0.05em' }}>
            {formatDate(post.date)} · {post.readMinutes} min read
          </p>
          <h1 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 'clamp(1.8rem, 4vw, 2.6rem)', fontWeight: 500, color: '#fff', letterSpacing: '-1px', lineHeight: 1.15, marginBottom: 36 }}>
            {post.title}
          </h1>

          <div style={{ fontSize: '15.5px', lineHeight: 1.85, color: 'rgba(255,255,255,0.75)' }}>
            {post.intro.map((p, i) => (
              <p key={`intro-${i}`} style={{ marginBottom: 20 }}>
                <Inline text={p} />
              </p>
            ))}

            {post.sections.map((section, si) => (
              <div key={`section-${si}`}>
                {section.heading && (
                  <h2 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: '1.3rem', fontWeight: 500, color: '#fff', marginTop: 40, marginBottom: 16, letterSpacing: '-0.3px' }}>
                    {section.heading}
                  </h2>
                )}
                {section.paragraphs.map((p, pi) => (
                  <p key={`p-${si}-${pi}`} style={{ marginBottom: 20 }}>
                    <Inline text={p} />
                  </p>
                ))}
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-16 p-8" style={{ background: 'rgba(31,178,89,0.08)', border: '1px solid rgba(31,178,89,0.3)' }}>
            <p style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: '1.15rem', fontWeight: 700, color: '#fff', marginBottom: 10 }}>
              Want this for your business?
            </p>
            <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.6)', marginBottom: 20, lineHeight: 1.6 }}>
              Book a free 10-minute call, or try the live AI automation demo first. No signup needed.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/book" className="inline-flex items-center text-sm font-semibold px-6 py-3 rounded-full" style={{ background: '#1FB259', color: '#0a0a0a', fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif" }}>
                Book a 10-minute call →
              </Link>
              <DemoPickerButton
                className="inline-flex items-center gap-2 text-sm font-semibold px-6 py-3 rounded-full border border-white/25 text-white"
                style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif" }}
              >
                Try the live demo
              </DemoPickerButton>
            </div>
          </div>

          {/* Related posts */}
          {related.length > 0 && (
            <div className="mt-14 pt-10" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
              <p style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.45)', marginBottom: 20 }}>
                Related reading
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {related.map((r) => (
                  <Link key={r.slug} href={`/blog/${r.slug}`} className="block p-5 border" style={{ borderColor: 'rgba(255,255,255,0.09)', background: 'rgba(255,255,255,0.02)' }}>
                    <p style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: '0.92rem', fontWeight: 700, color: '#fff', lineHeight: 1.35 }}>{r.title}</p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
      {post.faq && post.faq.length > 0 && (
        <SeoFaq
          dark
          heading={`Questions about ${post.keyword || post.title}`}
          faqs={post.faq}
          links={[
            { href: '/book', label: 'Book a 10-minute call' },
            { href: '/web-design-kochi', label: 'Web design in Kochi' },
            { href: '/ai-automation', label: 'WhatsApp AI automation' },
          ]}
        />
      )}
    </>
  )
}
