import { MetadataRoute } from 'next'
import { getServiceSlugs, getServiceWorks } from '@/lib/services'
import { getPosts } from '@/lib/blog'
import fs from 'fs'
import path from 'path'

export const dynamic = 'force-static'

// Deprecated pages: kept live but set to noindex and excluded from the sitemap.
const EXCLUDED_ROUTES = new Set<string>([
  '/data-processing-agreement',
  '/end-user-license-agreement',
  '/faq-excel-google-sheets',
  '/product-overview',
  '/qedit-for-spreadsheets',
  '/tutorial-for-excel-add-in',
  '/developers',
])

// Per-route priority overrides for top-level app routes.
// Anything not listed falls back to DEFAULT_APP_PRIORITY below.
const APP_ROUTE_PRIORITY: Record<string, number> = {
  '/': 1,               // homepage — the one page that should be 1.0
  '/zsa-hub': 0.9,      // flagship positioning
  '/research': 0.9,     // flagship positioning
  '/services': 0.9,     // services index
  // low-value utility / deprecated index pages
  '/privacy-policy': 0.3,
  '/careers': 0.3,
}
const DEFAULT_APP_PRIORITY = 0.7  // about, security, contact, partners, faq, ...

// The site is exported with `trailingSlash: true`, so every URL must end in "/"
// to match the form that is actually served and declared as canonical.
function url(baseUrl: string, route: string): string {
  return route === '/' ? `${baseUrl}/` : `${baseUrl}${route}/`
}

// Helper function to get all routes
function getAppRoutes(dir: string = 'src/app'): string[] {
  const routes: string[] = ['/']
  const files = fs.readdirSync(dir)

  files.forEach(file => {
    const filePath = path.join(dir, file)
    const stat = fs.statSync(filePath)

    if (stat.isDirectory() && !file.startsWith('_') && !file.startsWith('.') && !file.startsWith('[')) {
      const hasPage = fs.existsSync(path.join(filePath, 'page.tsx'))
      if (hasPage) {
        const route = filePath
          .replace('src/app', '')
          .replace(/\\/g, '/')
          .replace('/page.tsx', '')
        if (route) routes.push(route)
      } else {
        // Only recurse if no page.tsx was found
        routes.push(...getAppRoutes(filePath))
      }
    }
  })

  return [...new Set(routes)].filter(
    (route) => route !== '/api' && !EXCLUDED_ROUTES.has(route)
  )
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://qed-it.com'

  // Get all static app routes (skips dynamic [..] folders and excluded pages)
  const appRoutes = getAppRoutes()

  // Service pages live under dynamic [service]/[work] routes, so the folder
  // walker above misses them. Enumerate them from the content instead.
  const serviceLandingRoutes = getServiceSlugs().map((service) => `/services/${service}`)
  // Works whose canonical points elsewhere (e.g. zcash-zsa -> /zsa-hub/) are
  // non-canonical, so they stay out of the sitemap.
  const serviceWorkRoutes = getServiceSlugs().flatMap((service) =>
    getServiceWorks(service)
      .filter((w) => !w.canonical || w.canonical === url(baseUrl, `/services/${service}/${w.slug}`))
      .map((w) => `/services/${service}/${w.slug}`)
  )

  return [
    // Dynamic app routes — tiered via APP_ROUTE_PRIORITY, default 0.7
    ...appRoutes.map((route) => ({
      url: url(baseUrl, route),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: APP_ROUTE_PRIORITY[route] ?? DEFAULT_APP_PRIORITY,
    })),

    // Service landing pages (/services/audits/, ...)
    ...serviceLandingRoutes.map((route) => ({
      url: url(baseUrl, route),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.9,
    })),

    // Service work / case-study pages (/services/audits/ragu-tachyon/, ...)
    ...serviceWorkRoutes.map((route) => ({
      url: url(baseUrl, route),
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    })),

    // Blog posts (/blog/<slug>/)
    ...getPosts().map((post) => ({
      url: url(baseUrl, `/blog/${post.slug}`),
      lastModified: new Date(post.updated ?? post.date),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
  ]
}