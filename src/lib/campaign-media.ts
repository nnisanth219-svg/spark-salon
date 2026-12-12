/** Campaign / inspiration photography for image-led pages.
 *  Stock images are credited and must not be presented as Spark customer results.
 */
export type CampaignFocus = 'coloring' | 'smoothening' | 'styling' | 'haircut' | 'bridal' | 'skin' | 'salon'

export type CampaignPhoto = {
  id: string
  src: string
  alt: string
  credit: string
  sourceUrl: string
  category: 'Hair' | 'Bridal' | 'Skin' | 'Salon' | 'Beauty' | 'Nails'
  focus: CampaignFocus
  width: number
  height: number
  date: string
  isPromotion: false
  enabled: true
}

/** Campaign photo ids removed from the published gallery (keep filtered out of saved media). */
export const removedCampaignPhotoIds = [
  'campaign-color-1',
  'campaign-color-2',
  'campaign-color-3',
  'campaign-color-4',
  'campaign-color-5',
  'campaign-style-1',
  'campaign-smooth-3',
] as const

export const campaignPhotos: CampaignPhoto[] = [
  {
    id: 'campaign-smooth-1',
    src: '/photos/campaign/hair-smooth-owner.jpg',
    alt: 'Silky straight hair with a glossy smoothening finish',
    credit: 'Spark Salon',
    sourceUrl: '',
    category: 'Hair',
    focus: 'smoothening',
    width: 1500,
    height: 2000,
    date: '',
    isPromotion: false,
    enabled: true,
  },
  {
    id: 'campaign-smooth-2',
    src: '/photos/campaign/hair-smooth-gloss.jpg',
    alt: 'Campaign inspiration — glossy, smooth hair after professional finishing',
    credit: 'Pexels · Campaign inspiration',
    sourceUrl: 'https://www.pexels.com',
    category: 'Hair',
    focus: 'smoothening',
    width: 1600,
    height: 2000,
    date: '',
    isPromotion: false,
    enabled: true,
  },
  {
    id: 'campaign-smooth-4',
    src: '/photos/campaign/hair-smooth-owner-2.jpg',
    alt: 'Long glossy dark hair with a polished smooth finish',
    credit: 'Spark Salon',
    sourceUrl: '',
    category: 'Hair',
    focus: 'smoothening',
    width: 1500,
    height: 2000,
    date: '',
    isPromotion: false,
    enabled: true,
  },
  {
    id: 'campaign-smooth-5',
    src: '/photos/campaign/hair-smooth-1.jpg',
    alt: 'Campaign inspiration — soft, silky straight hair finish',
    credit: 'Unsplash · Campaign inspiration',
    sourceUrl: 'https://unsplash.com',
    category: 'Hair',
    focus: 'smoothening',
    width: 1400,
    height: 1800,
    date: '',
    isPromotion: false,
    enabled: true,
  },
  {
    id: 'campaign-cut-1',
    src: '/photos/campaign/hair-cut-1.jpg',
    alt: 'Campaign inspiration — precision haircut in a salon setting',
    credit: 'Unsplash · Campaign inspiration',
    sourceUrl: 'https://unsplash.com',
    category: 'Hair',
    focus: 'haircut',
    width: 1600,
    height: 2000,
    date: '',
    isPromotion: false,
    enabled: true,
  },
  {
    id: 'campaign-salon-1',
    src: '/photos/campaign/salon-1.jpg',
    alt: 'Campaign inspiration — calm, elevated salon atmosphere',
    credit: 'Pexels · Campaign inspiration',
    sourceUrl: 'https://www.pexels.com',
    category: 'Salon',
    focus: 'salon',
    width: 1600,
    height: 1067,
    date: '',
    isPromotion: false,
    enabled: true,
  },
  {
    id: 'campaign-skin-1',
    src: '/photos/campaign/skin-1.jpg',
    alt: 'Campaign inspiration — radiant skin and soft beauty finish',
    credit: 'Unsplash · Campaign inspiration',
    sourceUrl: 'https://unsplash.com',
    category: 'Skin',
    focus: 'skin',
    width: 1400,
    height: 1800,
    date: '',
    isPromotion: false,
    enabled: true,
  },
  {
    id: 'campaign-bridal-mood-1',
    src: '/photos/campaign/bridal-mood-1.jpg',
    alt: 'Campaign inspiration — soft bridal beauty mood',
    credit: 'Unsplash · Campaign inspiration',
    sourceUrl: 'https://unsplash.com',
    category: 'Bridal',
    focus: 'bridal',
    width: 1400,
    height: 1800,
    date: '',
    isPromotion: false,
    enabled: true,
  },
]

export const campaignImagery = {
  hairColor: {
    src: '/photos/campaign/hair-smooth-gloss.jpg',
    alt: 'Campaign inspiration — luminous dimensional colour with gloss',
  },
  hairColorSecondary: {
    src: '/photos/campaign/hair-smooth-owner.jpg',
    alt: 'Rich glossy hair colour with a polished finish',
  },
  hairSmooth: {
    src: '/photos/campaign/hair-smooth-owner.jpg',
    alt: 'Silky straight hair with a glossy smoothening finish',
  },
  hairSmoothSecondary: {
    src: '/photos/campaign/hair-smooth-owner-2.jpg',
    alt: 'Long glossy dark hair with a polished smooth finish',
  },
  salonMood: {
    src: '/photos/campaign/salon-1.jpg',
    alt: 'Campaign inspiration — elevated salon atmosphere',
  },
}
