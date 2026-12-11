import { eq, notLike, notInArray, sql } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { websiteImages, websiteDocuments, websiteImageLibrary, websiteMediaRevision } from '@/db/schema'
import { buildImageLibrary } from '@/lib/image-library'

// Called only by the administrator-authorized draft loader. Index synchronization
// describes existing media; it must never replace, remove, or publish owner images.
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
      await db.insert(websiteImageLibrary).values(changed.slice(start, start + 10).map(image => ({ ...image, syncedImage: image.currentImage }))).onConflictDoUpdate({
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
