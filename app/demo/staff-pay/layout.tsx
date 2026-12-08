import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Staff Pay Dashboard · Demo · Webbes',
  description: 'Demo: monthly salary + incentive messages to every staff member on WhatsApp.',
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
