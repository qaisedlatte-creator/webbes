import type { Metadata } from 'next'
import Link from 'next/link'
import { BLOG_POSTS } from '@/lib/blog/posts'
import { STATIC_GUIDES } from '@/lib/blog/static-guides'

export const metadata: Metadata = {
  title: 'Blog: Web Design, WhatsApp Automation & AI Guides for Kerala and UAE Businesses | Webbes',
  description: 'Practical guides on websites, WhatsApp automation, AI receptionists and getting found on Google, for businesses in Kerala, the UAE and the GCC. New posts every day.',
  robots: { index: true, follow: true },
  alternates: { canonical: 'https://www.webbes.in/blog' },
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
}

export default function BlogIndexPage() {
  const posts = [...BLOG_POSTS].sort((a, b) => (a.date < b.date ? 1 : -1))

  return (
    <section style={{ background: '#0a0a0a', padding: 'clamp(130px,15vw,180px) clamp(20px,5vw,64px) clamp(80px,10vw,120px)', minHeight: '100vh' }}>
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        <p style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: '0.62rem', fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.35)', marginBottom: 16 }}>
          Webbes Blog
        </p>
        <h1 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 'clamp(2rem, 4.5vw, 3rem)', fontWeight: 700, color: '#fff', letterSpacing: '-1px', marginBottom: 48 }}>
          Web design and AI automation guides.
        </h1>

        <div className="space-y-3">
          {posts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="block rounded-2xl p-6 border transition-colors"
              style={{ borderColor: 'rgba(255,255,255,0.09)', background: 'rgba(255,255,255,0.02)' }}
            >
              <p style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', marginBottom: 8, letterSpacing: '0.05em' }}>
                {formatDate(post.date)} · {post.readMinutes} min read
              </p>
              <h2 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: '1.15rem', fontWeight: 700, color: '#fff', marginBottom: 8, lineHeight: 1.3 }}>
                {post.title}
              </h2>
              <p style={{ fontSize: '13.5px', color: 'rgba(255,255,255,0.45)', lineHeight: 1.6 }}>{post.description}</p>
            </Link>
          ))}
          <h2 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: '1rem', fontWeight: 700, color: 'rgba(255,255,255,0.6)', marginTop: 48, marginBottom: 14 }}>More guides</h2>
          <ul style={{ listStyle: 'none', padding: 0 }}>
            {STATIC_GUIDES.map((g) => (
              <li key={g.slug} style={{ borderBottom: '1px solid rgba(255,255,255,0.08)', padding: '12px 0' }}>
                <a href={`/blog/${g.slug}`} style={{ color: '#fff', fontWeight: 600 }}>{g.title}</a>
              </li>
            ))}
          </ul>

        </div>
      </div>
    </section>
  )
}
