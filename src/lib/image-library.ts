import { imageSlots } from '@/lib/site-images'
import type { ImageOverride } from '@/lib/site-images'
import { isMediaOverrideNewer, resolveContent } from '@/lib/website-content'
import type { WebsiteDocument } from '@/lib/website-content'
import { libraryImageSrc } from '@/lib/media-src'
import { currentAcademyPhoto, isStaleAcademyPhoto, isStaleSlotImage } from '@/lib/current-images'

/** Admin sidebar sections that can list replaceable photographs. */
export type AdminImagePage =
  | 'home'
  | 'about'
  | 'services'
  | 'bridal'
  | 'academy'
  | 'gallery'
  | 'contact'
  | 'appointment'
  | 'pricing'
  | 'shared'

export type LibraryImage = {
  id: string
  name: string
  currentImage: string
  appearsOn: string
  pages: AdminImagePage[]
  replaceImageLink: string
  imageDescription: string
  collection: string
}

const allSitePages: AdminImagePage[] = [
  'home',
  'about',
  'services',
  'bridal',
  'academy',
  'gallery',
  'contact',
  'appointment',
  'pricing',
]

const slotPages: Record<string, AdminImagePage[]> = {
  hero: ['home'],
  'hero-slide-2': ['home'],
  'hero-slide-3': ['home'],
  'hero-slide-4': ['home'],
  'hero-slide-5': ['home'],
  'hero-slide-6': ['home'],
  hair: ['home', 'services', 'pricing'],
  finishing: ['home', 'services', 'pricing'],
  hairExtensions: ['home', 'services', 'pricing'],
  mensStyling: ['home', 'services', 'pricing'],
  skin: ['home', 'services', 'pricing'],
  nails: ['home', 'services', 'pricing'],
  bridal: ['home', 'services', 'bridal', 'pricing'],
  academy: ['home', 'academy'],
  story: ['about'],
  'story-interior-1': ['about'],
  'story-interior-2': ['about'],
  'story-interior-3': ['about'],
  'story-interior-4': ['about'],
  'story-interior-5': ['about'],
  hairColor: ['home', 'pricing'],
  hairColorSecondary: ['home'],
  hairSmooth: ['home'],
  hairSmoothSecondary: ['home'],
  salonMood: ['home', 'gallery'],
  logo: [...allSitePages, 'shared'],
  academyArtwork: ['academy', 'shared'],
  share: ['shared'],
  favicon: ['shared'],
}

const placements: Record<string, string> = {
  hero: 'Homepage · hero slide 1',
  'hero-slide-2': 'Homepage · hero slide 2',
  'hero-slide-3': 'Homepage · hero slide 3',
  'hero-slide-4': 'Homepage · hero slide 4',
  'hero-slide-5': 'Homepage · hero slide 5',
  'hero-slide-6': 'Homepage · hero slide 6',
  hair: 'Homepage · signature treatments; Salon · hair; Service Menu',
  finishing: 'Salon · The Finishing Touches; Service Menu',
  hairExtensions: 'Salon · Hair Extensions; Service Menu',
  mensStyling: "Salon · Men's Styling; Service Menu",
  skin: 'Homepage · signature treatments; Salon · skin; Service Menu',
  nails: 'Homepage · signature treatments; Salon · nails; Service Menu',
  bridal: 'Homepage · bridal feature; Salon · makeup; Bridal; Service Menu',
  academy: 'Homepage · academy; Academy · introduction',
  story: 'About / Our Story · salon reception',
  'story-interior-1': 'About / Our Story · interior 1',
  'story-interior-2': 'About / Our Story · interior 2',
  'story-interior-3': 'About / Our Story · interior 3',
  'story-interior-4': 'About / Our Story · interior 4',
  'story-interior-5': 'About / Our Story · interior 5',
  hairColor: 'Homepage · Signature Hair Colouring; Service Menu · hair tile',
  hairColorSecondary: 'Homepage · Signature Hair Colouring',
  hairSmooth: 'Homepage · Hair Smoothening',
  hairSmoothSecondary: 'Homepage · Hair Smoothening',
  salonMood: 'Homepage · Salon Experience',
  logo: 'Header and footer on every page',
  academyArtwork: 'Academy · brand artwork',
  share: 'Social sharing image',
  favicon: 'Browser tab icon',
}

const retiredEditorial = new Set([
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-hair-editorial.webp',
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-nail-editorial.webp',
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-bridal-editorial.webp',
  'https://files.monstarx.app/pdp6m2imxo/public/images/spark-academy-editorial.webp',
])

function shownSlotImage(slot: { id: string; src: string; alt: string }, record?: ImageOverride) {
  if (!record || isStaleSlotImage(slot.id, record.url) || retiredEditorial.has(record.url)) {
    return { currentImage: libraryImageSrc(slot.src), imageDescription: slot.alt }
  }
  return { currentImage: libraryImageSrc(record.url), imageDescription: record.alt }
}

function labelPages(pages: AdminImagePage[]) {
  const names: Record<AdminImagePage, string> = {
    home: 'Homepage',
    about: 'About',
    services: 'Salon',
    bridal: 'Bridal',
    academy: 'Academy',
    gallery: 'Gallery',
    contact: 'Contact',
    appointment: 'Appointment',
    pricing: 'Service Menu',
    shared: 'Shared',
  }
  return pages.map((page) => names[page]).join('; ')
}

function salonPhotoPages(category: string): AdminImagePage[] {
  const pages: AdminImagePage[] = ['home', 'gallery', 'services']
  if (category === 'Bridal') pages.push('bridal')
  if (category === 'Academy') pages.push('academy')
  return pages
}

