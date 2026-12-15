import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'
import { imagery, site } from '@/lib/brand'
import { photos, videos } from '@/lib/business'
import { academyPhotos } from '@/lib/academy-media'
import { campaignPhotos } from '@/lib/campaign-media'
import { galleryOwnerPhotos } from '@/lib/gallery-owner-media'
import { heroSlides } from '@/lib/hero-slides'
import { storyPhotos } from '@/lib/story-media'
import { isMediaOverrideNewer, useWebsite } from '@/lib/website-content'
import { currentAcademyPhoto, isRetiredAcademyImage as retiredAcademyImage, isStaleAcademyPhoto, isStaleSlotImage } from '@/lib/current-images'

const editorialLabels: Record<string, string> = {
  hero: 'Homepage hero · slide 1',
  hair: 'Hair atelier editorial',
  finishing: 'Finishing touches editorial',
  hairExtensions: 'Hair extensions editorial',
  mensStyling: "Men's styling editorial",
  skin: 'Skin & beauty editorial',
  nails: 'Nail art editorial',
  bridal: 'Bridal studio editorial',
  academy: 'Academy editorial',
  story: 'Our Story · salon reception',
  hairColor: 'Homepage · Hair colouring feature',
  hairColorSecondary: 'Homepage · Hair colouring secondary',
  hairSmooth: 'Homepage · Hair smoothening feature',
  hairSmoothSecondary: 'Homepage · Hair smoothening secondary',
  salonMood: 'Homepage · Salon experience',
}

