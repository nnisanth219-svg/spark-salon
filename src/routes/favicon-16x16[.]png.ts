import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/favicon-16x16.png')({ server: { handlers: { GET: async () => { const { faviconPng, iconResponse } = await import('@/lib/favicon.server'); return iconResponse(faviconPng(16), 'image/png') } } } })
