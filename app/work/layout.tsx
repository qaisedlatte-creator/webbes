import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Our Work: Client Websites & Automation Projects | Webbes',
  description: 'Websites and automation Webbes built for businesses in Kerala and the UAE, including Al Hilal Print, Pearl Imperial International, Hearthy India and Hotel Grand Blue Star.',
  alternates: { canonical: 'https://www.webbes.in/work' },
  openGraph: { title: 'Our Work: Client Websites & Automation Projects | Webbes', description: 'Websites and automation Webbes built for businesses in Kerala and the UAE, including Al Hilal Print, Pearl Imperial International, Hearthy India and Hotel Grand Blue Star.', url: 'https://www.webbes.in/work' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