export function buildImageLibrary(images: ImageOverride[], documents: WebsiteDocument[]): LibraryImage[] {
  const { media } = resolveContent(documents)
  const document = documents.find((d) => d.id === 'media')
  const newer = (id: string) => images.find((i) => i.id === id && isMediaOverrideNewer(i, document))
  const destination = (id: string) => `/admin?section=media#marketing-${id}`

  const fixed = imageSlots
    .filter((s) => s.kind === 'editorial' || s.kind === 'brand')
    .map((slot) => {
      const r = images.find((i) => i.id === slot.id)
      const shown = shownSlotImage(slot, r)
      const pages = slotPages[slot.id] ?? (slot.kind === 'brand' ? (['shared'] as AdminImagePage[]) : (['home'] as AdminImagePage[]))
      return {
        id: slot.id,
        name: slot.label,
        currentImage: shown.currentImage,
        imageDescription: shown.imageDescription,
        appearsOn: placements[slot.id] ?? labelPages(pages),
        pages,
        collection: slot.kind === 'brand' ? 'Logo & branding' : 'Banners & editorial images',
        replaceImageLink: destination(slot.id),
      }
    })

  const photoRows = (
    [...media.photos.map((p) => ({ p, academy: false as const })), ...media.academyPhotos.map((p) => ({ p, academy: true as const }))]
  ).map(({ p, academy }) => {
    const id = `photo-${p.id}`
    const found = newer(id)
    const r = found && !(academy && isStaleAcademyPhoto(found.url)) ? found : undefined
    const shown = academy
      ? currentAcademyPhoto(p.id, r?.url ?? p.src, r?.alt ?? p.alt)
      : { src: r?.url ?? p.src, alt: r?.alt ?? p.alt }
    const salonIndex = media.photos.findIndex((photo) => photo.id === p.id) + 1
    const ownerGallery = p.id.startsWith('gallery-')
    const pages: AdminImagePage[] = academy ? ['home', 'academy'] : salonPhotoPages(p.category)
    const appearsOn = academy
      ? 'Homepage and Academy · academy photograph collection and enlarged viewer'
      : ownerGallery
        ? `Homepage, Gallery and Salon · owner salon gallery${p.category === 'Bridal' ? '; Bridal · portfolio' : p.category === 'Academy' ? ' · Academy moments' : ''}`
        : `Homepage, Gallery and Salon · salon collection${p.category === 'Bridal' ? '; Bridal · portfolio' : ''}`
    return {
      id,
      name: `${academy ? 'Academy gallery photograph' : ownerGallery ? 'Salon gallery photograph' : 'Salon photograph'} ${academy ? media.academyPhotos.findIndex((photo) => photo.id === p.id) + 1 : salonIndex} · ${p.category}${p.enabled ? '' : ' · hidden'}`,
      currentImage: libraryImageSrc(shown.src),
      imageDescription: shown.alt,
      appearsOn,
      pages,
      collection: academy ? 'Academy photographs' : ownerGallery ? 'Salon gallery photographs' : 'Salon photographs',
      replaceImageLink: destination(id),
    }
  })

  const films = [
    ...media.videos.map((v) => ({ v, placement: 'Homepage, Gallery and Salon · salon video stories', pages: ['home', 'gallery', 'services'] as AdminImagePage[] })),
    ...media.academyVideos.map((v) => ({ v, placement: 'Academy · academy video stories', pages: ['academy'] as AdminImagePage[] })),
  ]
  const covers = films
    .filter(({ v }) => v.posterSrc || newer(`poster-${v.id}`))
    .map(({ v, placement, pages }) => {
      const id = `poster-${v.id}`
      const r = newer(id)
      return {
        id,
        name: `Video cover · ${v.label}`,
        currentImage: libraryImageSrc(r?.url ?? v.posterSrc),
        imageDescription: r?.alt ?? v.posterAlt,
        appearsOn: `${placement} · cover`,
        pages,
        collection: 'Video covers',
        replaceImageLink: destination(id),
      }
    })
  const videos = films.map(({ v, placement, pages }) => {
    const id = `video-${v.id}`
    const r = newer(id)
    return {
      id,
      name: `Playable video · ${v.label}`,
      currentImage: libraryImageSrc(r?.url ?? v.src),
      imageDescription: v.label,
      appearsOn: placement,
      pages,
      collection: 'Playable videos (direct MP4 addresses)',
      replaceImageLink: `/admin?section=media#media-video-${v.id}`,
    }
  })

  const features = (
    [
      ['home-spotlight', media.spotlight, 'Homepage · salon film spotlight', ['home'] as AdminImagePage[]],
      ['gallery-feature', media.featuredVideo, 'Gallery · featured film', ['gallery'] as AdminImagePage[]],
    ] as const
  ).flatMap(([key, v, placement, pages]) => {
    const coverId = `poster-${key}`
    const cover = newer(coverId)
    const videoId = `video-${key}`
    const video = newer(videoId)
    const result: LibraryImage[] = [
      {
        id: videoId,
        name: `Playable video · ${placement}`,
        currentImage: libraryImageSrc(video?.url ?? v.src),
        imageDescription: v.label,
        appearsOn: placement,
        pages: [...pages],
        collection: 'Playable videos (direct MP4 addresses)',
        replaceImageLink: '/admin?section=media#edit-media',
      },
    ]
    if (cover?.url || v.posterSrc) {
      result.push({
        id: coverId,
        name: `Video cover · ${placement}`,
        currentImage: libraryImageSrc(cover?.url ?? v.posterSrc),
        imageDescription: cover?.alt ?? v.posterAlt,
        appearsOn: placement,
        pages: [...pages],
        collection: 'Video covers',
        replaceImageLink: destination(coverId),
      })
    }
    return result
  })

  return [...fixed, ...photoRows, ...covers, ...videos, ...features]
}
