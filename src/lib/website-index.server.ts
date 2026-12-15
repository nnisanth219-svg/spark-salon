import { eq, notLike, notInArray, sql } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { websiteImages, websiteDocuments, websiteImageLibrary, websiteMediaRevision } from '@/db/schema'
import { buildImageLibrary } from '@/lib/image-library'
import { MEDIA_CDN } from '@/lib/media-src'
import { imageSlots } from '@/lib/site-images'
import { academyCertificatePhotos, isStaleAcademyPhoto, isStaleSlotImage } from '@/lib/current-images'
import { resolveContent } from '@/lib/website-content'

async function restoreCurrentImages() {
  const db = await getDb()
  const [images, documents] = await Promise.all([
    db.select().from(websiteImages).where(notLike(websiteImages.id, 'asset-%')),
    db.select().from(websiteDocuments),
  ])
  const slots = new Map(imageSlots.map(slot => [slot.id, slot]))
  const changed: string[] = []
  const now = new Date().toISOString()
  for (const image of images) {
    const slot = slots.get(image.id)
    if (slot && (slot.kind === 'editorial' || slot.kind === 'brand') && isStaleSlotImage(image.id, image.url)) {
      await db.update(websiteImages).set({ url: slot.src, alt: slot.alt, updatedAt: now }).where(eq(websiteImages.id, image.id))
      changed.push(image.id)
      continue
    }
    if (image.id.startsWith('photo-') && isStaleAcademyPhoto(image.url)) {
      const current = academyCertificatePhotos[image.id.slice('photo-'.length)]
      if (!current) continue
      await db.update(websiteImages).set({ url: current.src, alt: current.alt, updatedAt: now }).where(eq(websiteImages.id, image.id))
      changed.push(image.id)
    }
  }
  const media = documents.find(document => document.id === 'media')
  let mediaChanged = false
  if (media) {
    try {
      const value = JSON.parse(media.value) as { academyPhotos?: Array<{ id: string; src: string; alt: string }> }
      if (Array.isArray(value.academyPhotos)) {
        value.academyPhotos = value.academyPhotos.map(photo => {
          const current = academyCertificatePhotos[photo.id]
          if (!current || !isStaleAcademyPhoto(photo.src)) return photo
          mediaChanged = true
          return { ...photo, src: current.src, alt: current.alt }
        })
        if (mediaChanged) await db.update(websiteDocuments).set({ value: JSON.stringify(value), updatedAt: now }).where(eq(websiteDocuments.id, 'media'))
      }
    } catch {
      mediaChanged = false
    }
  }
  if (!changed.length && !mediaChanged) return
  const { publishSavedImage, publishSavedDocument } = await import('@/lib/live-publication.server')
  for (const id of changed) await publishSavedImage(id)
  if (mediaChanged) await publishSavedDocument('media')
}

async function recordCurrentImages() {
  const db = await getDb()
  const [images, documents] = await Promise.all([
    db.select().from(websiteImages).where(notLike(websiteImages.id, 'asset-%')),
    db.select().from(websiteDocuments),
  ])
  const existing = new Set(images.map(image => image.id))
  const now = new Date().toISOString()
  const media = resolveContent(documents).media
  const photoMeta = new Map([...media.photos, ...media.academyPhotos].map(photo => [`photo-${photo.id}`, photo]))
  const missing = buildImageLibrary(images, documents).filter(image => !image.id.startsWith('video-') && !existing.has(image.id) && image.currentImage)
  for (const image of missing) {
    // Store relative /photos paths so production can rewrite them through the GitHub CDN.
    const url = image.currentImage.startsWith(`${MEDIA_CDN}/`)
      ? image.currentImage.slice(MEDIA_CDN.length)
      : image.currentImage.replace(/^https:\/\/cdn\.jsdelivr\.net\/gh\/[^/]+\/[^/@]+@[^/]+\/public/, '')
    const photo = photoMeta.get(image.id)
    await db.insert(websiteImages).values({ id: image.id, url, alt: image.imageDescription, updatedAt: now, operationId: '', credit: photo?.credit ?? '', sourceUrl: photo?.sourceUrl ?? '', takenOn: photo?.date ?? '', archive: photo?.isPromotion ?? false }).onConflictDoNothing()
  }
  const repaired: string[] = []
  for (const image of images) {
    const photo = photoMeta.get(image.id)
    if (!photo || image.credit || !photo.credit) continue
    await db.update(websiteImages).set({ credit: photo.credit, sourceUrl: photo.sourceUrl, takenOn: photo.date, archive: photo.isPromotion }).where(eq(websiteImages.id, image.id))
    repaired.push(image.id)
  }
  if (!missing.length && !repaired.length) return
  const { publishSavedImage } = await import('@/lib/live-publication.server')
  for (const image of missing) await publishSavedImage(image.id)
  for (const id of repaired) await publishSavedImage(id)
}

// Called only by the administrator-authorized draft loader. Index synchronization
// describes existing media and restores automatic placeholder images to the current site photos.
export async function refreshWebsiteImageLibrary() {
  await restoreCurrentImages()
  await recordCurrentImages()
  const db = await getDb()
  const mediaRevision = (await db.select().from(websiteMediaRevision).where(eq(websiteMediaRevision.id, 'media')).get())?.revision ?? -1
  const [images, documents] = await Promise.all([
    db.select().from(websiteImages).where(notLike(websiteImages.id, 'asset-%')),
    db.select().from(websiteDocuments),
  ])
  const library = buildImageLibrary(images, documents)
  try {
    const existing = await db.select().from(websiteImageLibrary)
    const rowFields = ['name', 'currentImage', 'appearsOn', 'replaceImageLink', 'imageDescription', 'collection'] as const
    const changed = library.filter(image => {
      const row = existing.find(item => item.id === image.id)
      return !row || rowFields.some(key => row[key] !== image[key])
    })
    for (let start = 0; start < changed.length; start += 10) {
      await db.insert(websiteImageLibrary).values(changed.slice(start, start + 10).map(image => {
        const { pages: _pages, ...row } = image
        return { ...row, syncedImage: image.currentImage }
      })).onConflictDoUpdate({
        target: websiteImageLibrary.id,
        set: { name: sql`excluded.name`, currentImage: sql`excluded.current_image`, appearsOn: sql`excluded.appears_on`, replaceImageLink: sql`excluded.replace_image_link`, imageDescription: sql`excluded.image_description`, collection: sql`excluded.collection`, syncedImage: sql`excluded.synced_image` },
        setWhere: sql`(SELECT revision FROM website_media_revision WHERE id = 'media') = ${mediaRevision}`,
      })
    }
    if (existing.some(row => !library.some(image => image.id === row.id))) {
      await db.delete(websiteImageLibrary).where(notInArray(websiteImageLibrary.id, library.map(image => image.id)))
    }
  } catch (error) {
    console.error('Could not refresh the website image index', error)
  }
  return { images, documents, mediaRevision }
}