export type ImageSlot = { id: string; label: string; src: string; alt: string; kind: 'editorial' | 'brand' | 'photo' | 'poster' }
export const imageSlots: ImageSlot[] = [
  ...Object.entries(imagery).map(([id, image]) => ({ id, label: editorialLabels[id] ?? `${id[0].toUpperCase()}${id.slice(1)} editorial`, ...image, kind: 'editorial' as const })),
  ...heroSlides.slice(1).map((slide, index) => ({
    id: `hero-slide-${index + 2}`,
    label: `Homepage hero · slide ${index + 2}`,
    src: slide.src,
    alt: slide.alt,
    kind: 'editorial' as const,
  })),
  ...storyPhotos.slice(1).map((photo) => ({
    id: photo.id,
    label: `Our Story · interior ${photo.id.replace('story-interior-', '')}`,
    src: photo.src,
    alt: photo.alt,
    kind: 'editorial' as const,
  })),
  { id:'logo',label:'Salon logo (header & footer)',src:site.logo,alt:'SPARK Salon & Academy official logo',kind:'brand' },
  { id:'academyArtwork',label:'Academy artwork',src:site.academyArtwork,alt:'Spark Academy brand artwork',kind:'brand' },
  { id:'share',label:'Social sharing image',src:'/og-image.jpg?v=auburn-og-2',alt:'Spark Salon | Beauty is an Art — auburn hero share card',kind:'brand' },
  { id:'favicon',label:'Website icon',src:'/favicon-32x32.png?v=4',alt:'SPARK SALON website icon',kind:'brand' },
  ...academyPhotos.map((p,i)=>({id:`photo-${p.id}`,label:`Academy gallery photograph ${i+1}`,src:p.src,alt:p.alt,kind:'photo' as const})),
  ...photos.map((p,i)=>({id:`photo-${p.id}`,label:`Salon photograph ${i+1} · ${p.category}`,src:p.src,alt:p.alt,kind:'photo' as const})),
  ...campaignPhotos.map((p,i)=>({id:`photo-${p.id}`,label:`Campaign photograph ${i+1} · ${p.focus}`,src:p.src,alt:p.alt,kind:'photo' as const})),
  ...galleryOwnerPhotos.map((p,i)=>({id:`photo-${p.id}`,label:`Salon gallery photograph ${i+1} · ${p.category}`,src:p.src,alt:p.alt,kind:'photo' as const})),
  ...videos.flatMap((v,i)=>v.poster?[{id:`poster-${v.id}`,label:`Film cover ${i+1} · ${v.label}`,src:v.poster.src,alt:v.poster.alt,kind:'poster' as const}]:[]),
]
export type ImageOverride = { id:string;url:string;alt:string;credit:string;sourceUrl:string;takenOn:string;archive:boolean;updatedAt?:string;mediaRevision?:number }
const ImageContext=createContext<ImageOverride[]>([])
export function ImageProvider({images,children}:{images:ImageOverride[];children:ReactNode}){return <ImageContext.Provider value={images}>{children}</ImageContext.Provider>}
const retiredEditorial = new Set([
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-hair-editorial.webp',
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-nail-editorial.webp',
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-bridal-editorial.webp',
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-academy-editorial.webp',
])
export function isRetiredAcademyImage(url: string) {
  return retiredAcademyImage(url)
}
export function useSiteImage(id:string,fallback:{src:string;alt:string}){
  const images=useContext(ImageContext)
  const {content}=useWebsite()
  const image=images.find(item=>item.id===id)
  const current=image && !retiredEditorial.has(image.url) && !isStaleSlotImage(id, image.url)?image:undefined
  return {...(current?{src:current.url,alt:current.alt}:fallback),enabled:content.media.imageSettings.find(item=>item.id===id)?.enabled!==false}
}
export function useImageRecord(id:string){return useContext(ImageContext).find(item=>item.id===id)}
export function useImageRecords(){return useContext(ImageContext)}
export function useEditorialImage(fallback:{src:string;alt:string}){const slot=imageSlots.find(item=>item.src===fallback.src);return useSiteImage(slot?.id??'',fallback)}
export function useAcademyPhotos(includeDisabled=false){
  const images=useContext(ImageContext),{content,documents}=useWebsite(),document=documents.find(d=>d.id==='media')
  return content.media.academyPhotos.filter(p=>includeDisabled||p.enabled).map(photo=>{
    const r=images.find(i=>i.id===`photo-${photo.id}`&&isMediaOverrideNewer(i,document)&&!isStaleAcademyPhoto(i.url))
    const shown=currentAcademyPhoto(photo.id, r?.url??photo.src, r?.alt??photo.alt)
    return r?{...photo,src:shown.src,alt:shown.alt,credit:r.credit,sourceUrl:r.sourceUrl,date:r.takenOn,isPromotion:r.archive}:{...photo,src:shown.src,alt:shown.alt}
  })
}
export function useSalonPhotos(includeDisabled=false){
  const images=useContext(ImageContext),{content,documents}=useWebsite(),document=documents.find(d=>d.id==='media')
  return content.media.photos.filter(p=>includeDisabled||p.enabled).map(photo=>{
    const r=images.find(i=>i.id===`photo-${photo.id}`&&isMediaOverrideNewer(i,document))
    return r?{...photo,src:r.url,alt:r.alt,credit:r.credit,sourceUrl:r.sourceUrl,date:r.takenOn,isPromotion:r.archive}:photo
  })
}
export function useSalonVideos(includeDisabled=false,academy=false){
  const images=useContext(ImageContext),{content,documents}=useWebsite(),document=documents.find(d=>d.id==='media')
  return (academy?content.media.academyVideos:content.media.videos).filter(v=>includeDisabled||v.enabled).map(video=>{
    const replacement=images.find(i=>i.id===`poster-${video.id}`&&isMediaOverrideNewer(i,document))
    const videoReplacement=images.find(i=>i.id===`video-${video.id}`&&isMediaOverrideNewer(i,document))
    const original=videos.find(v=>v.id===video.id)
    const poster=video.posterSrc?{src:video.posterSrc,alt:video.posterAlt,width:original?.poster?.width??900,height:original?.poster?.height??1200}:undefined
    const effectivePoster=videoReplacement&&!replacement?undefined:replacement?{src:replacement.url,alt:replacement.alt,width:poster?.width??900,height:poster?.height??1200}:poster
    return {...video,src:videoReplacement?.url??video.src,isReplacement:!!videoReplacement||video.isReplacement,replacedVideo:!!videoReplacement||video.isReplacement,poster:effectivePoster}
  })
}
export function useFeatureVideo(name:'spotlight'|'featuredVideo'){
  const {content,documents}=useWebsite(),images=useContext(ImageContext),document=documents.find(d=>d.id==='media')
  const id=name==='spotlight'?'home-spotlight':'gallery-feature'
  const film=content.media[name],replacement=images.find(i=>i.id===`video-${id}`&&isMediaOverrideNewer(i,document)),poster=images.find(i=>i.id===`poster-${id}`&&isMediaOverrideNewer(i,document))
  return {...film,src:replacement?.url??film.src,posterSrc:poster?.url??film.posterSrc,posterAlt:poster?.alt??film.posterAlt}
}
const marketingImageTypes = ['image/jpeg', 'image/png', 'image/webp'] as const
function isMarketingImageFile(file: File) {
  if (!file.size || file.size > 5 * 1024 * 1024) return false
  if (file.type === 'image/jpeg' && /\.jpe?g$/i.test(file.name)) return true
  if (file.type === 'image/png' && /\.png$/i.test(file.name)) return true
  if (file.type === 'image/webp' && /\.webp$/i.test(file.name)) return true
  return false
}
export function validateImageForm(data:FormData){
  const id=data.get('id'),alt=data.get('alt'),file=data.get('file'),slot=imageSlots.find(s=>s.id===id)
  if(!slot&&!(typeof id==='string'&&/^(photo|poster)-[\w-]{1,150}$/.test(id)))return 'Choose an image to replace.'
  if(data.get('mode')==='marketing'&&(!(file instanceof File)||!isMarketingImageFile(file)))return 'Choose a JPG, PNG or WebP image up to 5 MB.'
  if(typeof alt!=='string'||!alt.trim()||alt.trim().length>200)return 'Describe the image in 1 to 200 characters.'
  if(file instanceof File&&file.size){if(!marketingImageTypes.includes(file.type as (typeof marketingImageTypes)[number]))return 'Choose a JPG, PNG or WebP image.';if(file.size>5*1024*1024)return 'Choose an image smaller than 5 MB.'}
  if(typeof data.get('operationId')!=='string'||!/^[\w-]{36}$/.test(String(data.get('operationId'))))return 'Please start a new save from the editor.'
  if(slot?.kind==='photo'||String(id).startsWith('photo-')){
    const credit=data.get('credit'),source=data.get('sourceUrl'),date=data.get('takenOn')
    if(typeof credit!=='string'||!credit.trim()||credit.trim().length>200)return 'Enter a photo credit in 1 to 200 characters.'
    if(typeof source!=='string'||source.length>2000)return 'Enter a valid photo source link, or leave it empty.'
    if(source){try{if(new URL(source).protocol!=='https:')return 'Use an HTTPS photo source link.'}catch{return 'Enter a valid HTTPS photo source link.'}}
    if(typeof date!=='string'||(date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date)))return 'Choose a valid photograph date.'
    if(data.get('archive')==='true'&&!date)return 'Add the original date for historical promotional artwork.'
  }
  return null
}
export const imageFormSchema={safeParse(input:unknown){const message=input instanceof FormData?validateImageForm(input):'Choose an image to replace.';return message?{success:false as const,error:{issues:[{message}]}}:{success:true as const,data:input as FormData}}}
