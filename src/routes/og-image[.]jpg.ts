import { createFileRoute } from '@tanstack/react-router'

// Serve the owner's original logo as a crawler-friendly JPEG while a dedicated
// correctly sized social artwork is being prepared. This route is public.
const logoUrl = 'https://files.monstarx.app/pdp6m2imxo/public/uploads/chat/r5a4lewm1g/SPARK_LOGO_JUNE_16_2025.jpg.jpg'

export const Route = createFileRoute('/og-image.jpg')({
  server: {
    handlers: {
      GET: async () => {
        try {
          const image = await fetch(logoUrl, { signal: AbortSignal.timeout(10000) })
          if (!image.ok || !image.body) return new Response('Sharing image temporarily unavailable', { status: 503 })
          return new Response(image.body, {
            headers: {
              'Content-Type': 'image/jpeg',
              'Cache-Control': 'public, max-age=3600',
              'X-Content-Type-Options': 'nosniff',
            },
          })
        } catch {
          return new Response('Sharing image temporarily unavailable', { status: 503 })
        }
      },
    },
  },
})
