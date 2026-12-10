import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/favicon.ico')({ server: { handlers: { GET: async () => { const { faviconIco, iconResponse } = await import('@/lib/favicon.server'); return iconResponse(faviconIco(), 'image/x-icon') } } } })
