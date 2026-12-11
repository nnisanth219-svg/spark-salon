import { and, eq, notLike, notInArray, sql } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { websiteImages, websiteDocuments, websiteImageLibrary, websiteMediaRevision } from '@/db/schema'
import { buildImageLibrary } from '@/lib/image-library'

// Keep the Manage → Admin index aligned with resolved public image slots.
export async function refreshWebsiteImageLibrary() {
  const db = await getDb()
  const mediaRevision = (await db.select().from(websiteMediaRevision).where(eq(websiteMediaRevision.id, 'media')).get())?.revision ?? -1
  const [images, documents] = await Promise.all([
    db.select().from(websiteImages).where(notLike(websiteImages.id, 'asset-%')),
    db.select().from(websiteDocuments),
  ])
  const library = buildImageLibrary(images, documents)
  try {
    const existing = await db.select().from(websiteImageLibrary)
    const changed = library.filter(image => {
      const row = existing.find(item => item.id === image.id)
      return !row || (Object.keys(image) as (keyof typeof image)[]).some(key => row[key] !== image[key])
    })
    for (let start = 0; start < changed.length; start += 10) {
      const batch = changed.slice(start, start + 10)
      const synced = await db.insert(websiteImageLibrary).values(batch.map(image => ({ ...image, syncedImage: image.currentImage }))).onConflictDoUpdate({
        target: websiteImageLibrary.id,
        set: {
          name: sql`excluded.name`, currentImage: sql`excluded.current_image`,
          appearsOn: sql`excluded.appears_on`, replaceImageLink: sql`excluded.replace_image_link`,
          imageDescription: sql`excluded.image_description`, collection: sql`excluded.collection`,
          syncedImage: sql`excluded.synced_image`,
        },
        setWhere: sql`(SELECT revision FROM website_media_revision WHERE id = 'media') = ${mediaRevision}`,
      }).returning({ id: websiteImageLibrary.id })
      if (synced.length !== batch.length) throw new Error('Image library refresh interrupted by a newer media revision.')
    }
    if (existing.some(row => !library.some(image => image.id === row.id))) {
      await db.delete(websiteImageLibrary).where(and(
        notInArray(websiteImageLibrary.id, library.map(image => image.id)),
        sql`(SELECT revision FROM website_media_revision WHERE id = 'media') = ${mediaRevision}`,
      ))
    }
    const currentRevision = (await db.select().from(websiteMediaRevision).where(eq(websiteMediaRevision.id, 'media')).get())?.revision ?? -1
    if (currentRevision !== mediaRevision) throw new Error('Image library refresh interrupted by a newer media revision.')
  } catch (error) {
    console.error('Could not refresh the website image index', error)
    return { images, documents, mediaRevision, libraryError: 'The image catalogue could not finish updating. Your edits are kept. Keep this tab open and open Website admin in another tab to load the latest catalogue before making further changes.' }
  }
  return { images, documents, mediaRevision, libraryError: null }
}
