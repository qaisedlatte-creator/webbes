import type { Metadata } from 'next'
import { Plus_Jakarta_Sans, DM_Sans, Inter } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import CustomCursor from '@/components/CustomCursor'
import ChromeGate from '@/components/ChromeGate'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
  display: 'swap',
})

// 6 Dec 2026: Inter (light, clean) replaces Syne/Jakarta/DM Sans across the site (Qais: too blocky)
const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-dm-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Webbes | Web Design & WhatsApp AI Automation Agency in Kochi, Kerala',
  description:
    'Webbes is a digital agency based in Kochi, India. We build websites, set up e-commerce stores, automate businesses with AI, and get you found on Google and AI search engines.',
  authors: [{ name: 'Webbes' }],
  keywords: [
    'web design agency India',
    'AI automation India',
    'website development Kochi',
    'digital agency Kerala',
    'web development GCC',
    'Shopify development India',
  ],
  robots: { index: true, follow: true },
  metadataBase: new URL('https://www.webbes.in'),
  // 3 Dec 2026: Meta business domain verification for webbes.in (Tech Provider / App Review)
  verification: { other: { 'facebook-domain-verification': 'njgya7zifjt87954gkfj666o69idtl' } },
  openGraph: {
    type: 'website',
    url: 'https://www.webbes.in/',
    title: 'Webbes — Web Design & AI Automation Agency | India & GCC',
    description:
      'Webbes builds websites, e-commerce stores, AI automations, and gets you found on Google and AI search engines. Based in Kochi, India — serving India & the GCC.',
    locale: 'en_IN',
    siteName: 'Webbes',
    images: [{ url: '/og.png', width: 1200, height: 630, alt: 'Webbes, web design and AI automation, Kochi' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Webbes — Web Design & AI Automation Agency',
    description: 'Websites, e-commerce, AI automation, and SEO. Based in Kochi, India.',
    images: ['/og.png'],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID

  return (
    <html lang="en" className={`${plusJakarta.variable} ${dmSans.variable} ${inter.variable}`}>
      <head>
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" type="image/svg+xml" href="/icon.svg" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <meta name="theme-color" content="#ffffff" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                '@context': 'https://schema.org',
                '@type': 'Organization',
                name: 'Webbes',
                url: 'https://www.webbes.in',
                logo: 'https://www.webbes.in/logo.png',
                email: 'hello@webbes.in',
                telephone: '+91-80759-59157',
                foundingLocation: {
                  '@type': 'Place',
                  address: {
                    '@type': 'PostalAddress',
                    addressLocality: 'Kochi',
                    addressRegion: 'Kerala',
                    addressCountry: 'IN',
                  },
                },
                sameAs: [
                  'https://instagram.com/webbes.in',
                ],
                knowsAbout: [
                  'Website Development',
                  'AI Automation',
                  'E-Commerce',
                  'SEO & AEO',
                ],
              },
              {
                '@context': 'https://schema.org',
                '@type': 'LocalBusiness',
                '@id': 'https://www.webbes.in/#localbusiness',
                name: 'Webbes',
                description:
                  'Webbes is a digital agency based in Kochi, Kerala, India. We build websites, set up e-commerce stores, automate businesses with AI, and get you found on Google and AI search engines.',
                url: 'https://www.webbes.in',
                email: 'hello@webbes.in',
                telephone: '+91-80759-59157',
                image: 'https://www.webbes.in/logo.png',
                priceRange: '$$',
                currenciesAccepted: 'INR, AED, USD',
                address: {
                  '@type': 'PostalAddress',
                  streetAddress: 'Shanmugham Road, Ernakulam',
                  addressLocality: 'Kochi',
                  addressRegion: 'Kerala',
                  postalCode: '682011',
                  addressCountry: 'IN',
                },
                geo: {
                  '@type': 'GeoCoordinates',
                  latitude: 9.9816,
                  longitude: 76.2773,
                },
                areaServed: [
                  { '@type': 'Country', name: 'India' },
                  { '@type': 'Country', name: 'United Arab Emirates' },
                  { '@type': 'Country', name: 'Saudi Arabia' },
                  { '@type': 'Country', name: 'Qatar' },
                  { '@type': 'Country', name: 'Kuwait' },
                  { '@type': 'Country', name: 'Bahrain' },
                  { '@type': 'Country', name: 'Oman' },
                ],
                hasOfferCatalog: {
                  '@type': 'OfferCatalog',
                  name: 'Digital Agency Services',
                  itemListElement: [
                    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Website Development' } },
                    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'AI Automation' } },
                    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'E-Commerce Development' } },
                    { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'SEO & AEO' } },
                  ],
                },
                sameAs: [
                  'https://instagram.com/webbes.in',
                ],
              },
            ]),
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;700;800&display=swap" rel="stylesheet" />
        <meta name="geo.region" content="IN-KL" />
        <meta name="geo.placename" content="Kochi, Kerala, India" />
      </head>
      <body className="bg-white text-[#0a0a0a]">
        {metaPixelId && (
          <>
            <Script id="meta-pixel-base" strategy="afterInteractive">
              {`
                !function(f,b,e,v,n,t,s)
                {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                n.queue=[];t=b.createElement(e);t.async=!0;
                t.src=v;s=b.getElementsByTagName(e)[0];
                s.parentNode.insertBefore(t,s)}(window, document,'script',
                'https://connect.facebook.net/en_US/fbevents.js');
                fbq('init', '${metaPixelId}');
                fbq('track', 'PageView');
              `}
            </Script>
            <noscript>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                height="1"
                width="1"
                alt=""
                style={{ display: 'none' }}
                src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=PageView&noscript=1`}
              />
            </noscript>
          </>
        )}
        <ChromeGate>
          <CustomCursor />
          <Nav />
        </ChromeGate>
        {children}
        <ChromeGate>
          <Footer />
        </ChromeGate>
      </body>
    </html>
  )
}
