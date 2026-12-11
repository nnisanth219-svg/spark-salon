import { createServerFn } from '@tanstack/react-start'
import { eq, notLike } from 'drizzle-orm'
import { user, websiteImages, websiteDocuments } from '@/db/schema'
import { buildImageLibrary } from '@/lib/image-library'
import { imageFormSchema } from '@/lib/site-images'
import { validateInput } from '@/lib/monstarx/validation'

export const getWebsiteImages = createServerFn({ method: 'GET' }).handler(async () => {
  const access = await getEditorAccess()
  if (!access.admin) throw new Error('Administrator access is required.')
  try {
    const { getDb } = await import('@/lib/db')
    const db = await getDb()
    return await db.select().from(websiteImages).where(notLike(websiteImages.id, 'asset-%'))
  } catch (error) { console.error('Could not load website images', error); return [] }
})

export const getWebsiteDraft = createServerFn({ method: 'GET' }).handler(async () => {
  const access = await getEditorAccess()
  if (!access.admin) throw new Error('Administrator access is required.')
  const { refreshWebsiteImageLibrary } = await import('./image-library.server')
  return refreshWebsiteImageLibrary()
})

export const getEditorAccess = createServerFn({ method: 'GET' }).handler(async () => {
  const { currentUser } = await import('@/lib/session.server')
  const signedIn = await currentUser()
  if (!signedIn) return { signedIn: false, admin: false, email: '' }
  const { getDb } = await import('@/lib/db')
  const db = await getDb()
  const record = await db.select({ role: user.role, banned: user.banned }).from(user).where(eq(user.id, signedIn.id)).get()
  return { signedIn: true, admin: record?.role?.split(',').map(role => role.trim()).includes('admin') === true && !record.banned, email: signedIn.email }
})

export const inspectImageSave = createServerFn({ method: 'GET' }).validator((input: { id: string; operationId: string }) => input).handler(async ({ data }) => {
  const access = await getEditorAccess()
  if (!access.admin) return { error: 'Administrator access is required.' }
  const { getDb } = await import('@/lib/db')
  const db = await getDb()
  const row = await db.select().from(websiteImages).where(eq(websiteImages.id, data.id)).get()
  return { saved: !!data.operationId && row?.operationId === data.operationId, url: row?.url ?? '' }
})

export const uploadWebsiteImage = createServerFn({ method: 'POST' }).validator((input: unknown) => {
  if (!(input instanceof FormData)) throw new Error('Please choose an image.')
  return input
}).handler(async ({ data }) => {
  const { currentUser } = await import('@/lib/session.server')
  const signedIn = await currentUser()
  if (!signedIn) return { error: 'Please sign in with an administrator account.' }
  const { getDb } = await import('@/lib/db')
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
  const { publishSavedImage } = await import('./live-publication')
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
      const { storage } = await import('@/lib/storage')
      url = (await storage.put(`public/website/${crypto.randomUUID()}.${ext}`, bytes, { contentType: file.type })).url
    }
    const values = { operationId, url, alt: String(data.get('alt')).trim(), credit: String(data.get('credit') ?? '').trim(), sourceUrl: String(data.get('sourceUrl') ?? '').trim(), takenOn: String(data.get('takenOn') ?? ''), archive: data.get('archive') === 'true', updatedAt: new Date().toISOString() }
    await db.insert(websiteImages).values({ id, ...values }).onConflictDoUpdate({ target: websiteImages.id, set: values })
    await publishSavedImage(id)
    return { success: true }
  } catch (error) { console.error('Website image save failed', error); return { error: 'The save could not be confirmed. Check the website in another tab before trying again.' } }
})
