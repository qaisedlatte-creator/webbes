import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Webbes: The Team Behind Your Website | Webbes',
  description: 'Meet the people at Webbes, the web design and AI automation agency in Kochi, Kerala, and how we work with clients.',
  alternates: { canonical: 'https://www.webbes.in/team' },
  openGraph: { title: 'About Webbes: The Team Behind Your Website | Webbes', description: 'Meet the people at Webbes, the web design and AI automation agency in Kochi, Kerala, and how we work with clients.', url: 'https://www.webbes.in/team' },
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children
}
