import { and, eq } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { websiteDocuments, websiteImages, websiteImageLibrary, websiteMediaRevision, websitePublication } from '@/db/schema'
import { parseSnapshot } from '@/lib/cms'
import { libraryImageSrc } from '@/lib/media-src'
import type { ImageOverride } from '@/lib/site-images'
import type { WebsiteDocument } from '@/lib/website-content'

function snapshotImage(image: typeof websiteImages.$inferSelect): ImageOverride {
  return {
    id: image.id,
    url: image.url,
    alt: image.alt,
    updatedAt: image.updatedAt,
    credit: image.credit,
    sourceUrl: image.sourceUrl,
    takenOn: image.takenOn,
    archive: image.archive,
    mediaRevision: image.mediaRevision,
  }
}

function snapshotDocument(document: typeof websiteDocuments.$inferSelect): WebsiteDocument {
  return {
    id: document.id,
    value: document.value,
    revision: document.revision,
    operationId: document.operationId,
    updatedAt: document.updatedAt,
    mediaRevision: document.mediaRevision,
  }
}

export async function publishSavedImage(id: string) {
  const db = await getDb()
  const image = await db.select().from(websiteImages).where(eq(websiteImages.id, id)).get()
  if (!image || id.startsWith('asset-')) throw new Error('Saved image is unavailable')
  let saved = false
  for (let attempt = 0; attempt < 4 && !saved; attempt++) {
    const publication = await db.select().from(websitePublication).where(eq(websitePublication.id, 'website')).get()
    if (!publication) throw new Error('Website publication is unavailable')
    const snapshot = parseSnapshot(publication.snapshot)
    const nextImage = snapshotImage(image)
    const images = snapshot.images.some(item => item.id === id)
      ? snapshot.images.map(item => item.id === id ? nextImage : item)
      : [...snapshot.images, nextImage]
    const result = await db.update(websitePublication).set({ snapshot: JSON.stringify({ ...snapshot, images }), publishedAt: new Date().toISOString() })
      .where(and(eq(websitePublication.id, 'website'), eq(websitePublication.snapshot, publication.snapshot))).returning({id:websitePublication.id})
    saved = result.length > 0
  }
  if (!saved) throw new Error('Concurrent website updates prevented confirmation')
  await db.update(websiteImageLibrary).set({
    currentImage: libraryImageSrc(image.url),
    imageDescription: image.alt,
    syncedImage: libraryImageSrc(image.url),
  }).where(eq(websiteImageLibrary.id, id))
}

export async function publishSavedDocument(id: string) {
  const db = await getDb()
  const document = await db.select().from(websiteDocuments).where(eq(websiteDocuments.id, id)).get()
  if (!document) throw new Error('Saved section is unavailable')
  for (let attempt = 0; attempt < 4; attempt++) {
    const publication = await db.select().from(websitePublication).where(eq(websitePublication.id, 'website')).get()
    if (!publication) throw new Error('Website publication is unavailable')
    const snapshot = parseSnapshot(publication.snapshot)
    const nextDocument = snapshotDocument(document)
    const documents = snapshot.documents.some(item => item.id === id)
      ? snapshot.documents.map(item => item.id === id ? nextDocument : item)
      : [...snapshot.documents, nextDocument]
    const mediaRevision = id === 'media'
      ? ((await db.select().from(websiteMediaRevision).where(eq(websiteMediaRevision.id, 'media')).get())?.revision ?? snapshot.mediaRevision)
      : snapshot.mediaRevision
    const result = await db.update(websitePublication).set({ snapshot: JSON.stringify({ ...snapshot, documents, mediaRevision }), publishedAt: new Date().toISOString() })
      .where(and(eq(websitePublication.id, 'website'), eq(websitePublication.snapshot, publication.snapshot))).returning({id:websitePublication.id})
    if (result.length) return
  }
  throw new Error('Concurrent website updates prevented confirmation')
}
