import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/favicon-32x32.png')({ server: { handlers: { GET: async () => { const { faviconPng, iconResponse } = await import('@/lib/favicon.server'); return iconResponse(faviconPng(32), 'image/png') } } } })
