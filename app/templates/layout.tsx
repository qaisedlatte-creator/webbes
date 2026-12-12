import type { Metadata } from 'next'
import localFont from 'next/font/local'
import './invite-globals.css'

// Overrides the root layout's agency-wide keywords/description for the whole
// /templates section — pages here shouldn't inherit unrelated service keywords
// (e.g. "Shopify development India") from the main site.
export const metadata: Metadata = {
  title: 'Webbes Invitations — Wedding Invitation Website Builder',
  description:
    'Build a personalized wedding invitation website with Webbes. Pick a style, add your names, date and venue, and get a shareable link — starting at ₹759.',
  keywords: [
    'wedding invitation website',
    'online wedding invitation India',
    'digital wedding invitation builder',
    'wedding invitation website Kerala',
  ],
  authors: [{ name: 'Webbes' }],
  robots: { index: true, follow: true },
}

// 12 Dec 2026 (Friday): self-hosted (next/font/local). Vercel builds kept failing inside next/font/google
// ("Cannot read properties of null (reading '1')") so the invite fonts now ship from app/templates/fonts.
const cinzel = localFont({
  src: [{ path: './fonts/cinzel-normal-400-700.woff2', weight: '400 700', style: 'normal' }],
  variable: '--invite-heading',
  display: 'swap',
})

const cormorant = localFont({
  src: [
    { path: './fonts/cormorant-normal-300-700.woff2', weight: '300 700', style: 'normal' },
    { path: './fonts/cormorant-italic-300-700.woff2', weight: '300 700', style: 'italic' },
  ],
  variable: '--invite-serif',
  display: 'swap',
})

const greatVibes = localFont({
  src: [{ path: './fonts/greatvibes-normal-400.woff2', weight: '400', style: 'normal' }],
  variable: '--invite-script',
  display: 'swap',
})

const amiri = localFont({
  src: [
    { path: './fonts/amiri-normal-400.woff2', weight: '400', style: 'normal' },
    { path: './fonts/amiri-normal-700.woff2', weight: '700', style: 'normal' },
    { path: './fonts/amiri-italic-400.woff2', weight: '400', style: 'italic' },
    { path: './fonts/amiri-italic-700.woff2', weight: '700', style: 'italic' },
  ],
  variable: '--invite-arabic',
  display: 'swap',
  preload: false,
})

const josefin = localFont({
  src: [{ path: './fonts/josefin-normal-100-400.woff2', weight: '100 400', style: 'normal' }],
  variable: '--invite-label',
  display: 'swap',
})

export default function TemplatesLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${cinzel.variable} ${cormorant.variable} ${greatVibes.variable} ${amiri.variable} ${josefin.variable}`}>
      {children}
    </div>
  )
}
