import { createFileRoute } from '@tanstack/react-router'
import { heroModelJpeg } from '@/lib/hero-model-data'

// Homepage hero portrait. Embedded so the hosted site can serve it even when binary sync skips image files.
export const Route = createFileRoute('/hero-model.jpg')({
  server: {
    handlers: {
      GET: async () => new Response(heroModelJpeg(), {
        headers: {
          'Content-Type': 'image/jpeg',
          'Cache-Control': 'public, max-age=3600',
          'X-Content-Type-Options': 'nosniff',
        },
      }),
    },
  },
})
