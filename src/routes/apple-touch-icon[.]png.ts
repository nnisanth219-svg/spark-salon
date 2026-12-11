import { createFileRoute } from '@tanstack/react-router'
import { savedBrandResponse } from '@/lib/saved-brand-image.server'

export const Route = createFileRoute('/apple-touch-icon.png')({ server: { handlers: { GET: async () => savedBrandResponse('favicon', async () => { const { faviconPng, iconResponse } = await import('@/lib/favicon.server'); return iconResponse(faviconPng(180), 'image/png') }) } } })
