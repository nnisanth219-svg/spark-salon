import { createFileRoute } from '@tanstack/react-router'
import { ogImageJpeg } from '@/lib/og-image-data'

// Premium 1200×630 share card. Embedded so the hosted site can serve it even when binary sync skips image files.
export const Route = createFileRoute('/og-image.jpg')({
  server: {
    handlers: {
      GET: async () => new Response(ogImageJpeg(), {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=3600',
          'X-Content-Type-Options': 'nosniff',
        },
      }),
    },
  },
})
