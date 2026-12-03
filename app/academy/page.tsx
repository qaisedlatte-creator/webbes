import type { Metadata } from 'next'
import AcademyClient from './AcademyClient'
import { FAQS, TRACKS } from './content'

const URL = 'https://www.webbes.in/academy'
const TITLE = 'Webbes Academy: Learn Websites, AI Video & Automation | Kochi, Kerala'
const DESC =
  'Learn to build websites that don’t look like AI slop, AI videos and AI automations, then land your first paying client. From Webbes, a web design and AI automation studio in Kochi. Join the Batch 1 waitlist.'

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  keywords: [
    'web design course Kerala',
    'learn web design Kochi',
    'AI automation course India',
    'AI video course',
    'freelancing course Kerala',
    'Webbes Academy',
  ],
  robots: { index: true, follow: true },
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'Webbes Academy: websites, AI video & automation',
    description: 'Learn the skills, then get your first paying client. Batch 1 opens Sun 13 Dec, 7 PM IST. Join the waitlist.',
    siteName: 'Webbes',
    locale: 'en_IN',
    images: [{ url: 'https://www.webbes.in/academy/og.png', width: 1200, height: 630, alt: 'Webbes Academy' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Webbes Academy',
    description: 'Learn websites, AI video and automation. Then get your first paying client.',
    images: ['https://www.webbes.in/academy/og.png'],
  },
}

const jsonLd = [
  {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    '@id': 'https://www.webbes.in/academy#org',
    name: 'Webbes Academy',
    url: URL,
    logo: 'https://www.webbes.in/academy/logo.svg',
    description: DESC,
    parentOrganization: { '@type': 'Organization', name: 'Webbes', url: 'https://www.webbes.in' },
    address: { '@type': 'PostalAddress', addressLocality: 'Kochi', addressRegion: 'Kerala', addressCountry: 'IN' },
    sameAs: ['https://instagram.com/webbes.academy'],
  },
  ...TRACKS.map((t) => ({
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: `Webbes Academy: ${t.title}`,
    description: t.desc,
    inLanguage: 'en',
    provider: { '@type': 'EducationalOrganization', name: 'Webbes Academy', sameAs: URL },
  })),
  {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  },
]

export default function AcademyPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AcademyClient />
    </>
  )
}
