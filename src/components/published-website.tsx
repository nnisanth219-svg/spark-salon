import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { WebsiteProvider } from '@/lib/website-content'
import { ImageProvider } from '@/lib/site-images'
import type { PublishedSnapshot } from '@/lib/cms'

export function PublishedWebsite({ snapshot, preview, children }: { snapshot: PublishedSnapshot; preview: boolean; children: ReactNode }) {
  const [current, setCurrent] = useState(snapshot)
  useEffect(() => { setCurrent(snapshot) }, [snapshot])
  useEffect(() => {
    if (preview) return
    let disposed = false
    let running = false
    const controller = new AbortController()
    const refresh = async () => {
      if (running || document.visibilityState !== 'visible') return
      running = true
      try {
        const response = await fetch('/api/website/published', { cache: 'no-store', credentials: 'same-origin', signal: controller.signal })
        if (!response.ok) return
        const next = await response.json() as PublishedSnapshot
        if (!disposed && Array.isArray(next.images) && Array.isArray(next.documents) && typeof next.publicationRevision === 'number') {
          setCurrent(previous => {
            const imagesChanged = JSON.stringify([...next.images].sort((a, b) => a.id.localeCompare(b.id)).map(image => [image.id, image.url, image.alt, image.updatedAt ?? ''])) !== JSON.stringify([...previous.images].sort((a, b) => a.id.localeCompare(b.id)).map(image => [image.id, image.url, image.alt, image.updatedAt ?? '']))
            return next.publicationRevision > previous.publicationRevision || next.publishedAt !== previous.publishedAt || imagesChanged ? next : previous
          })
        }
      } catch { /* Preserve the last published website during connection loss. */ }
      finally { running = false }
    }
    const interval = window.setInterval(() => { void refresh() }, 15000)
    const focus = () => { void refresh() }
    window.addEventListener('focus', focus)
    document.addEventListener('visibilitychange', focus)
    void refresh()
    return () => { disposed = true; controller.abort(); window.clearInterval(interval); window.removeEventListener('focus', focus); document.removeEventListener('visibilitychange', focus) }
  }, [preview])
  const value = preview ? snapshot : current
  return <WebsiteProvider documents={value.documents} mediaRevision={value.mediaRevision}><ImageProvider images={value.images}>{preview && <aside className="sticky top-0 z-[100] flex min-w-0 flex-wrap items-center justify-between gap-2 border-b border-amber-400 bg-amber-100 px-5 py-3 text-sm text-neutral-950" role="status"><span><strong>Private draft preview.</strong> Saved changes only; not the live website.</span><Link to="/admin" search={{ cmsPreview: undefined }} className="rounded bg-neutral-950 px-3 py-2 text-white">Return to read-only backup</Link></aside>}{children}</ImageProvider></WebsiteProvider>
}
