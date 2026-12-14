import { createFileRoute } from '@tanstack/react-router'
import { ogImageJpeg } from '@/lib/og-image-data'

// Always serve the committed 1200×630 JPEG. Hosted CMS share redirects can keep an old bridal/social card
// in WhatsApp previews even after the site hero changes.
export const Route = createFileRoute('/og-image.jpg')({
  server: {
    handlers: {
      GET: async () =>
        new Response(ogImageJpeg(), {
          headers: {
            'Content-Type': 'image/jpeg',
            'Cache-Control': 'public, max-age=3600',
            'X-Content-Type-Options': 'nosniff',
          },
        }),
    },
  },
})
