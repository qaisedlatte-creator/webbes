import type { Metadata } from 'next'
import HomeClient from './HomeClient'
import SeoFaq from '@/components/SeoFaq'

export const metadata: Metadata = {
  title: { absolute: 'Webbes | Web Design & WhatsApp AI Automation Agency in Kochi, Kerala' },
  description:
    'Webbes is a web design and AI automation agency in Kochi, Kerala. Fast business websites, online stores, WhatsApp AI agents and AI receptionists for businesses in Kerala, the UAE and the GCC.',
  alternates: { canonical: 'https://www.webbes.in/' },
}

const FAQS = [
  { q: 'What does Webbes do?', a: 'Webbes is a web design and AI automation agency in Kochi, Kerala. We build business websites and online stores, set up WhatsApp AI agents and AI receptionists that reply to customers instantly, and make businesses easier to find on Google and AI search.' },
  { q: 'Where is Webbes based?', a: 'Webbes is based on Shanmugham Road, Ernakulam, Kochi, Kerala 682011. We work with businesses across Kerala, the UAE and the wider GCC over WhatsApp and Google Meet.' },
  { q: 'What is a WhatsApp AI agent?', a: 'A WhatsApp AI agent is software connected to your business WhatsApp number that reads each customer message, answers questions about prices, timings and availability using your real information, collects the lead details and hands the chat to a person when needed. It replies in seconds, at any hour.' },
  { q: 'What is an AI receptionist?', a: 'An AI receptionist answers enquiries and books appointments for clinics, salons and service businesses on WhatsApp or the website. It checks free slots, confirms the booking and sends reminders, so staff spend less time on the phone.' },
  { q: 'How much does a website from Webbes cost?', a: 'Every project gets a fixed written quote with line items after a free 10-minute call, because the price depends on pages, features like online payments, and who writes the content. Book a call at webbes.in/book.' },
  { q: 'How fast does Webbes reply to enquiries?', a: 'Enquiries sent through webbes.in get an instant confirmation email and a WhatsApp reply within a few hours, usually the same evening.' },
]

export default function HomePage() {
  return (
    <>
      <HomeClient />
      <SeoFaq
        heading="Web design and AI automation agency in Kochi, Kerala"
        intro="Webbes builds websites, online stores and WhatsApp automation for businesses in Kerala, the UAE and the GCC. Quick answers to what people ask us most:"
        faqs={FAQS}
        links={[
          { href: '/web-design-kochi', label: 'Web design in Kochi' },
          { href: '/web-design-kerala', label: 'Web design in Kerala' },
          { href: '/web-design-uae', label: 'Web design for UAE businesses' },
          { href: '/ai-automation', label: 'WhatsApp AI automation' },
          { href: '/book', label: 'Book a 10-minute call' },
        ]}
      />
    </>
  )
}
