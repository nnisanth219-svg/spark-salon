import { imageSlots } from '@/lib/site-images'
import type { ImageOverride } from '@/lib/site-images'
import { isMediaOverrideNewer, resolveContent } from '@/lib/website-content'
import type { WebsiteDocument } from '@/lib/website-content'
import { libraryImageSrc } from '@/lib/media-src'
import { currentAcademyPhoto, isStaleAcademyPhoto, isStaleSlotImage } from '@/lib/current-images'

export type LibraryImage={id:string;name:string;currentImage:string;appearsOn:string;replaceImageLink:string;imageDescription:string;collection:string}
const placements:Record<string,string>={hero:'Homepage · main banner',hair:'Homepage · signature treatments; Services · hair; Gallery',finishing:'Services · The Finishing Touches; Homepage · finishing category',hairExtensions:'Services · Hair Extensions',mensStyling:"Services · Men's Styling",skin:'Homepage · signature treatments; Services · skin; Gallery',nails:'Homepage · signature treatments; Services · nails; Gallery',bridal:'Homepage · bridal feature; Services · makeup; Bridal; Gallery',academy:'Homepage · academy; Academy · introduction',story:'Our Story · salon reception',hairColor:'Homepage · Signature Hair Colouring',hairColorSecondary:'Homepage · Signature Hair Colouring',hairSmooth:'Homepage · Hair Smoothening',hairSmoothSecondary:'Homepage · Hair Smoothening',salonMood:'Homepage · Salon Experience; Gallery',logo:'Header and footer on every page',academyArtwork:'Academy · brand artwork',share:'Social sharing image',favicon:'Browser tab icon'}
const retiredEditorial = new Set([
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-hair-editorial.webp',
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-nail-editorial.webp',
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-bridal-editorial.webp',
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-academy-editorial.webp',
])
function shownSlotImage(slot:{id:string;src:string;alt:string}, record?:ImageOverride) {
  if (!record || isStaleSlotImage(slot.id, record.url) || retiredEditorial.has(record.url)) return { currentImage: libraryImageSrc(slot.src), imageDescription: slot.alt }
  return { currentImage: libraryImageSrc(record.url), imageDescription: record.alt }
}
export function buildImageLibrary(images:ImageOverride[],documents:WebsiteDocument[]):LibraryImage[]{
  const {media}=resolveContent(documents),document=documents.find(d=>d.id==='media')
  const newer=(id:string)=>images.find(i=>i.id===id&&isMediaOverrideNewer(i,document))
  const destination=(id:string)=>`/admin?section=media#marketing-${id}`
  const fixed=imageSlots.filter(s=>s.kind==='editorial'||s.kind==='brand').map(slot=>{const r=images.find(i=>i.id===slot.id);const shown=shownSlotImage(slot,r);return {id:slot.id,name:slot.label,currentImage:shown.currentImage,imageDescription:shown.imageDescription,appearsOn:placements[slot.id]??'Website',collection:slot.kind==='brand'?'Logo & branding':'Banners & editorial images',replaceImageLink:destination(slot.id)}})
  const photoRows=([...media.photos.map(p=>({p,academy:false})),...media.academyPhotos.map(p=>({p,academy:true}))]).map(({p,academy},i)=>{
    const id=`photo-${p.id}`,found=newer(id),r=found&&!(academy&&isStaleAcademyPhoto(found.url))?found:undefined
    const shown=academy?currentAcademyPhoto(p.id, r?.url??p.src, r?.alt??p.alt):{src:r?.url??p.src,alt:r?.alt??p.alt}
    const salonIndex=media.photos.findIndex(photo=>photo.id===p.id)+1
    const ownerGallery=p.id.startsWith('gallery-')
    const appearsOn=academy
      ? 'Homepage and Academy · academy photograph collection and enlarged viewer'
      : ownerGallery
        ? `Homepage and Gallery · owner salon gallery${p.category==='Bridal'?'; Bridal · portfolio':p.category==='Academy'?' · Academy moments':''}`
        : `Homepage and Gallery · salon collection${p.category==='Bridal'?'; Bridal · portfolio':''}`
    return {id,name:`${academy?'Academy gallery photograph':ownerGallery?'Salon gallery photograph':'Salon photograph'} ${academy?media.academyPhotos.findIndex(photo=>photo.id===p.id)+1:salonIndex} · ${p.category}${p.enabled?'':' · hidden'}`,currentImage:libraryImageSrc(shown.src),imageDescription:shown.alt,appearsOn,collection:academy?'Academy photographs':ownerGallery?'Salon gallery photographs':'Salon photographs',replaceImageLink:destination(id)}
  })
  const films=[...media.videos.map(v=>({v,placement:'Homepage and Gallery · salon video stories'})),...media.academyVideos.map(v=>({v,placement:'Academy · academy video stories'}))]
  const covers=films.filter(({v})=>v.posterSrc||newer(`poster-${v.id}`)).map(({v,placement})=>{const id=`poster-${v.id}`,r=newer(id);return{id,name:`Video cover · ${v.label}`,currentImage:libraryImageSrc(r?.url??v.posterSrc),imageDescription:r?.alt??v.posterAlt,appearsOn:`${placement} · cover`,collection:'Video covers',replaceImageLink:destination(id)}})
  const videos=films.map(({v,placement})=>{const id=`video-${v.id}`,r=newer(id);return{id,name:`Playable video · ${v.label}`,currentImage:libraryImageSrc(r?.url??v.src),imageDescription:v.label,appearsOn:placement,collection:'Playable videos (direct MP4 addresses)',replaceImageLink:`/admin?section=media#media-video-${v.id}`}})
  const features=([['home-spotlight',media.spotlight,'Homepage · salon film spotlight'],['gallery-feature',media.featuredVideo,'Gallery · featured film']] as const).flatMap(([key,v,placement])=>{
    const coverId=`poster-${key}`,cover=newer(coverId),videoId=`video-${key}`,video=newer(videoId)
    const result:LibraryImage[]=[{id:videoId,name:`Playable video · ${placement}`,currentImage:libraryImageSrc(video?.url??v.src),imageDescription:v.label,appearsOn:placement,collection:'Playable videos (direct MP4 addresses)',replaceImageLink:'/admin?section=media#edit-media'}]
    if(cover?.url||v.posterSrc)result.push({id:coverId,name:`Video cover · ${placement}`,currentImage:libraryImageSrc(cover?.url??v.posterSrc),imageDescription:cover?.alt??v.posterAlt,appearsOn:placement,collection:'Video covers',replaceImageLink:destination(coverId)})
    return result
  })
  return [...fixed,...photoRows,...covers,...videos,...features]
}
