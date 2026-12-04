import type { Metadata } from 'next'
import ContactClient from './ContactClient'

export const metadata: Metadata = {
  title: 'Contact Webbes | Web Design & WhatsApp Automation, Kochi',
  description:
    'Tell Webbes what you need: a website, an online store, WhatsApp automation or an AI receptionist. Instant confirmation email, reply on WhatsApp within hours.',
  alternates: { canonical: 'https://www.webbes.in/contact' },
  openGraph: {
    title: 'Contact Webbes',
    description: 'Send an enquiry or book a free 10-minute call with Webbes, Kochi.',
    url: 'https://www.webbes.in/contact',
  },
}

export default function ContactPage() {
  return <ContactClient />
}
