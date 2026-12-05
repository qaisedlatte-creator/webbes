import Link from 'next/link'

export type Faq = { q: string; a: string }

/** Server-rendered FAQ block written for AI answers (AEO) + matching FAQPage JSON-LD. */
export default function SeoFaq({
  heading,
  intro,
  faqs,
  links,
  dark = false,
}: {
  heading: string
  intro?: string
  faqs: Faq[]
  links?: { href: string; label: string }[]
  dark?: boolean
}) {
  const ink = dark ? '#fff' : '#0a0a0a'
  const soft = dark ? 'rgba(255,255,255,0.68)' : 'rgba(10,10,10,0.7)'
  const rule = dark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)'
  return (
    <section style={{ background: dark ? '#0a0a0a' : '#fff', padding: 'clamp(56px,8vw,96px) clamp(16px,5vw,64px)', borderTop: `1px solid ${rule}` }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
          }),
        }}
      />
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <h2 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 'clamp(1.5rem,3.4vw,2.2rem)', fontWeight: 700, color: ink, letterSpacing: '-0.5px', lineHeight: 1.2, marginBottom: 14 }}>
          {heading}
        </h2>
        {intro && <p style={{ color: soft, lineHeight: 1.75, marginBottom: 28, fontSize: '1rem' }}>{intro}</p>}
        <div>
          {faqs.map(f => (
            <details key={f.q} style={{ borderBottom: `1px solid ${rule}`, padding: '16px 0' }}>
              <summary style={{ cursor: 'pointer', fontWeight: 700, color: ink, fontSize: '1.02rem', lineHeight: 1.45 }}>{f.q}</summary>
              <p style={{ color: soft, lineHeight: 1.75, marginTop: 10, fontSize: '0.97rem' }}>{f.a}</p>
            </details>
          ))}
        </div>
        {links && links.length > 0 && (
          <nav aria-label="Related pages" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 28 }}>
            {links.map(l => (
              <Link key={l.href} href={l.href} style={{ border: `1px solid ${rule}`, padding: '10px 14px', color: dark ? '#fff' : '#137A3E', fontWeight: 600, fontSize: '0.9rem' }}>
                {l.label}
              </Link>
            ))}
          </nav>
        )}
      </div>
    </section>
  )
}
