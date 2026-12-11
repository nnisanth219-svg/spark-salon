import { createServerFn } from '@tanstack/react-start'
import { and, eq, like, notLike, notInArray, sql } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { currentUser } from '@/lib/session.server'
import { storePublicFile } from '@/lib/storage'
import { user, websiteImages, websiteDocuments, websiteImageLibrary, websiteMediaRevision } from '@/db/schema'
import { buildImageLibrary } from '@/lib/image-library'
import { imagery } from '@/lib/brand'
import { academyPhotos } from '@/lib/academy-media'
import { isRetiredAcademyImage } from '@/lib/site-images'
import { publishSavedImage } from './live-publication'
import { imageFormSchema } from '@/lib/site-images'
import { validateInput } from '@/lib/monstarx/validation'

export const getWebsiteImages = createServerFn({ method: 'GET' }).handler(async () => {
  const access = await getEditorAccess()
  if (!access.admin) throw new Error('Administrator access is required.')
  try { const db = await getDb(); return await db.select().from(websiteImages).where(notLike(websiteImages.id, 'asset-%')) }
  catch (error) { console.error('Could not load website images', error); return [] }
})

async function replaceStaleWebsiteImages() {
  const db = await getDb()
  const staleHero = await db.select().from(websiteImages).where(and(eq(websiteImages.id, 'hero'), like(websiteImages.url, '%/photos/owner-hero.jpg%'))).get()
  if (staleHero) {
    await db.update(websiteImages).set({
      url: imagery.hero.src,
      alt: imagery.hero.alt,
      updatedAt: new Date().toISOString(),
    }).where(eq(websiteImages.id, 'hero'))
    await publishSavedImage('hero')
  }
  const staleAcademy = await db.select().from(websiteImages).where(and(eq(websiteImages.id, 'academy'), like(websiteImages.url, '%spark-academy-editorial.webp%'))).get()
  if (staleAcademy) {
    await db.update(websiteImages).set({
      url: imagery.academy.src,
      alt: imagery.academy.alt,
      updatedAt: new Date().toISOString(),
    }).where(eq(websiteImages.id, 'academy'))
    await publishSavedImage('academy')
  }
  const academyRows = await db.select().from(websiteImages).where(like(websiteImages.id, 'photo-academy-%'))
  for (const row of academyRows) {
    if (!isRetiredAcademyImage(row.url)) continue
    const photo = academyPhotos.find(item => `photo-${item.id}` === row.id)
    if (!photo) {
      await db.delete(websiteImages).where(eq(websiteImages.id, row.id))
      continue
    }
    await db.update(websiteImages).set({
      url: photo.src,
      alt: photo.alt,
      updatedAt: new Date().toISOString(),
    }).where(eq(websiteImages.id, row.id))
    await publishSavedImage(row.id)
  }
}

// Refresh the Manage → Admin index from the resolved public content. Direct
// image-address edits there update websiteImages via a database trigger. Mark
// refreshes with syncedImage so they are not mistaken for user edits.
export async function refreshWebsiteImageLibrary() {
  const db = await getDb()
  await replaceStaleWebsiteImages()
  // Read the replacement revision first: a concurrent write must invalidate
  // an editor snapshot rather than let an old draft hide the replacement.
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
    // Small batches stay below the database's parameter limit.
    for (let start = 0; start < changed.length; start += 10) {
      await db.insert(websiteImageLibrary).values(changed.slice(start, start + 10).map(image => ({ ...image, syncedImage: image.currentImage }))).onConflictDoUpdate({
        target: websiteImageLibrary.id,
        set: {
          name: sql`excluded.name`, currentImage: sql`excluded.current_image`,
          appearsOn: sql`excluded.appears_on`, replaceImageLink: sql`excluded.replace_image_link`,
          imageDescription: sql`excluded.image_description`, collection: sql`excluded.collection`,
          syncedImage: sql`excluded.synced_image`,
        },
        setWhere: sql`(SELECT revision FROM website_media_revision WHERE id = 'media') = ${mediaRevision}`,
      })
    }
    if (existing.some(row => !library.some(image => image.id === row.id))) {
      await db.delete(websiteImageLibrary).where(notInArray(websiteImageLibrary.id, library.map(image => image.id)))
    }
  } catch (error) { console.error('Could not refresh the website image index', error) }
  return { images, documents, mediaRevision }
}

