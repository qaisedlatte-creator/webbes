import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/', '/q/', '/templates/dashboard/', '/templates/admin', '/templates/preview/', '/templates/share/', '/pay', '/wa-connect'],
      },
    ],
    sitemap: 'https://www.webbes.in/sitemap.xml',
    host: 'https://www.webbes.in',
  }
}
