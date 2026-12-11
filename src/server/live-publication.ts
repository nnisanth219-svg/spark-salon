import { eq } from 'drizzle-orm'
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
  const publication = await db.select().from(websitePublication).where(eq(websitePublication.id, 'website')).get()
  const image = await db.select().from(websiteImages).where(eq(websiteImages.id, id)).get()
  if (!publication || !image || id.startsWith('asset-')) return
  const snapshot = parseSnapshot(publication.snapshot)
  const nextImage = snapshotImage(image)
  const images = snapshot.images.some(item => item.id === id)
    ? snapshot.images.map(item => item.id === id ? nextImage : item)
    : [...snapshot.images, nextImage]
  await db.update(websitePublication).set({
    snapshot: JSON.stringify({ ...snapshot, images }),
    publishedAt: new Date().toISOString(),
  }).where(eq(websitePublication.id, 'website'))
  await db.update(websiteImageLibrary).set({
    currentImage: libraryImageSrc(image.url),
    imageDescription: image.alt,
    syncedImage: libraryImageSrc(image.url),
  }).where(eq(websiteImageLibrary.id, id))
}

export async function publishSavedDocument(id: string) {
  const db = await getDb()
  const publication = await db.select().from(websitePublication).where(eq(websitePublication.id, 'website')).get()
  const document = await db.select().from(websiteDocuments).where(eq(websiteDocuments.id, id)).get()
  if (!publication || !document) return
  const snapshot = parseSnapshot(publication.snapshot)
  const nextDocument = snapshotDocument(document)
  const documents = snapshot.documents.some(item => item.id === id)
    ? snapshot.documents.map(item => item.id === id ? nextDocument : item)
    : [...snapshot.documents, nextDocument]
  const mediaRevision = id === 'media'
    ? ((await db.select().from(websiteMediaRevision).where(eq(websiteMediaRevision.id, 'media')).get())?.revision ?? snapshot.mediaRevision)
    : snapshot.mediaRevision
  await db.update(websitePublication).set({
    snapshot: JSON.stringify({ ...snapshot, documents, mediaRevision }),
    publishedAt: new Date().toISOString(),
  }).where(eq(websitePublication.id, 'website'))
}
