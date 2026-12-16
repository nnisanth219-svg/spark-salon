import { createServerFn } from '@tanstack/react-start'
import { and, eq } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { storeUploadedFile } from '@/lib/upload-file.server'
import { websiteDocuments, websiteImages, websiteMediaRevision } from '@/db/schema'
import { getEditorAccess } from './site-editor'
import { contentSchemas } from '@/lib/website-content'
import type { ContentKey } from '@/lib/website-content'
import { validateInput } from '@/lib/monstarx/validation'
import { mediaUploadSchema } from '@/lib/media-input'
import { legacyWebsiteWritesAllowed, legacyWebsiteReadOnlyMessage } from '@/lib/legacy-editor-policy.server'

export const getWebsiteDocuments = createServerFn({method:'GET'}).handler(async () => {
  const access = await getEditorAccess()
  if (!access.admin) throw new Error('Administrator access is required.')
  const db = await getDb()
  return await db.select().from(websiteDocuments)
})
export const saveWebsiteDocument = createServerFn({method:'POST'}).validator((input:{id:ContentKey; value:unknown; revision:number; operationId:string; mediaRevision?:number}) => input).handler(async ({data}) => {
  if (!legacyWebsiteWritesAllowed()) return {error:legacyWebsiteReadOnlyMessage}
  const { publishSavedDocument } = await import('@/lib/live-publication.server')
  const access = await getEditorAccess()
  if (!access.admin) return {error:'Administrator access is required.'}
  if (!Object.hasOwn(contentSchemas,data.id) || !Number.isInteger(data.revision) || data.revision < 0 || !/^[\w-]{36}$/.test(data.operationId)) return {error:'Please reopen this editor before saving.'}
  const checked = validateInput<unknown>(contentSchemas[data.id],data.value)
  if (!checked.ok) return {error:checked.error}
  const db = await getDb()
  try {
    const current = await db.select().from(websiteDocuments).where(eq(websiteDocuments.id,data.id)).get()
    if (current?.operationId === data.operationId) {
      await publishSavedDocument(data.id)
      return {success:true, revision:current.revision}
    }
    if (data.id === 'media') {
      const mediaState = await db.select().from(websiteMediaRevision).where(eq(websiteMediaRevision.id, 'media')).get()
      if (!Number.isInteger(data.mediaRevision) || data.mediaRevision !== mediaState?.revision) return {error:'Website photo or video replacements changed while this draft was open. Your draft is kept. Open Website admin in a new tab to review the latest collection before editing again.'}
    }
    const values = {value:JSON.stringify(checked.data),operationId:data.operationId,updatedAt:new Date().toISOString(),revision:data.revision+1,mediaRevision:data.id === 'media' ? data.mediaRevision! : -1}
    const saved = data.revision === 0
      ? await db.insert(websiteDocuments).values({id:data.id,...values}).onConflictDoNothing().returning()
      : await db.update(websiteDocuments).set(values).where(and(eq(websiteDocuments.id,data.id),eq(websiteDocuments.revision,data.revision))).returning()
    if (!saved.length) return {error:'This section changed in another window. Your draft is kept here. Open the saved version below and compare before saving again.'}
    await publishSavedDocument(data.id)
    return {success:true,revision:values.revision}
  } catch (error) {
    if (data.id === 'media') {
      const mediaState = await db.select().from(websiteMediaRevision).where(eq(websiteMediaRevision.id, 'media')).get().catch(() => undefined)
      if (mediaState && mediaState.revision !== data.mediaRevision) return {error:'Website photo or video replacements changed while this draft was open. Your draft is kept. Open Website admin in a new tab to review the latest collection before editing again.'}
    }
    console.error('Website content save could not be confirmed',error); return {error:'The save could not be confirmed. Use Check saved version before another save.'}
  }
})
export const inspectWebsiteDocument = createServerFn({method:'GET'}).validator((input:{id:ContentKey;operationId:string}) => input).handler(async ({data}) => {
  const access = await getEditorAccess()
  if (!access.admin) return {error:'Administrator access is required.'}
  const db = await getDb()
  const row = await db.select().from(websiteDocuments).where(eq(websiteDocuments.id,data.id)).get()
  return {saved:!!data.operationId && row?.operationId === data.operationId, document:row ?? null}
})
export const uploadLibraryMedia = createServerFn({method:'POST'}).validator((input:unknown) => {
  if (!(input instanceof FormData)) throw new Error('Choose a media file.')
  return input
}).handler(async ({data}) => {
  if (!legacyWebsiteWritesAllowed()) return {error:legacyWebsiteReadOnlyMessage}
  const access = await getEditorAccess()
  if (!access.admin) return {error:'Administrator access is required.'}
  const checked = validateInput(mediaUploadSchema, data)
  if (!checked.ok) return {error:checked.error}
  const file = data.get('file') as File, operationId = String(data.get('operationId'))
  const db = await getDb(), id = `asset-${operationId}`
  const previous = await db.select().from(websiteImages).where(eq(websiteImages.id,id)).get()
  if (previous) return {success:true,url:previous.url}
  const bytes = await file.arrayBuffer(), h = new Uint8Array(bytes.slice(0,12))
  const valid = file.type === 'image/jpeg' ? h[0]===255 && h[1]===216 && h[2]===255 : file.type === 'image/png' ? [137,80,78,71,13,10,26,10].every((n,i)=>h[i]===n) : file.type === 'image/webp' ? String.fromCharCode(...h.slice(0,4))==='RIFF' && String.fromCharCode(...h.slice(8,12))==='WEBP' : String.fromCharCode(...h.slice(4,8))==='ftyp'
  if (!valid) return {error:'The file contents do not match its format. Choose a valid media file.'}
  const ext = file.type === 'video/mp4' ? 'mp4' : file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp'
  try {
    const url = await storeUploadedFile(`public/website/library/${operationId}.${ext}`, bytes, file.type)
    await db.insert(websiteImages).values({id,url,alt:file.name.slice(0,200),credit:'',sourceUrl:'',takenOn:'',archive:false,operationId,updatedAt:new Date().toISOString()}).onConflictDoNothing()
    return {success:true,url}
  } catch (error) {console.error('Media upload could not be confirmed',error); return {error:'Upload could not be confirmed. Check saved upload before trying again.'}}
})