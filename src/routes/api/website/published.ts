import { createFileRoute } from '@tanstack/react-router'
import { getWebsiteSnapshot } from '@/server/cms'

export const Route = createFileRoute('/api/website/published')({
  server: { handlers: { GET: async () => {
    try {
      return Response.json(await getWebsiteSnapshot({ data: {} }), { headers: { 'Cache-Control': 'no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' } })
    } catch {
      return Response.json({ error: 'Published content is temporarily unavailable.' }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
    }
  } } },
})
