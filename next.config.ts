import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Static files in public/ are served automatically.
  // No trailing slash — preserves /team, /blog, /services URLs from static HTML.
  async redirects() {
    // Old static copies of pages that now exist as real routes: send /x/index.html to /x (avoids duplicate content).
    return ['services', 'contact', 'ai-automation', 'team', 'web-design-kerala'].map((p) => ({
      source: `/${p}/index.html`,
      destination: `/${p}`,
      permanent: true,
    })).concat([
      { source: '/blog/index.html', destination: '/blog', permanent: true },
      { source: '/web-design-kerala.html', destination: '/web-design-kerala', permanent: true },
    ])
  },
  async headers() {
    return [
      { source: '/q/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }, { key: 'Cache-Control', value: 'no-store' }] },
    ]
  },
}

export default nextConfig
