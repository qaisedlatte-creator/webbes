import type { Metadata } from 'next'
import KitClient from './KitClient'
import { COURSES, COMMUNITY_PRICE_PER_MONTH, FOUNDING_SEATS, kitCheckoutState, seatsLeft } from '@/lib/academy/kit'

export const dynamic = 'force-dynamic'

const URL = 'https://www.webbes.in/academy/kit'

export const metadata: Metadata = {
  title: 'Webbes Academy courses: Websites ₹199, AI video ₹399, AI automation ₹1,999',
  description:
    'Three courses from Webbes: websites that don’t look like AI slop (₹99 for the first 50, then ₹199), AI video with the Reel Kit (₹399) and AI automation (₹1,999). The first 50 buyers get the Academy community free.',
  robots: { index: false, follow: true }, // not listed until launch day
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'Webbes Academy courses',
    description: 'Websites ₹199 (₹99 for the first 50) · AI video ₹399 · AI automation ₹1,999. First 50 buyers get the community free.',
    siteName: 'Webbes',
    locale: 'en_IN',
    images: [{ url: 'https://www.webbes.in/academy/kit/og.jpg', width: 1200, height: 630, alt: 'Webbes Academy courses' }],
  },
}

export default async function KitPage() {
  const s = kitCheckoutState()
  const left = await seatsLeft()
  const courses = Object.values(COURSES).map((c) => ({
    id: c.id,
    anchor: c.anchor,
    price: c.pricePaise / 100,
    now: (left > 0 && c.foundingPricePaise ? c.foundingPricePaise : c.pricePaise) / 100,
  }))
  return <KitClient open={s.open} sdkMode={s.sdkMode} courses={courses} seatsLeft={left} seatsTotal={FOUNDING_SEATS} community={COMMUNITY_PRICE_PER_MONTH} />
}
