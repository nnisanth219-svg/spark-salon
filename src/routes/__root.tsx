import type { ReactNode } from 'react'
import { HeadContent, Outlet, Scripts, createRootRoute, redirect, retainSearchParams, useRouterState } from '@tanstack/react-router'
import { seoConfig, seoHead } from '@/lib/monstarx/seo'
import { Header, Footer } from '@/components/site-shell'
import { getWebsiteSnapshot } from '@/server/cms'
import { getEditorAccess } from '@/server/site-editor'
import { PublishedWebsite } from '@/components/published-website'

import appCss from '../styles.css?url'

export const Route = createRootRoute({
  validateSearch: (search: Record<string, unknown>): { cmsPreview?: boolean } => ({ cmsPreview: search.cmsPreview === true || search.cmsPreview === 'true' ? true : undefined }),
  search: { middlewares: [retainSearchParams(['cmsPreview'])] },
  beforeLoad: async ({ search }) => { if (search.cmsPreview) { const access = await getEditorAccess(); if (!access.signedIn) throw redirect({ to: '/login', search: { cmsPreview: undefined } }); if (!access.admin) throw redirect({ to: '/admin', search: { cmsPreview: undefined } }) } },
  loaderDeps: ({ search }) => ({ preview: !!search.cmsPreview }),
  loader: ({ deps }) => getWebsiteSnapshot({ data: { preview: deps.preview } }),
  staleTime: 0,
  headers: () => ({ 'Cache-Control': 'private, no-store, max-age=0' }),
  // All page metadata remains owned by the managed SEO/GEO integration.
  // WhatsApp/Facebook need JPEG OG tags with a clear title + description.
  head: (ctx) => {
    const seo = seoHead(ctx)
    const shareTitle = 'Spark Salon | Beauty is an Art'
    const shareDescription =
      'Discover your beauty at Spark Salon. Explore our services and gallery, and book an appointment with our team.'
    const shareImage = 'https://spark-salon.monstarx.app/og-image.jpg?v=auburn-og-2'
    const meta = seo.meta
      .filter(
        (item) =>
          item.property !== 'og:title' &&
          item.property !== 'og:description' &&
          item.property !== 'og:image' &&
          item.property !== 'og:image:alt' &&
          item.property !== 'og:image:secure_url' &&
          item.property !== 'og:image:type' &&
          item.property !== 'og:image:width' &&
          item.property !== 'og:image:height' &&
          item.name !== 'twitter:card' &&
          item.name !== 'twitter:title' &&
          item.name !== 'twitter:description' &&
          item.name !== 'twitter:image' &&
          item.name !== 'description',
      )
      .concat([
        { name: 'description', content: shareDescription },
        { property: 'og:title', content: shareTitle },
        { property: 'og:description', content: shareDescription },
        { property: 'og:image', content: shareImage },
        { property: 'og:image:secure_url', content: shareImage },
        { property: 'og:image:type', content: 'image/jpeg' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: shareTitle },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: shareTitle },
        { name: 'twitter:description', content: shareDescription },
        { name: 'twitter:image', content: shareImage },
      ])
    return { ...seo, meta, links: [...seo.links, { rel: 'stylesheet', href: appCss }, { rel: 'preconnect', href: 'https://fonts.googleapis.com' }, { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossOrigin: 'anonymous' }, { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Manrope:wght@400;500;600;700&display=swap' }, { rel: 'icon', type: 'image/x-icon', sizes: '16x16 32x32', href: '/favicon.ico?v=4' }, { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png?v=4' }, { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png?v=4' }, { rel: 'icon', type: 'image/svg+xml', sizes: 'any', href: '/favicon.svg?v=4' }, { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png?v=4' }] }
  },
  shellComponent: RootDocument,
  component: RootLayout,
  notFoundComponent: NotFound,
})

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang={seoConfig.locale || 'en'}>
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-paper text-obsidian antialiased">
        {children}
        <Scripts />
      </body>
    </html>
  )
}

function RootLayout() {
  const snapshot = Route.useLoaderData()
  const { cmsPreview } = Route.useSearch()
  const adminWorkspace = useRouterState({ select: state => state.location.pathname === '/admin' })
  return <PublishedWebsite snapshot={snapshot} preview={!!cmsPreview}><div className="salon-site">{adminWorkspace ? <Outlet /> : <><Header /><main id="main" tabIndex={-1}><Outlet /></main><Footer /></>}</div></PublishedWebsite>
}

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center p-8 text-center">
      <div>
        <h1 className="text-3xl font-semibold">Page not found</h1>
        <p className="mt-2 text-neutral-500">The page you are looking for does not exist.</p>
      </div>
    </main>
  )
}
