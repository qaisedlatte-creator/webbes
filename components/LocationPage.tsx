import Link from 'next/link'
import type { Metadata } from 'next'
import SeoFaq from '@/components/SeoFaq'
import LeadForm from '@/components/LeadForm'
import { getLocation, type Location } from '@/lib/locations'

const BASE = 'https://www.webbes.in'

export function locationMetadata(slug: string): Metadata {
  const l = getLocation(slug)!
  return {
    title: { absolute: l.title },
    description: l.description,
    alternates: { canonical: `${BASE}/${l.slug}` },
    openGraph: { title: l.title, description: l.description, url: `${BASE}/${l.slug}`, type: 'website' },
  }
}

export default function LocationPage({ slug }: { slug: string }) {
  const l = getLocation(slug) as Location
  const others = ['web-design-kochi', 'web-design-kerala', 'web-design-uae'].filter(s => s !== slug)
  const jsonld = [
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: `Web design and WhatsApp automation in ${l.place}`,
      serviceType: 'Website design and development',
      provider: { '@id': `${BASE}/#localbusiness` },
      areaServed: l.areaServed.map(a => ({ '@type': a.type, name: a.name })),
      url: `${BASE}/${l.slug}`,
      description: l.description,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE}/` },
        { '@type': 'ListItem', position: 2, name: l.h1, item: `${BASE}/${l.slug}` },
      ],
    },
  ]
  return (
    <main style={{ background: '#fff', color: '#0a0a0a' }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonld) }} />
      <section style={{ padding: 'clamp(104px,14vw,150px) clamp(16px,5vw,64px) clamp(40px,6vw,64px)' }}>
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <nav aria-label="Breadcrumb" style={{ fontSize: 13, color: '#666', marginBottom: 18 }}>
            <Link href="/" style={{ color: '#137A3E' }}>Home</Link> / <span>{l.h1}</span>
          </nav>
          <h1 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 'clamp(2rem,5.5vw,3.4rem)', fontWeight: 700, letterSpacing: '-1px', lineHeight: 1.08, marginBottom: 18 }}>{l.h1}</h1>
          <p style={{ fontSize: '1.08rem', lineHeight: 1.75, color: 'rgba(10,10,10,0.72)', marginBottom: 26 }}>{l.lead}</p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <Link href="/book" style={{ background: '#1FB259', color: '#0a0a0a', fontWeight: 700, padding: '13px 24px', borderRadius: 100 }}>Book a free 10-minute call</Link>
            <Link href="/portfolio" style={{ border: '1.5px solid rgba(0,0,0,0.18)', fontWeight: 600, padding: '13px 24px', borderRadius: 100 }}>See websites we built</Link>
          </div>
        </div>
      </section>
      <section style={{ padding: '0 clamp(16px,5vw,64px) clamp(40px,6vw,64px)' }}>
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          {l.sections.map(s => (
            <div key={s.h} style={{ marginTop: 36 }}>
              <h2 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 'clamp(1.35rem,3vw,1.8rem)', fontWeight: 700, marginBottom: 12 }}>{s.h}</h2>
              {s.p.map((p, i) => (
                <p key={i} style={{ lineHeight: 1.8, color: 'rgba(10,10,10,0.75)', marginBottom: 14 }}>{p}</p>
              ))}
            </div>
          ))}
          <div style={{ marginTop: 36 }}>
            <h2 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 'clamp(1.35rem,3vw,1.8rem)', fontWeight: 700, marginBottom: 12 }}>Services</h2>
            <ul style={{ lineHeight: 2, paddingLeft: 18, listStyle: 'square' }}>
              <li><Link href="/services" style={{ color: '#137A3E', fontWeight: 600 }}>Website design and development</Link></li>
              <li><Link href="/ai-automation" style={{ color: '#137A3E', fontWeight: 600 }}>WhatsApp AI agent and AI receptionist</Link></li>
              <li><Link href="/portfolio" style={{ color: '#137A3E', fontWeight: 600 }}>Portfolio of client websites</Link></li>
              <li><Link href="/blog" style={{ color: '#137A3E', fontWeight: 600 }}>Guides on websites and automation</Link></li>
            </ul>
          </div>
        </div>
      </section>
      <SeoFaq
        heading={`Questions about web design in ${l.place}`}
        faqs={l.faqs}
        links={others.map(s => ({ href: `/${s}`, label: getLocation(s)!.h1 }))}
      />
      <section style={{ background: '#f6f7f6', padding: 'clamp(56px,8vw,96px) clamp(16px,5vw,64px)' }}>
        <div style={{ maxWidth: 620, margin: '0 auto' }}>
          <h2 style={{ fontFamily: "var(--font-inter), 'Helvetica Neue', Arial, sans-serif", fontSize: 'clamp(1.5rem,3.4vw,2.2rem)', fontWeight: 700, marginBottom: 10 }}>Tell us about your business</h2>
          <p style={{ color: 'rgba(10,10,10,0.65)', marginBottom: 26, lineHeight: 1.7 }}>You get an instant confirmation email and a reply on WhatsApp within a few hours.</p>
          <LeadForm source={l.slug} />
        </div>
      </section>
    </main>
  )
}
