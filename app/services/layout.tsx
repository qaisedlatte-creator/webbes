import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Services: Websites, E-commerce, AI Automation & SEO | Webbes',
  description: 'Website design, online stores, WhatsApp AI automation and SEO from Webbes, Kochi. Clear packages for businesses in Kerala, the UAE and the GCC.',
  alternates: { canonical: 'https://www.webbes.in/services' },
  openGraph: { title: 'Services: Websites, E-commerce, AI Automation & SEO | Webbes', description: 'Website design, online stores, WhatsApp AI automation and SEO from Webbes, Kochi. Clear packages for businesses in Kerala, the UAE and the GCC.', url: 'https://www.webbes.in/services' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
