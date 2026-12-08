import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Morning Group Broadcast · Demo · Webbes',
  description: 'Demo: one morning message to 60+ WhatsApp groups, with a sent/failed panel.',
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