export const getWebsiteDraft = createServerFn({ method: 'GET' }).handler(async () => {
  const access = await getEditorAccess()
  if (!access.admin) throw new Error('Administrator access is required.')
  return refreshWebsiteImageLibrary()
})

export const getEditorAccess = createServerFn({ method: 'GET' }).handler(async () => {
  const signedIn = await currentUser()
  if (!signedIn) return { signedIn: false, admin: false, email: '' }
  const db = await getDb()
  const record = await db.select({ role: user.role, banned: user.banned }).from(user).where(eq(user.id, signedIn.id)).get()
  return { signedIn: true, admin: record?.role?.split(',').map(role => role.trim()).includes('admin') === true && !record.banned, email: signedIn.email }
})

export const inspectImageSave = createServerFn({ method: 'GET' }).validator((input: { id: string; operationId: string }) => input).handler(async ({ data }) => {
  const access = await getEditorAccess()
  if (!access.admin) return { error: 'Administrator access is required.' }
  const db = await getDb()
  const row = await db.select().from(websiteImages).where(eq(websiteImages.id, data.id)).get()
  return { saved: !!data.operationId && row?.operationId === data.operationId, url: row?.url ?? '' }
})

export const uploadWebsiteImage = createServerFn({ method: 'POST' }).validator((input: unknown) => {
  if (!(input instanceof FormData)) throw new Error('Please choose an image.')
  return input
}).handler(async ({ data }) => {
  const signedIn = await currentUser()
  if (!signedIn) return { error: 'Please sign in with an administrator account.' }
  const db = await getDb()
  const account = await db.select({ role: user.role, banned: user.banned }).from(user).where(eq(user.id, signedIn.id)).get()
  if (!account || account.banned || !account.role?.split(',').map(role => role.trim()).includes('admin')) return { error: 'Administrator access is required.' }
  const checked = validateInput(imageFormSchema, data)
  if (!checked.ok) return { error: checked.error }
  const id = String(data.get('id'))
  const [allImages, documents] = await Promise.all([
    db.select().from(websiteImages).where(notLike(websiteImages.id, 'asset-%')),
    db.select().from(websiteDocuments),
  ])
  const slot = buildImageLibrary(allImages, documents).find(image => image.id === id)
  if (!slot || id.startsWith('video-')) return { error: 'This photo is no longer on the website. Refresh the editor to see the latest photos.' }
  const existing = allImages.find(image => image.id === id)
  const operationId = String(data.get('operationId'))
  if (existing?.operationId === operationId) {
    await publishSavedImage(id)
    return { success: true }
  }
  const file = data.get('file')
  let url = existing?.url ?? slot.currentImage
  try {
  if (file instanceof File && file.size) {
  const bytes = await file.arrayBuffer()
  const head = new Uint8Array(bytes.slice(0, 12))
  const jpg = head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff
  const png = [137,80,78,71,13,10,26,10].every((n, i) => head[i] === n)
  const webp = String.fromCharCode(...head.slice(0, 4)) === 'RIFF' && String.fromCharCode(...head.slice(8, 12)) === 'WEBP'
  if (!((file.type === 'image/jpeg' && jpg) || (file.type === 'image/png' && png) || (file.type === 'image/webp' && webp))) return { error: 'The image file is invalid. Choose a valid JPG, PNG or WebP.' }
    const ext = file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'
    url = await storePublicFile(`public/website/${crypto.randomUUID()}.${ext}`, bytes, file.type)
  }
    const values = { operationId, url, alt: String(data.get('alt')).trim(), credit: String(data.get('credit') ?? '').trim(), sourceUrl: String(data.get('sourceUrl') ?? '').trim(), takenOn: String(data.get('takenOn') ?? ''), archive: data.get('archive') === 'true', updatedAt: new Date().toISOString() }
    await db.insert(websiteImages).values({ id, ...values }).onConflictDoUpdate({ target: websiteImages.id, set: values })
    await publishSavedImage(id)
    return { success: true }
  } catch (error) { console.error('Website image save failed', error); return { error: 'The save could not be confirmed. Check the website in another tab before trying again.' } }
})
