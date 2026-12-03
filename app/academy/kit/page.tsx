import type { Metadata } from 'next'
import KitClient from './KitClient'
import { KIT, kitCheckoutState } from '@/lib/academy/kit'

export const dynamic = 'force-dynamic'

const URL = 'https://www.webbes.in/academy/kit'

export const metadata: Metadata = {
  title: 'The Reel Kit: make the "If I built a website today" reel for any business | Webbes Academy',
  description:
    'A Claude skill, a white numbered reel template and 13 ready niches. Type a business, get the hook, 5 automations, the voiceover, the caption and the comment keyword. Founding price ₹299.',
  robots: { index: false, follow: true }, // not listed until launch day
  alternates: { canonical: URL },
  openGraph: {
    type: 'website',
    url: URL,
    title: 'The Reel Kit · Webbes Academy',
    description: 'Make the "If I built a [business] website today" reel for any business, in one evening.',
    siteName: 'Webbes',
    locale: 'en_IN',
    images: [{ url: 'https://www.webbes.in/academy/kit/og.jpg', width: 1200, height: 630, alt: 'Webbes Reel Kit' }],
  },
}

export default function KitPage() {
  const s = kitCheckoutState()
  return <KitClient open={s.open} sdkMode={s.sdkMode} price={KIT.pricePaise / 100} later={KIT.laterPricePaise / 100} />
}
