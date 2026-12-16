import { createServerFn } from '@tanstack/react-start'
import { eq, notLike, sql } from 'drizzle-orm'
import { getDb } from '@/lib/db'
import { websitePublication, websiteDocuments, websiteImages } from '@/db/schema'
import { getEditorAccess, getWebsiteDraft } from './site-editor'
import { contentSchemas } from '@/lib/website-content'
import type { ContentKey } from '@/lib/website-content'
import { parseSnapshot } from '@/lib/cms'
import type { PublishedSnapshot } from '@/lib/cms'
import { legacyWebsiteWritesAllowed, legacyWebsiteReadOnlyMessage } from '@/lib/legacy-editor-policy.server'

export const getWebsiteSnapshot = createServerFn({method:'GET'}).validator((input:{preview?:boolean})=>input).handler(async ({data}):Promise<PublishedSnapshot> => {
  if (data.preview) {
    const draft = await getWebsiteDraft()
    return {...draft, publicationRevision:-1, publishedAt:''}
  }
  const db = await getDb()
  // Public reads must never synchronize the admin index or rewrite saved media.
  // Current image rows remain live immediately, including authorized library saves.
  const row = await db.select().from(websitePublication).where(eq(websitePublication.id,'website')).get()
  if (!row) throw new Error('Published website content is temporarily unavailable.')
  const images = await db.select().from(websiteImages).where(notLike(websiteImages.id, 'asset-%'))
  return {...parseSnapshot(row.snapshot), images, publicationRevision:row.publishedRevision, publishedAt:row.publishedAt}
})
export const getPublicationStatus = createServerFn({method:'GET'}).handler(async () => {
  const access = await getEditorAccess()
  if (!access.admin) throw new Error('Administrator access is required.')
  const db = await getDb()
  const row = await db.select().from(websitePublication).where(eq(websitePublication.id,'website')).get()
  if (!row) throw new Error('Publication status is unavailable.')
  return {draftRevision:row.draftRevision,publishedRevision:row.publishedRevision,publishedAt:row.publishedAt,operationId:row.operationId}
})
export const publishWebsite = createServerFn({method:'POST'}).validator((input:{revision:number;operationId:string})=>input).handler(async ({data})=>{
  if (!legacyWebsiteWritesAllowed()) return {error:legacyWebsiteReadOnlyMessage}
  const access = await getEditorAccess()
  if (!access.admin) return {error:'Administrator access is required.'}
  if (!Number.isInteger(data.revision) || data.revision<0 || !/^[\w-]{36}$/.test(data.operationId)) return {error:'Refresh publication status before publishing.'}
  const db = await getDb()
  const current = await db.select().from(websitePublication).where(eq(websitePublication.id,'website')).get()
  if (current?.operationId===data.operationId) return {success:true,publishedAt:current.publishedAt}
  if (current?.draftRevision!==data.revision) return {error:'The saved draft changed in another window. Refresh publication status and preview the latest draft before publishing.'}
  const documents = await db.select().from(websiteDocuments)
  for (const document of documents) {
    if (!Object.hasOwn(contentSchemas,document.id)) continue
    try { if (!contentSchemas[document.id as ContentKey].safeParse(JSON.parse(document.value)).success) return {error:`The ${document.id} section needs correction. Open that editor and save it before publishing.`} }
    catch { return {error:'A saved section needs correction before publishing.'} }
  }
  try {
    const saved = await db.update(websitePublication).set({
      snapshot:sql`json_object('images',json(COALESCE((SELECT json_group_array(json_object('id',id,'url',url,'alt',alt,'updatedAt',updated_at,'operationId',operation_id,'credit',credit,'sourceUrl',source_url,'takenOn',taken_on,'archive',json(CASE WHEN archive THEN 'true' ELSE 'false' END),'mediaRevision',media_revision)) FROM website_images WHERE id NOT LIKE 'asset-%'),'[]')),'documents',json(COALESCE((SELECT json_group_array(json_object('id',id,'value',value,'revision',revision,'mediaRevision',media_revision,'operationId',operation_id,'updatedAt',updated_at)) FROM website_documents),'[]')),'mediaRevision',COALESCE((SELECT revision FROM website_media_revision WHERE id='media'),-1))`,
      publishedRevision:data.revision,publishedAt:new Date().toISOString(),operationId:data.operationId,
    }).where(sql`${websitePublication.id}='website' AND ${websitePublication.draftRevision}=${data.revision}`).returning({publishedAt:websitePublication.publishedAt})
    if (!saved.length) return {error:'The draft changed while publishing. Nothing was published by this attempt. Refresh status and preview the saved draft again.'}
    return {success:true,publishedAt:saved[0].publishedAt}
  } catch (error) {console.error('Website publication could not be confirmed',error);return {error:'Publishing could not be confirmed. Check publication status before another attempt.'}}
})