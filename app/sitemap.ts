import type { MetadataRoute } from 'next'
import { BLOG_POSTS } from '@/lib/blog/posts'
import { STATIC_GUIDES } from '@/lib/blog/static-guides'
import { LOCATIONS } from '@/lib/locations'

const BASE = 'https://www.webbes.in'

// Rebuilt on every deploy, so new daily blog posts are added automatically.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date().toISOString().slice(0, 10)
  const newestPost = BLOG_POSTS[0]?.date || now
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${BASE}/ai-automation`, lastModified: now, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${BASE}/services`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${BASE}/book`, lastModified: now, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE}/contact`, lastModified: now, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE}/portfolio`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    { url: `${BASE}/work`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE}/blog`, lastModified: newestPost, changeFrequency: 'daily', priority: 0.8 },
    { url: `${BASE}/wedding-invitations`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE}/templates`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/academy`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/academy/kit`, lastModified: now, changeFrequency: 'weekly', priority: 0.7 },
    { url: `${BASE}/team`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE}/terms`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${BASE}/privacy-policy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${BASE}/refund-policy`, changeFrequency: 'yearly', priority: 0.2 },
  ]

  const locationRoutes: MetadataRoute.Sitemap = LOCATIONS.map((l) => ({
    url: `${BASE}/${l.slug}`,
    lastModified: now,
    changeFrequency: 'monthly',
    priority: 0.9,
  }))

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${BASE}/blog/${post.slug}`,
    lastModified: post.updated || post.date,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const guideRoutes: MetadataRoute.Sitemap = STATIC_GUIDES.map((g) => ({
    url: `${BASE}/blog/${g.slug}`,
    lastModified: g.date,
    changeFrequency: 'yearly',
    priority: 0.6,
  }))

  return [...staticRoutes, ...locationRoutes, ...blogRoutes, ...guideRoutes]
}
