import { createFileRoute } from '@tanstack/react-router'
import { ogImageJpeg } from '@/lib/og-image-data'
import { savedBrandResponse } from '@/lib/saved-brand-image.server'

// Premium 1200×630 share card. Embedded so the hosted site can serve it even when binary sync skips image files.
export const Route = createFileRoute('/og-image.jpg')({
  server: {
    handlers: {
      GET: async () => savedBrandResponse('share', () => new Response(ogImageJpeg(), {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=3600',
          'X-Content-Type-Options': 'nosniff',
        },
      })),
    },
  },
})
