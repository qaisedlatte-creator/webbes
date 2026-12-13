import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Pay advance · DNS2 Turf (demo)',
  description: 'Demo: turf booking advance payment page sent by the WhatsApp booking assistant.',
  robots: { index: false, follow: false },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
