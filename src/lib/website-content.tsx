import { Children, cloneElement, createContext, createElement, isValidElement, useContext } from 'react'
import type { ReactNode, ReactElement } from 'react'
import { Link } from '@tanstack/react-router'
import { z } from 'zod'
import { site, serviceCategories, courses, imagery, academyInstagram, appointmentServiceNames } from './brand'
import { academyPhotos } from './academy-media'
import { campaignPhotos, removedCampaignPhotoIds } from './campaign-media'
import { galleryOwnerPhotos } from './gallery-owner-media'
import { categoryPortfolioPhotos } from './category-portfolio-media'
import { currentAcademyPhoto } from './current-images'
import { photos, videos } from './business'
import { menuSections, membershipCardPrice } from './service-menu'
import { galleryVisualAssignments, inferSalonCategories, sameSalonCategories, salonGalleryCategoryIds } from './salon-gallery'
import { copyPages, defaultCopy, defaultActions } from './website-copy'

const text = z.string().trim().min(1, 'Enter a value.').max(5000, 'Use at most 5,000 characters.')
const short = z.string().trim().min(1, 'Enter a name.').max(200, 'Use at most 200 characters.')
const optional = z.string().max(5000, 'Use at most 5,000 characters.')
const https = z.string().max(2000).refine(value => { try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password && !/[\s\x00-\x1f]/.test(value) } catch { return false } }, 'Enter a complete HTTPS link without spaces or sign-in details.')
const mediaUrl = z.string().refine(value => /^\/(?!\/)[\w/%.?=&+-]+$/.test(value) || https.safeParse(value).success, 'Use an uploaded file address or a complete HTTPS link.')
const optionalMedia = z.union([z.literal(''), mediaUrl])
export const actionDestination = z.string().max(2000).refine(value => !value || /^\/(?!\/)[\w/%.?=&+#-]*$/.test(value) || /^#[\w-]+$/.test(value) || /^tel:\+?[\d ()-]{8,24}$/.test(value) || /^mailto:[^\s?@]+@[^\s?@]+\.[^\s?@]+$/.test(value) || https.safeParse(value).success, 'Use a website path (/services), #section, HTTPS, tel: or mailto: link; leave empty to keep the automatic link.')
function isInstagram(value: string) { try { const host = new URL(value).hostname; return host === 'instagram.com' || host === 'www.instagram.com' } catch { return false } }
const date = z.string().refine(value => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0,10) === value), 'Enter a valid date as YYYY-MM-DD, or leave empty.')
const price = z.number().int('Enter whole rupees.').min(0, 'Price cannot be negative.').max(10000000, 'Enter a price below ₹1,00,00,000.')
const category = z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/, 'Use a category ID made of lowercase letters, numbers and hyphens.')
const salonCategoryId = z.enum(salonGalleryCategoryIds)
const photo = z.object({ id: short, src: mediaUrl, alt: short, enabled: z.boolean().default(true), credit: z.string().trim().max(200), sourceUrl: z.union([z.literal(''), https]), date, isPromotion: z.boolean(), category: z.enum(['Nails','Bridal','Hair','Skin','Salon','Beauty','Academy']), salonCategories: z.array(salonCategoryId).max(7).optional(), sortOrder: z.number().int().min(0).max(100000).optional(), width: z.number().int().min(1).max(20000), height: z.number().int().min(1).max(20000) }).refine(p => !p.isPromotion || !!p.date, { message: 'Historical promotions need their original date.', path: ['date'] })
const film = z.object({ id: short, label: short, description: optional, enabled: z.boolean().default(true), credit: z.string().trim().max(200), isReplacement: z.boolean().default(false), url: z.union([z.literal(''), https]), src: optionalMedia, posterSrc: optionalMedia, posterAlt: optional, date, isPromotion: z.boolean(), category: z.enum(['Nails','Bridal','Hair','Skin','Salon','Beauty','Academy']) }).superRefine((v, ctx) => {
  if (!v.src && !v.url) ctx.addIssue({ code:'custom', path:['src'], message:'Add a playable video address or an original video link.' })
  if (v.posterSrc && !v.posterAlt.trim()) ctx.addIssue({ code:'custom', path:['posterAlt'], message:'Describe this video cover.' })
  if (v.isPromotion && !v.date) ctx.addIssue({ code:'custom', path:['date'], message:'Historical promotions need their original date.' })
})
const spotlightDefault = { enabled:true, src:'https://files.monstarx.app/pdp6m2imxo/public/uploads/chat/707t55yztt/IMG_1264.MOV', posterSrc:imagery.nails.src, posterAlt:imagery.nails.alt, label:'Spark Salon video', autoplay:false, loop:true }
const spotlight = z.object({ enabled:z.boolean(), src:optionalMedia, posterSrc:optionalMedia, posterAlt:optional, label:short, autoplay:z.boolean(), loop:z.boolean() }).superRefine((v,ctx) => {
  if (v.enabled && !v.src) ctx.addIssue({code:'custom',path:['src'],message:'Add a playable video address, or turn this video off.'})
  if (v.posterSrc && !v.posterAlt.trim()) ctx.addIssue({code:'custom',path:['posterAlt'],message:'Describe this video cover.'})
})
const academyDefaults = academyPhotos.map(p => ({...p,date:'',isPromotion:false,enabled:true,category:'Academy' as const}))
export const contentSchemas = {
  business: z.object({ name:short, tagline:short, address:text, phone:z.string().regex(/^\+?[\d ()-]{8,24}$/, 'Enter a phone number with 8–15 digits.').refine(v => v.replace(/\D/g,'').length >= 8 && v.replace(/\D/g,'').length <= 15, 'Use 8–15 digits.'), email:z.email('Enter a valid email address.'), academyEmail:z.union([z.literal(''),z.email('Enter a valid Academy email address.')]).default(''), whatsappNumber:z.string().regex(/^\d{8,15}$/, 'Enter 8–15 digits, including the country code; no + or spaces.'), instagram:https.refine(isInstagram,'Use an Instagram profile link.'), academyInstagram:https.refine(isInstagram,'Use an Instagram profile link.').default(academyInstagram) }),
  copy: z.array(z.object({page:z.enum(copyPages),original:text,replacement:text})).max(800).superRefine((rows,ctx) => { const keys=rows.map(r=>`${r.page}:${r.original}`); if(new Set(keys).size!==keys.length)ctx.addIssue({code:'custom',message:'Keep only one wording entry for each phrase on a page.'}) }),
  actions: z.array(z.object({page:z.enum(copyPages),original:short,label:short,destination:actionDestination})).max(300).superRefine((rows,ctx) => {const keys=rows.map(r=>`${r.page}:${r.original}`);if(new Set(keys).size!==keys.length)ctx.addIssue({code:'custom',message:'Keep only one entry for each button on a page.'})}),
  offerings: z.object({ membershipCardPrice:price, categories:z.array(z.object({id:category,name:short,line:short,description:text,imageKey:z.enum(['hero','hair','finishing','hairExtensions','mensStyling','skin','nails','bridal','academy','story','hairColor','hairColorSecondary','hairSmooth','hairSmoothSecondary','salonMood']).optional(),items:z.array(short).min(1).max(100)})).min(1,'Keep at least one service category.').max(30), menu:z.array(z.object({id:z.string().regex(/^[a-z0-9-]+$/,'Use lowercase letters, numbers and hyphens for the section ID.'),category,title:short,note:optional,rows:z.array(z.object({name:short,variant:z.string().max(200),nonMember:price,member:price})).min(1).max(200)})).max(100), courses:z.array(z.object({name:short,description:text,highlights:short})).max(100), appointmentServices:z.array(short).min(1,'Keep at least one appointment service.').max(100).default([...appointmentServiceNames]) }).superRefine((value,ctx) => {for(const [key,ids] of [['categories',value.categories.map(v=>v.id)],['menu',value.menu.map(v=>v.id)]] as const)if(new Set(ids).size!==ids.length)ctx.addIssue({code:'custom',path:[key],message:'Each category or section ID must be unique.'})}),
  media: z.object({
    photos:z.array(photo).max(150), videos:z.array(film).max(100),
    academyPhotos:z.array(photo).max(150).default(academyDefaults), academyVideos:z.array(film).max(100).default([]),
    spotlight:spotlight.default(spotlightDefault), featuredVideo:spotlight.default({...spotlightDefault,posterSrc:'',posterAlt:'',loop:false}),
    imageSettings:z.array(z.object({id:short,enabled:z.boolean()})).max(50).default([...Object.keys(imagery),'logo','academyArtwork'].map(id=>({id,enabled:true}))),
  }).superRefine((value,ctx)=>{for(const key of ['photos','videos','academyPhotos','academyVideos','imageSettings'] as const)if(new Set(value[key].map(v=>v.id)).size!==value[key].length)ctx.addIssue({code:'custom',path:[key],message:'Each media ID must be unique.'});const photoIds=[...value.photos,...value.academyPhotos].map(p=>p.id);const videoIds=[...value.videos,...value.academyVideos].map(v=>v.id);if(new Set(photoIds).size!==photoIds.length || new Set(videoIds).size!==videoIds.length)ctx.addIssue({code:'custom',message:'Salon and academy media must have different IDs.'})}),
}
export type ContentKey = keyof typeof contentSchemas
export type WebsiteContent = { [K in ContentKey]: z.infer<(typeof contentSchemas)[K]> }
export type WebsiteDocument = { id:string; value:string; revision:number; operationId:string; updatedAt:string; mediaRevision?:number }
export function isMediaOverrideNewer(image:{mediaRevision?:number;updatedAt?:string},document?:WebsiteDocument) {
  if(!document)return true
  if((document.mediaRevision??-1)>=0 && image.mediaRevision!==undefined)return image.mediaRevision>document.mediaRevision!
  return (image.updatedAt??'')>document.updatedAt
}
export const defaultContent:WebsiteContent = {
  business:{name:site.name,tagline:site.tagline,address:site.address,phone:site.phone,email:site.email,academyEmail:'',whatsappNumber:'917845173998',instagram:site.instagram,academyInstagram},
  copy:defaultCopy, actions:defaultActions,
  offerings:{membershipCardPrice,categories:serviceCategories.map(({id,name,line,description,items})=>({id,name,line,description,items:[...items]})),menu:menuSections.map(s=>({...s,note:s.note??'',rows:s.rows.map(r=>({...r,variant:r.variant??''}))})),courses:courses.map(c=>({...c})),appointmentServices:[...appointmentServiceNames]},
  media:{photos:[
    ...photos.map(({id,src,alt,credit,sourceUrl,date,isPromotion,category,width,height})=>{const row={id,src,alt,credit,sourceUrl,date:date.slice(0,10),isPromotion,category:category as 'Nails'|'Bridal'|'Hair',width,height,enabled:true as const};return {...row,salonCategories:inferSalonCategories(row)}}),
    ...campaignPhotos.map(({id,src,alt,credit,sourceUrl,date,isPromotion,category,width,height,enabled})=>{const row={id,src,alt,credit,sourceUrl,date,isPromotion,category,width,height,enabled};return {...row,salonCategories:inferSalonCategories(row)}}),
    ...galleryOwnerPhotos.map(({id,src,alt,credit,sourceUrl,date,isPromotion,category,width,height,enabled})=>{const row={id,src,alt,credit,sourceUrl,date,isPromotion,category,width,height,enabled};return {...row,salonCategories:inferSalonCategories(row)}}),
    ...([
      {id:'portfolio-finishing-mehendi',src:imagery.finishing.src,alt:imagery.finishing.alt,category:'Beauty' as const},
      {id:'portfolio-hair-extensions',src:imagery.hairExtensions.src,alt:imagery.hairExtensions.alt,category:'Hair' as const},
      {id:'portfolio-mens-styling',src:imagery.mensStyling.src,alt:imagery.mensStyling.alt,category:'Hair' as const},
      {id:'portfolio-skin',src:imagery.skin.src,alt:imagery.skin.alt,category:'Skin' as const},
      {id:'portfolio-nails',src:imagery.nails.src,alt:imagery.nails.alt,category:'Nails' as const},
      {id:'portfolio-bridal',src:imagery.bridal.src.split('?')[0]!,alt:imagery.bridal.alt,category:'Bridal' as const},
      {id:'portfolio-hair',src:imagery.hair.src,alt:imagery.hair.alt,category:'Hair' as const},
    ].map(p=>{const row={...p,credit:'Spark Salon',sourceUrl:'',date:'',isPromotion:false as const,width:768,height:1024,enabled:true as const};return {...row,salonCategories:inferSalonCategories(row)}})),
    ...categoryPortfolioPhotos.map((p) => ({ ...p })),
  ],videos:videos.map(v=>({id:v.id,label:v.label,description:v.description,credit:v.credit,isReplacement:false,url:v.url,src:v.src??'',posterSrc:v.poster?.src??'',posterAlt:v.poster?.alt??'',date:v.date.slice(0,10),isPromotion:v.isPromotion,category:v.category as 'Nails'|'Hair'|'Bridal',enabled:true})),academyPhotos:academyDefaults,academyVideos:[],spotlight:spotlightDefault,featuredVideo:{...spotlightDefault,posterSrc:'',posterAlt:'',loop:false},imageSettings:[...Object.keys(imagery),'logo','academyArtwork'].map(id=>({id,enabled:true}))},
}
export function resolveContent(documents:WebsiteDocument[]):WebsiteContent {
  const output={...defaultContent}
  for(const key of Object.keys(contentSchemas) as ContentKey[]) {
    const row=documents.find(d=>d.id===key)
    if(!row)continue
    try { const parsed=contentSchemas[key].safeParse(JSON.parse(row.value));if(parsed.success)Object.assign(output,{[key]:parsed.data}) }catch{/* Retain the preserved starting version. */}
  }
  const seededFront = defaultContent.media.photos.filter(photo => (photo.id.startsWith('owner-') || photo.id.startsWith('campaign-')) && !photo.id.startsWith('gallery-') && !output.media.photos.some(saved => saved.id === photo.id))
  if (seededFront.length) output.media = { ...output.media, photos: [...seededFront, ...output.media.photos] }
  // Owner gallery additions stay after existing photos so they do not lead the gallery.
  const seededGallery = defaultContent.media.photos.filter(photo => photo.id.startsWith('gallery-') && !output.media.photos.some(saved => saved.id === photo.id))
  if (seededGallery.length) output.media = { ...output.media, photos: [...output.media.photos, ...seededGallery] }
  const removed = new Set<string>(removedCampaignPhotoIds)
  if (output.media.photos.some(photo => removed.has(photo.id))) {
    output.media = { ...output.media, photos: output.media.photos.filter(photo => !removed.has(photo.id)) }
  }
  // Seed portfolio covers + category portfolio (mens set, extras, generated fill-ins) without overwriting admin choices.
  const portfolioExtras = defaultContent.media.photos.filter(
    (photo) =>
      (photo.id.startsWith('portfolio-') || photo.id.startsWith('generated-') || photo.id.startsWith('campaign-men-')) &&
      !output.media.photos.some((saved) => saved.id === photo.id),
  )
  if (portfolioExtras.length) output.media = { ...output.media, photos: [...output.media.photos, ...portfolioExtras] }
  output.media = {
    ...output.media,
    photos: output.media.photos.map(photo => {
      const visual = galleryVisualAssignments[photo.id]
      const inferred = inferSalonCategories(photo)
      const current = photo.salonCategories
      let salonCategories = current ?? visual ?? inferred
      // Correct legacy auto-tags from misnamed Gallery files (visual review). Admin overrides that
      // are not these exact legacy patterns are preserved.
      if (visual && current !== undefined) {
        const legacyWrong =
          (/^gallery-bridal-(1|2|3|4|6)$/.test(photo.id) && sameSalonCategories(current, ['makeup'])) ||
          (photo.id === 'gallery-bridal-8' &&
            (sameSalonCategories(current, ['makeup']) ||
              sameSalonCategories(current, ['finishing']) ||
              sameSalonCategories(current, ['makeup', 'finishing']))) ||
          (photo.id === 'gallery-salon-2' && sameSalonCategories(current, ['mens'])) ||
          (photo.id === 'gallery-salon-5' && (sameSalonCategories(current, []) || sameSalonCategories(current, ['skin'])))
        if (legacyWrong) salonCategories = visual
      }
      const leaveMensStyling = new Set(['portfolio-mens-groom-makeup', 'portfolio-mens-manicure', 'portfolio-mens-pedicure'])
      if (leaveMensStyling.has(photo.id)) salonCategories = salonCategories.filter(category => category !== 'mens')
      const leaveHairAtelier = new Set(['campaign-cut-1', 'portfolio-mens-haircut', 'portfolio-mens-hair-treatments', 'portfolio-mens-hair-spa', 'portfolio-mens-wig'])
      if (leaveHairAtelier.has(photo.id)) salonCategories = salonCategories.filter(category => category !== 'hair')
      const leaveBridalLooks = new Set(['campaign-bridal-mood-1', 'campaign-hero-new-5', 'campaign-hero-new-6'])
      if (leaveBridalLooks.has(photo.id)) salonCategories = salonCategories.filter(category => category !== 'makeup')
      const duplicateHairPortraits = new Set(['campaign-smooth-1', 'campaign-smooth-4', 'owner-hair-straight'])
      if (duplicateHairPortraits.has(photo.id)) salonCategories = salonCategories.filter(category => category !== 'hair' && category !== 'extensions')
      const stockNailFiledAsHair = new Set(['campaign-smooth-5'])
      if (stockNailFiledAsHair.has(photo.id)) salonCategories = salonCategories.filter(category => category !== 'hair' && category !== 'extensions')
      const replacedHair = (photo.id === 'portfolio-hair' || photo.id === 'portfolio-owner-hair') && (photo.src.includes('/photos/owner-hair.jpg') || photo.src.includes('9kkozqzhe0-img-0189'))
      const src = replacedHair ? imagery.hair.src : photo.src
      const duplicateAtelier = photo.id === 'portfolio-owner-hair' && (src.includes('/photos/hair-atelier.') || photo.src.includes('/photos/owner-hair.jpg') || photo.src.includes('9kkozqzhe0-img-0189'))
      return {
        ...photo,
        src,
        alt: replacedHair ? imagery.hair.alt : photo.alt,
        enabled: duplicateAtelier || duplicateHairPortraits.has(photo.id) || stockNailFiledAsHair.has(photo.id) ? false : photo.enabled,
        salonCategories: photo.id === 'portfolio-hair' ? ['hair'] : salonCategories,
      }
    }),
    academyPhotos: output.media.academyPhotos.map(photo => ({ ...photo, ...currentAcademyPhoto(photo.id, photo.src, photo.alt) })),
  }
  // Expand older wording/action drafts without changing their saved replacements.
  output.copy=[...defaultCopy.filter(d=>!output.copy.some(r=>r.page===d.page && r.original===d.original)),...output.copy]
  output.actions=[...defaultActions.filter(d=>!output.actions.some(r=>r.page===d.page && r.original===d.original)),...output.actions]
  // Keep Hair Extensions as its own category after Finishing Touches in older saved offerings.
  // Sync Skin & Beauty / Hair Atelier treatment lists to the current salon menus.
  {
    const defaultFinishing = defaultContent.offerings.categories.find(c => c.id === 'finishing')
    const defaultExtensions = defaultContent.offerings.categories.find(c => c.id === 'extensions')
    const defaultMens = defaultContent.offerings.categories.find(c => c.id === 'mens')
    const defaultById = Object.fromEntries(defaultContent.offerings.categories.map(c => [c.id, c]))
    let categories = output.offerings.categories.map(c => ({ ...c, items: [...c.items] }))
    for (const id of ['skin', 'hair', 'makeup', 'extensions', 'mens'] as const) {
      const current = categories.find(c => c.id === id)
      const next = defaultById[id]
      if (current && next) current.items = [...next.items]
    }
    const finishing = categories.find(c => c.id === 'finishing')
    if (finishing?.items.includes('Hair Extensions')) {
      finishing.items = finishing.items.filter(item => item !== 'Hair Extensions')
      if (!finishing.items.length) finishing.items = ['Mehendi']
      if (finishing.description.toLowerCase().includes('hair extension') && defaultFinishing) {
        finishing.description = defaultFinishing.description
      }
    }
    if (!categories.some(c => c.id === 'extensions') && defaultExtensions) {
      const finishingIndex = categories.findIndex(c => c.id === 'finishing')
      categories = [...categories]
      categories.splice(finishingIndex >= 0 ? finishingIndex + 1 : categories.length, 0, { ...defaultExtensions, items: [...defaultExtensions.items] })
    }
    if (!categories.some(c => c.id === 'mens') && defaultMens) {
      categories = [...categories, { ...defaultMens, items: [...defaultMens.items] }]
    }
    output.offerings = { ...output.offerings, categories }
    const settings = [...output.media.imageSettings]
    for (const id of ['hairExtensions', 'mensStyling'] as const) {
      if (!settings.some(item => item.id === id)) settings.push({ id, enabled: true })
    }
    if (settings.length !== output.media.imageSettings.length) {
      output.media = { ...output.media, imageSettings: settings }
    }
  }
  return output
}
const ContentContext=createContext<{content:WebsiteContent;documents:WebsiteDocument[];mediaRevision:number}>({content:defaultContent,documents:[],mediaRevision:-1})
export function WebsiteProvider({documents,mediaRevision,children}:{documents:WebsiteDocument[];mediaRevision:number;children:ReactNode}) {return <ContentContext.Provider value={{content:resolveContent(documents),documents,mediaRevision}}>{children}</ContentContext.Provider>}
export function useWebsite(){return useContext(ContentContext)}
export function useBrand(){
  const {content}=useWebsite(),b=content.business
  const whatsapp=(message:string)=>`https://wa.me/${b.whatsappNumber}?text=${encodeURIComponent(message)}`
  return {site:{...site,...b,phoneHref:`tel:${b.phone.replace(/[^+\d]/g,'')}`,directions:`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${b.name}, ${b.address}`)}`,handle:new URL(b.instagram).pathname.replaceAll('/',''),academyHandle:new URL(b.academyInstagram).pathname.replaceAll('/','')},whatsapp,appointmentWhatsApp:whatsapp(`Hello ${b.name}, I would like to enquire about an appointment.`)}
}
export function useOfferings(){
  const {content}=useWebsite(),data=content.offerings
  const categories=data.categories.map(c=>({...c,image:c.imageKey?imagery[c.imageKey]:(serviceCategories.find(s=>s.id===c.id)?.image??imagery.hair)}))
  const names=(data.appointmentServices?.length ? data.appointmentServices : [...appointmentServiceNames])
  return {...data,serviceCategories:categories,serviceNames:names,menuSections:data.menu,appointmentServices:names}
}
type EditableProps={children?:ReactNode;title?:ReactNode;label?:string;href?:string;to?:string;search?:unknown;hash?:string;target?:string;rel?:string;className?:string;'aria-label'?:string}
function nodeText(node:ReactNode):string{return Children.toArray(node).map(c=>typeof c==='string'?c:isValidElement<{children?:ReactNode}>(c)?nodeText(c.props.children):'').join('').trim()}
export function useWebsiteCopy(page:string){
  const {content}=useWebsite()
  const replacements=content.copy.filter(c=>(c.page==='all'||c.page===page)&&c.original!==c.replacement).sort((a,b)=>b.original.length-a.original.length)
  const replace=(value:string)=>{
    if(replacements.length){const pattern=replacements.map(r=>r.original.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');value=value.replace(new RegExp(pattern,'g'),match=>([...replacements].reverse().find(r=>r.original===match)?.replacement??match))}
    return value.split(site.name).join(content.business.name).split(site.tagline).join(content.business.tagline)
  }
  function walk(node:ReactNode):ReactNode{return Children.map(node,child=>{
    if(typeof child==='string')return replace(child)
    if(!isValidElement(child))return child
    const element=child as ReactElement<EditableProps>
    // Customer inputs, option values, errors and review messages are not marketing copy.
    if(['input','textarea','select','pre'].includes(String(element.type)))return element
    const props:EditableProps={}
    if(element.props.children!==undefined)props.children=walk(element.props.children)
    if(element.props.title!==undefined)props.title=walk(element.props.title)
    if(typeof element.props.label==='string')props.label=replace(element.props.label)
    if(element.type==='a'||element.type===Link){
      const original=nodeText(element.props.children)
      const action=[...content.actions].reverse().find(a=>a.page===page&&a.original===original)??content.actions.find(a=>a.page==='all'&&a.original===original)
      if(action){
        if(action.label!==action.original){props.children=[action.label,...Children.toArray(element.props.children).filter(c=>isValidElement(c)&&!nodeText(c))];if(element.props['aria-label'])props['aria-label']=action.label}
        if(action.destination){
          const {to:_to,href:_href,search:_search,hash:_hash,title,...rest}={...element.props,...props}
          if(action.destination.startsWith('/')){const url=new URL(action.destination,'https://spark-salon.monstarx.app');return createElement(Link,{...rest,...(typeof title==='string'?{title}:{}),key:element.key,to:url.pathname,search:((previous:Record<string,unknown>)=>({...previous,...Object.fromEntries(url.searchParams)})) as never,hash:url.hash.slice(1),target:undefined})}
          return createElement('a',{...rest,...(typeof title==='string'?{title}:{}),key:element.key,href:action.destination,rel:'noopener noreferrer'})
        }
      }
    }
    return cloneElement(element,props)
  })}
  return walk
}
