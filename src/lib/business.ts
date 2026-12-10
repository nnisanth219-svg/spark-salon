import reference from './business-reference.json'
import selection from '../business-selection.json'

interface Source { id: string; url: string; label: string; kind: string }
interface Photo { id: string; src: string; alt: string; credit: string; sourceId: string; width: number; height: number; role: string }
interface Video { id: string; src?: string; url: string; title: string; description: string; credit: string; sourceId: string; posterPhotoId: string; embedUrl?: string }
interface Content { id: string; sourceId: string; kind: string; title: string; text: string; publishedAt: string; photoIds: string[]; videoIds: string[] }
interface BusinessReference {
  name: { value: string }; phone: { value: string }; address: { value: string }; action: { value: string }; actionLabel: string;
  introduction: string; story: string; photos: Photo[]; videos: Video[]; content: Content[]; sources: Source[];
}
const profile: BusinessReference = reference
const sourceById = new Map(profile.sources.map(source => [source.id, source]))
const chosenPhotos = profile.photos.filter(photo => selection.photoIds.includes(photo.id))
const chosenVideos = profile.videos.filter(video => selection.videoIds.includes(video.id))
const selectedContent = profile.content.filter(content => content.kind === 'about' || content.photoIds.some(id => selection.photoIds.includes(id)) || content.videoIds.some(id => selection.videoIds.includes(id)))

export function sourceUrl(sourceId: string) { return sourceById.get(sourceId)?.url ?? profile.action.value }
export function contentFor(sourceId: string) { return selectedContent.find(content => content.sourceId === sourceId) }
export function displayDate(date: string) { return date ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(date)) : '' }

const ownerPortfolio = [
  { id: 'owner-bridal-braid', src: '/photos/owner-bridal-braid.jpg', alt: 'Bridal braid dressed with jasmine and hair jewellery', credit: 'Spark Salon', sourceId: '', width: 1500, height: 2000, role: 'photo', sourceUrl: '', date: '', isPromotion: false, category: 'Bridal' as const },
  { id: 'owner-hair-straight', src: '/photos/owner-hair-straight.jpg', alt: 'Long, straight dark brown hair with a glossy finish', credit: 'Spark Salon', sourceId: '', width: 1500, height: 2000, role: 'photo', sourceUrl: '', date: '', isPromotion: false, category: 'Hair' as const },
]
export const photos = [...ownerPortfolio, ...chosenPhotos.filter(photo => photo.role !== 'video-poster').map(photo => ({
  ...photo,
  sourceUrl: sourceUrl(photo.sourceId),
  date: contentFor(photo.sourceId)?.publishedAt ?? '',
  isPromotion: /SPECIAL OFFER|FREE NAIL ART/i.test(contentFor(photo.sourceId)?.text ?? ''),
  category: /BRIDAL/i.test(contentFor(photo.sourceId)?.text ?? '') ? 'Bridal' as const : 'Nails' as const,
}))]
export type SalonPhoto = (typeof photos)[number]
export const videos = chosenVideos.map(video => ({
  ...video,
  poster: chosenPhotos.find(photo => photo.id === video.posterPhotoId),
  date: contentFor(video.sourceId)?.publishedAt ?? '',
  category: /BRIDAL|big day/i.test(video.description) ? 'Bridal' : /HAIR|BOTOX/i.test(video.description) ? 'Hair' : 'Nails',
  isPromotion: /SPECIAL OFFER|Limited Period Offer/i.test(video.description),
  label: /BRAZILIAN BOTOX/i.test(video.description) ? 'Brazilian Botox hair treatment' : /Hair Botox/i.test(video.description) ? 'A hair transformation, up close' : /HD makeup/i.test(video.description) ? 'Bridal beauty in the details' : /Party Makeup/i.test(video.description) ? 'Made for your big day' : /BRIDAL MAKEUP/i.test(video.description) ? 'Your bridal look, brought to life' : /Sofgel/i.test(video.description) ? 'Nail extensions, in motion' : 'A fresh set. A little sparkle.',
}))

const addressPost = selectedContent.find(content => /New Housing Unit/i.test(content.text)) ?? selectedContent.find(content => /📍.*\n?HIG/i.test(content.text))
const captionAddress = addressPost?.text.match(/📍\s*(?:SPARK SALON(?: & ACADEMY)?\s*\n)?([\s\S]*?)(?=\n\s*(?:📞|📅|✨|#)|$)/iu)?.[1].trim().replace(/\s*\n\s*/g, ' ').replace(/\.$/, '') ?? ''
const address = profile.address.value || captionAddress
const city = address.match(/Thanjavur/i)?.[0] ?? ''
export const business = {
  name: profile.name.value,
  phone: profile.phone.value,
  phoneHref: `tel:${profile.phone.value.replace(/[^+\d]/g, '')}`,
  instagram: profile.action.value,
  instagramLabel: profile.actionLabel,
  handle: new URL(profile.action.value).pathname.replaceAll('/', ''),
  address,
  city,
  directions: address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}` : '',
  introduction: profile.introduction,
  story: profile.story,
}

const about = selectedContent.find(content => content.kind === 'about')?.text ?? profile.introduction
const categories = about.split('\n').find(line => line.includes('|'))?.split('|').map(label => label.trim()) ?? []
export const services = categories.map(label => {
  const key = /SKIN/i.test(label) ? 'skin' : /BRIDAL/i.test(label) ? 'bridal' : /NAIL/i.test(label) ? 'nails' : 'hair'
  const matchingContent = selectedContent.filter(content => content.kind !== 'about' && (key === 'skin' ? false : key === 'bridal' ? /bridal|big day/i.test(content.text) : key === 'nails' ? /nail/i.test(content.text) : /hair botox|brazilian botox/i.test(content.text)))
  const text = matchingContent.map(content => content.text).join('\n')
  const expressions: Record<string, RegExp> = {
    nails: /Soft\s?Gel Extension|Temporary Extension|Nail Extensions?|Nail Art|Gel Polish|Toe Polish/gi,
    bridal: /HD & Airbrush Makeup|Traditional & Reception Looks|Professional Hairstyling|Elegant Saree Draping|Party Makeup/gi,
    hair: /Brazilian Botox Hair Treatment|Hair Botox/gi,
  }
  const treatments = [...new Set((text.match(expressions[key] ?? /$a/g) ?? []).map(value => value.toLowerCase().replace(/^nail extension$/, 'nail extensions')))].map(value => value.replace(/\b\w/g, letter => letter.toUpperCase()).replace(/\bHd\b/g, 'HD'))
  const descriptions: Record<string, string> = {
    hair: 'A fresh chapter for your hair. Explore smoothing and shine with our hair Botox treatments.',
    nails: 'From understated polish to expressive nail art. Find a shape, finish and design that feels like you.',
    bridal: 'For the moments you’ll remember. Bridal and reception looks, with makeup, hairstyling and saree draping.',
    skin: 'Make a little room for yourself. Talk to our team about the skin care available at the salon.',
  }
  return { key, name: key === 'skin' ? 'Skin care' : label.replace(/\b\w+/g, word => word[0].toUpperCase() + word.slice(1).toLowerCase()), description: descriptions[key], treatments, sourceUrl: sourceUrl(matchingContent[0]?.sourceId ?? '') }
})
export const heroPhoto = photos.find(photo => photo.category === 'Nails' && !photo.isPromotion)
export const bridalPhoto = photos.find(photo => photo.category === 'Bridal')
