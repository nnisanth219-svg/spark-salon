import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/apple-touch-icon.png')({ server: { handlers: { GET: async () => { const { faviconPng, iconResponse } = await import('@/lib/favicon.server'); return iconResponse(faviconPng(180), 'image/png') } } } })
