import { createFileRoute } from '@tanstack/react-router'
import { getWebsiteSnapshot } from '@/server/cms'

export const Route = createFileRoute('/spark-logo.svg')({
  server: { handlers: { GET: async () => {
    const original = 'https://files.monstarx.app/pdp6m2imxo/public/uploads/chat/r5a4lewm1g/SPARK_LOGO_JUNE_16_2025.jpg.jpg'
    try {
      const published = await getWebsiteSnapshot({ data: {} })
      const replacement = published.images.find(image => image.id === 'logo')
      if (replacement && (replacement.url.startsWith('https://') || /^\/(?!\/)/.test(replacement.url)) && !replacement.url.startsWith('/spark-logo.svg')) {
        return new Response(null, { status: 302, headers: { Location: replacement.url, 'Cache-Control': 'no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' } })
      }
      const response = await fetch(original, { signal: AbortSignal.timeout(8000) })
      if (!response.ok) throw new Error('Logo unavailable')
      const bytes = new Uint8Array(await response.arrayBuffer())
      let binary = ''
      for (let offset = 0; offset < bytes.length; offset += 8192) binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192))
      // Retain the original full-resolution artwork. Crop only its black margins;
      // derive transparency from luminance, without redrawing the lettering.
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1240" height="515" viewBox="148 303 1240 515"><title>SPARK Salon official logo</title><defs><filter id="clear-black" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 .2126 .7152 .0722 0 0"/><feComponentTransfer><feFuncA type="linear" slope="8" intercept="-.12"/></feComponentTransfer><feComposite in="SourceGraphic" operator="in"/></filter></defs><image width="1600" height="1131" href="data:image/jpeg;base64,${btoa(binary)}" filter="url(#clear-black)"/></svg>`
      return new Response(svg, { headers: { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store, max-age=0', 'X-Content-Type-Options': 'nosniff' } })
    } catch {
      // A provider outage must not replace the business identity with invented art.
      return Response.redirect(original, 302)
    }
  } } },
})
