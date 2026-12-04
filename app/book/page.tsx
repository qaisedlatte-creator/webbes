import type { Metadata } from 'next'
import BookClient from './BookClient'

export const metadata: Metadata = {
  title: 'Book a Free 10-Minute Call | Webbes',
  description:
    'Pick a time for a free 10-minute Google Meet with Webbes. Websites, WhatsApp automation and AI receptionists for businesses in Kerala, the UAE and the GCC.',
  alternates: { canonical: 'https://www.webbes.in/book' },
  openGraph: {
    title: 'Book a free 10-minute call with Webbes',
    description: 'Pick a slot. Get a confirmation email. Qais sends the Meet link on WhatsApp.',
    url: 'https://www.webbes.in/book',
  },
}

export default function BookPage() {
  return <BookClient />
}
