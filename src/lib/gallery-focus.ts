import { campaignPhotos, type CampaignFocus } from './campaign-media'

export type GalleryFocus =
  | 'all'
  | 'coloring'
  | 'smoothening'
  | 'styling'
  | 'bridal'
  | 'haircut'
  | 'skin'
  | 'salon'

export const galleryFocusOptions: { value: GalleryFocus; label: string }[] = [
  { value: 'all', label: 'All looks' },
  { value: 'coloring', label: 'Hair Coloring' },
  { value: 'smoothening', label: 'Hair Smoothening' },
  { value: 'styling', label: 'Hair Styling' },
  { value: 'bridal', label: 'Bridal' },
  { value: 'haircut', label: 'Haircuts' },
  { value: 'skin', label: 'Skin and Beauty' },
  { value: 'salon', label: 'Salon Interior' },
]

const campaignFocusById = new Map(campaignPhotos.map((photo) => [photo.id, photo.focus as CampaignFocus]))

/** Map a salon photograph to a gallery focus filter. Campaign ids win; otherwise use category + keywords. */
export function photoGalleryFocus(photo: { id: string; category: string; alt?: string }): GalleryFocus[] {
  const campaign = campaignFocusById.get(photo.id)
  if (campaign === 'coloring') return ['coloring']
  if (campaign === 'smoothening') return ['smoothening']
  if (campaign === 'styling') return ['styling']
  if (campaign === 'haircut') return ['haircut']
  if (campaign === 'bridal') return ['bridal']
  if (campaign === 'skin') return ['skin']
  if (campaign === 'salon') return ['salon']

  const category = photo.category
  const text = `${photo.id} ${photo.alt ?? ''}`.toLowerCase()

  if (category === 'Bridal') return ['bridal']
  if (category === 'Salon') return ['salon']
  if (category === 'Skin' || category === 'Beauty') return ['skin']
  if (category === 'Academy') return ['bridal', 'skin']
  if (category === 'Nails') return ['skin']

  if (category === 'Hair') {
    if (/color|colour|balayage|highlight|brunette|caramel|dye|global/.test(text)) return ['coloring']
    if (/smooth|keratin|straight|gloss|silk/.test(text)) return ['smoothening']
    if (/cut|haircut|trim/.test(text)) return ['haircut']
    return ['styling', 'smoothening']
  }

  return ['styling']
}

export function matchesGalleryFocus(
  photo: { id: string; category: string; alt?: string },
  focus: GalleryFocus | string,
): boolean {
  if (focus === 'all' || focus === 'beauty' || focus === 'nails' || focus === 'hair') {
    if (focus === 'all' || focus === 'beauty') return true
    if (focus === 'nails') return photo.category === 'Nails'
    if (focus === 'hair') return photo.category === 'Hair' || photoGalleryFocus(photo).some((f) => f === 'coloring' || f === 'smoothening' || f === 'styling' || f === 'haircut')
  }
  if (focus === 'bridal') return photoGalleryFocus(photo).includes('bridal') || photo.category === 'Bridal'
  if (focus === 'skin') return photoGalleryFocus(photo).includes('skin') || photo.category === 'Skin' || photo.category === 'Beauty' || photo.category === 'Nails'
  if (focus === 'salon') return photoGalleryFocus(photo).includes('salon') || photo.category === 'Salon'
  return photoGalleryFocus(photo).includes(focus as GalleryFocus)
}
