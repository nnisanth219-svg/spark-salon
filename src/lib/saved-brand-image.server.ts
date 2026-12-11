import { getWebsiteSnapshot } from '@/server/cms'

export async function savedBrandResponse(id: string, fallback: () => Response | Promise<Response>) {
  try {
    const published = await getWebsiteSnapshot({ data: {} })
    const replacement = published.images.find(image => image.id === id)
    const url = replacement?.url ?? ''
    if (!url || url.startsWith('/favicon') || url.startsWith('/og-image.jpg') || url.startsWith('/spark-logo.svg')) return fallback()
    if (url.startsWith('data:')) {
      const match = /^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/.exec(url)
      if (!match) return fallback()
      const binary = Uint8Array.from(atob(match[2]), char => char.charCodeAt(0))
      return new Response(binary, { headers: { 'Content-Type': match[1], 'Cache-Control': 'no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' } })
    }
    if (url.startsWith('https://') || /^\/(?!\/)/.test(url)) {
      return new Response(null, { status: 302, headers: { Location: url, 'Cache-Control': 'no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' } })
    }
  } catch {
    return fallback()
  }
  return fallback()
}
