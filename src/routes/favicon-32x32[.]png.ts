import { createFileRoute } from '@tanstack/react-router'
export const Route = createFileRoute('/placeholders/image-4-2.svg')({ server: { handlers: { GET: async () => { const { faviconPng, iconResponse } = await import('@/lib/favicon.server'); return iconResponse(faviconPng(32), 'image/png') } } } })
