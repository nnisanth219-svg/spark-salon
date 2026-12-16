/** Service-category IDs used for Salon portfolio galleries (click a category → related photos). */
export const salonGalleryCategoryIds = ['skin', 'hair', 'nails', 'makeup', 'finishing', 'extensions', 'mens'] as const
export type SalonGalleryCategoryId = (typeof salonGalleryCategoryIds)[number]

export const salonGalleryLabels: Record<SalonGalleryCategoryId, string> = {
  skin: 'Skin & Beauty',
  hair: 'The Hair Atelier',
  nails: 'Nail Art',
  makeup: 'Makeup Artistry',
  finishing: 'The Finishing Touches',
  extensions: 'Hair Extensions',
  mens: "Men's Styling",
}

export const salonGalleryIntros: Record<SalonGalleryCategoryId, string> = {
  skin: 'Facial rituals, skin care and beauty treatments — every photograph assigned to this collection.',
  hair: 'Cuts, colour, smoothening, spa and treatments from The Hair Atelier.',
  nails: 'Nail art, extensions and polish finishes from the Spark nail desk.',
  makeup: 'Bridal, party and professional makeup looks brought to life in the studio.',
  finishing: 'Mehendi and finishing details that complete the occasion.',
  extensions: 'Length, volume and extension finishes styled to feel like your own.',
  mens: "Men's haircuts, beard styling, grooming and groom-ready polish.",
}

type PhotoLike = { id: string; alt?: string; category?: string; src?: string }

/**
 * Visual review of existing Gallery assets (filenames were often misleading).
 * Used as the default assignment when CMS has not stored salonCategories yet.
 * Leave empty arrays for academy / interiors / promos (manual admin review).
 */
export const galleryVisualAssignments: Record<string, SalonGalleryCategoryId[]> = {
  // Misnamed “bridal” files — certificate presentations (Academy), not makeup
  'gallery-bridal-1': [],
  'gallery-bridal-2': [],
  'gallery-bridal-3': [],
  'gallery-bridal-4': [],
  'gallery-bridal-6': [],
  // True bridal / occasion makeup portraits
  'gallery-bridal-5': ['makeup'],
  'gallery-bridal-7': ['makeup'],
  'gallery-bridal-9': ['makeup'],
  'gallery-bridal-10': ['makeup'],
  // Misnamed “bridal” — long glossy smoothening result
  'gallery-bridal-8': ['hair', 'extensions'],
  'gallery-hair-1': ['hair', 'extensions'],
  'gallery-beauty-1': ['makeup'],
  'gallery-academy-1': [],
  'gallery-academy-2': [],
  'gallery-academy-3': [],
  'gallery-salon-1': [],
  'gallery-salon-2': [], // kids car chair — leave for admin
  'gallery-salon-3': [],
  'gallery-salon-4': [],
  'gallery-salon-5': [], // treatment bed stays out of Skin & Beauty
  'campaign-cut-1': [], // black-and-white salon interior is not a Hair Atelier result
  // Same two portraits are already shown as gallery-hair-1 and gallery-bridal-8.
  'campaign-smooth-1': [],
  'campaign-smooth-4': [],
  'owner-hair-straight': [],
  // Stock pink-nail photo was filed as a silky-hair finish. Not a hair extension.
  'campaign-smooth-5': [],
  // Sherwani, manicure and pedicure stay with makeup / nails, not Men’s Styling.
  'portfolio-mens-groom-makeup': ['makeup'],
  'portfolio-mens-manicure': ['nails'],
  'portfolio-mens-pedicure': ['nails'],
  // Stock campaign frames are not Spark bridal work.
  'campaign-bridal-mood-1': [],
  'campaign-hero-new-5': [],
  'campaign-hero-new-6': [],
  'gallery-salon-6': [],
  'gallery-salon-7': [],
  'gallery-salon-promo-1': [],
}

/**
 * Infer portfolio categories from existing gallery metadata.
 * Academy / pure interiors / promos stay unassigned for manual review.
 */
export function inferSalonCategories(photo: PhotoLike): SalonGalleryCategoryId[] {
  const id = photo.id.toLowerCase()
  if (Object.prototype.hasOwnProperty.call(galleryVisualAssignments, photo.id)) {
    return galleryVisualAssignments[photo.id]!
  }
  if (Object.prototype.hasOwnProperty.call(galleryVisualAssignments, id)) {
    return galleryVisualAssignments[id]!
  }

  const alt = (photo.alt ?? '').toLowerCase()
  const cat = (photo.category ?? '').toLowerCase()
  const src = (photo.src ?? '').toLowerCase()
  const blob = `${id} ${alt} ${cat} ${src}`

  // Explicit asset overrides
  if (src.includes('finishing-mehendi') || id.includes('finishing-mehendi')) return ['finishing']
  if (src.includes('hair-extensions') || id.includes('hair-extensions')) return ['extensions']
  if (src.includes('mens-styling') || id.includes('mens-styling')) return ['mens']
  if (src.includes('owner-nails') || id.includes('owner-nails')) return ['nails']
  if (src.includes('owner-bridal') || id.includes('owner-bridal')) return ['makeup']
  if (src.includes('hair-atelier') || id === 'portfolio-hair') return ['hair']
  if (src.includes('owner-hair') || id.includes('owner-hair')) return ['hair', 'extensions']

  if (/academy/.test(blob)) return []
  if (/promo|membership|discount/.test(blob)) return []

  // Generic salon interiors — leave for admin
  if (cat === 'salon' || /^gallery-salon-/.test(id) || /salon-1\.jpg|salon atmosphere|reception|waiting lounge/.test(blob)) {
    return []
  }

  if (cat === 'nails' || /nail|gel polish|soft gel|polygel|acrylic/.test(blob)) return ['nails']

  if (cat === 'skin' || /facial|detan|radiant skin|skin care|glowing skin|treatment bed/.test(blob)) return ['skin']

  if (/groom makeup|groom styling/.test(blob)) return ['makeup']
  // Bridal / beauty looks: henna on hands is finishing, but the portrait stays Makeup Artistry
  if (cat === 'bridal' || /bridal|temple jewellery|maang tikka|wedding look|party makeup|makeup|beauty look|soft glam/.test(blob)) {
    if (/mehendi|henna/.test(blob)) return ['makeup', 'finishing']
    return ['makeup']
  }

  if (/mehendi|henna/.test(blob)) return ['finishing']

  if (/beard|men.?s (precision )?haircut|men-groom|hero-new-2|hero-new-4|mens /.test(blob) || /\bmens\b|\bmen’s\b|\bmen's\b/.test(blob)) {
    return ['mens']
  }

  if (/hair extension|tape extension|clip-in/.test(blob)) return ['extensions']

  if (cat === 'hair' || /hair|smooth|keratin|colour|color|blowout|layer cut|spa|botox|straight/.test(blob)) {
    // Long glossy finishes also suit Hair Extensions browsing
    if (/smooth|silky|glossy|voluminous|straight|long/.test(blob)) return ['hair', 'extensions']
    return ['hair']
  }

  if (cat === 'beauty') return ['makeup']

  return []
}

export function isSalonGalleryCategory(value: string): value is SalonGalleryCategoryId {
  return (salonGalleryCategoryIds as readonly string[]).includes(value)
}

/** True when two category lists contain the same ids (order-independent). */
export function sameSalonCategories(a: readonly string[] | undefined, b: readonly string[] | undefined) {
  const left = [...(a ?? [])].sort().join(',')
  const right = [...(b ?? [])].sort().join(',')
  return left === right
}
