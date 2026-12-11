import { createFileRoute } from '@tanstack/react-router'
import { savedBrandResponse } from '@/lib/saved-brand-image.server'

export const Route = createFileRoute('/favicon.ico')({ server: { handlers: { GET: async () => savedBrandResponse('favicon', async () => { const { faviconIco, iconResponse } = await import('@/lib/favicon.server'); return iconResponse(faviconIco(), 'image/x-icon') }) } } })
