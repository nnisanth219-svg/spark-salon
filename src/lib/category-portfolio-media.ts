import type { SalonGalleryCategoryId } from './salon-gallery'

/** Existing on-disk photographs seeded into Salon category galleries (no file duplication). */
export type CategoryPortfolioPhoto = {
  id: string
  src: string
  alt: string
  category: 'Nails' | 'Bridal' | 'Hair' | 'Skin' | 'Salon' | 'Beauty' | 'Academy'
  salonCategories: SalonGalleryCategoryId[]
  width: number
  height: number
  credit: string
  sourceUrl: string
  date: string
  isPromotion: false
  enabled: true
}

const base = {
  credit: 'Spark Salon',
  sourceUrl: '',
  date: '',
  isPromotion: false as const,
  enabled: true as const,
  width: 900,
  height: 1200,
}

/** Men’s styling set already on disk under /photos/mens/ — was unused by the public gallery. */
export const mensPortfolioPhotos: CategoryPortfolioPhoto[] = [
  {
    ...base,
    id: 'portfolio-mens-haircut',
    src: '/photos/mens/haircut.jpg',
    alt: 'Men’s precision haircut and styling in a black and gold salon chair',
    category: 'Hair',
    salonCategories: ['mens'],
  },
  {
    ...base,
    id: 'portfolio-mens-beard',
    src: '/photos/mens/beard-styling.jpg',
    alt: 'Beard styling with clippers and comb in a luxury salon',
    category: 'Hair',
    salonCategories: ['mens'],
  },
  {
    ...base,
    id: 'portfolio-mens-groom-makeup',
    src: '/photos/mens/groom-makeup.jpg',
    alt: 'Groom makeup and styling for a wedding sherwani look',
    category: 'Bridal',
    salonCategories: ['makeup'],
  },
  {
    ...base,
    id: 'portfolio-mens-facial',
    src: '/photos/mens/facial.jpg',
    alt: 'Men’s facial treatment with a charcoal mask in the spa room',
    category: 'Skin',
    salonCategories: ['mens', 'skin'],
  },
  {
    ...base,
    id: 'portfolio-mens-hair-treatments',
    src: '/photos/mens/hair-treatments.jpg',
    alt: 'Men’s hair treatment and conditioning service',
    category: 'Hair',
    salonCategories: ['mens'],
  },
  {
    ...base,
    id: 'portfolio-mens-hair-spa',
    src: '/photos/mens/hair-spa.jpg',
    alt: 'Men’s hair spa and scalp care ritual',
    category: 'Hair',
    salonCategories: ['mens'],
  },
  {
    ...base,
    id: 'portfolio-mens-head-massage',
    src: '/photos/mens/head-massage.jpg',
    alt: 'Relaxing men’s head massage at the salon',
    category: 'Hair',
    salonCategories: ['mens'],
  },
  {
    ...base,
    id: 'portfolio-mens-manicure',
    src: '/photos/mens/manicure.jpg',
    alt: 'Men’s manicure and nail grooming at a gold-trimmed station',
    category: 'Nails',
    salonCategories: ['nails'],
  },
  {
    ...base,
    id: 'portfolio-mens-pedicure',
    src: '/photos/mens/pedicure.jpg',
    alt: 'Men’s pedicure and foot grooming service',
    category: 'Nails',
    salonCategories: ['nails'],
  },
  {
    ...base,
    id: 'portfolio-mens-wig',
    src: '/photos/mens/wig-service.jpg',
    alt: 'Men’s hair styling and wig service consultation',
    category: 'Hair',
    salonCategories: ['mens'],
  },
]

/** Campaign men’s frames present on disk but not previously listed in campaignPhotos. */
export const extraCampaignPortfolioPhotos: CategoryPortfolioPhoto[] = [
  {
    ...base,
    id: 'campaign-men-groom-2',
    src: '/photos/campaign/men-groom-2.jpg',
    alt: 'Men’s grooming portrait with a sharp fade and beard finish',
    category: 'Hair',
    salonCategories: ['mens'],
    width: 1200,
    height: 1500,
  },
  {
    ...base,
    id: 'campaign-men-groom-3',
    src: '/photos/campaign/men-groom-3.jpg',
    alt: 'Modern men’s haircut and beard styling portrait',
    category: 'Hair',
    salonCategories: ['mens'],
    width: 1200,
    height: 1500,
  },
]

/** Client bridal portraits for Makeup Artistry. */
export const bridalMakeupPortfolioPhotos: CategoryPortfolioPhoto[] = [
  {
    ...base,
    id: 'portfolio-bridal-makeup-1',
    src: '/photos/bridal/bridal-makeup-1.jpg',
    alt: 'South Indian bridal look with red silk saree, jasmine gajra and temple jewellery',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 1200,
    height: 1600,
  },
  {
    ...base,
    id: 'portfolio-bridal-makeup-2',
    src: '/photos/bridal/bridal-makeup-2.jpg',
    alt: 'Joyful bridal portrait in red Kanchipuram saree with jasmine and gold jewellery',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 1200,
    height: 1600,
  },
  {
    ...base,
    id: 'portfolio-bridal-makeup-4',
    src: '/photos/bridal/bridal-makeup-4.jpg',
    alt: 'Bridal close-up adjusting jhumkas with maang tikka and jasmine gajra',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 1200,
    height: 1600,
  },
  {
    ...base,
    id: 'portfolio-bridal-makeup-5',
    src: '/photos/bridal/bridal-makeup-5.jpg',
    alt: 'Bridal close-up in a green and purple silk saree with temple jewellery and a maang tikka',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 682,
    height: 1024,
  },
  {
    ...base,
    id: 'portfolio-bridal-makeup-6',
    src: '/photos/bridal/bridal-makeup-6.jpg',
    alt: 'Bridal portrait in a green and purple silk saree with stacked bangles and jasmine',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 682,
    height: 1024,
  },
  {
    ...base,
    id: 'portfolio-bridal-makeup-7',
    src: '/photos/bridal/bridal-makeup-7.jpg',
    alt: 'Bridal braid dressed with a long jasmine gajra, jhumkas and a purple silk saree',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 682,
    height: 1024,
  },
  {
    ...base,
    id: 'portfolio-bridal-makeup-8',
    src: '/photos/bridal/bridal-makeup-8.jpg',
    alt: 'Smiling bridal portrait in a green and purple silk saree with a gold necklace',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 682,
    height: 1024,
  },
  {
    ...base,
    id: 'portfolio-bridal-makeup-9',
    src: '/photos/bridal/bridal-makeup-9.jpg',
    alt: 'Bridal look in a green and purple silk saree with temple jewellery and jasmine',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 682,
    height: 1024,
  },
]

/** Owner bridal / hair frames that belong in category portfolios. */
export const ownerCategoryPhotos: CategoryPortfolioPhoto[] = [
  {
    ...base,
    id: 'portfolio-owner-bridal',
    src: '/photos/owner-bridal.jpg',
    alt: 'Bridal makeup and hairstyling with temple jewellery',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 1500,
    height: 2000,
  },
  {
    ...base,
    id: 'portfolio-owner-bridal-alt',
    src: '/photos/owner-bridal-alt.jpg',
    alt: 'Alternate bridal beauty portrait with soft glam makeup',
    category: 'Bridal',
    salonCategories: ['makeup'],
    width: 1500,
    height: 2000,
  },
  {
    ...base,
    id: 'portfolio-owner-hair',
    src: '/photos/hair-atelier.svg',
    alt: 'Glossy chestnut hair with a full fringe and a smooth salon finish',
    category: 'Hair',
    salonCategories: ['hair', 'extensions'],
    width: 1000,
    height: 790,
  },
]

/** AI-generated fill-ins only where the existing Gallery lacked enough matching photographs. */
export const generatedCategoryPhotos: CategoryPortfolioPhoto[] = [
  {
    ...base,
    id: 'generated-finishing-mehendi-2',
    src: '/photos/generated/finishing-mehendi-2.jpg',
    alt: 'Bridal mehendi on both palms with dense floral mandala patterns and gold bangles',
    category: 'Beauty',
    salonCategories: ['finishing'],
  },
  {
    ...base,
    id: 'generated-finishing-mehendi-3',
    src: '/photos/generated/finishing-mehendi-3.jpg',
    alt: 'Intricate bridal mehendi on hand and forearm against black and gold silk',
    category: 'Beauty',
    salonCategories: ['finishing'],
  },
  {
    ...base,
    id: 'generated-skin-facial-1',
    src: '/photos/generated/skin-facial-1.jpg',
    alt: 'Facial treatment with a cream mask applied in the Spark skin care room',
    category: 'Skin',
    salonCategories: ['skin'],
  },
  {
    ...base,
    id: 'generated-skin-glow-1',
    src: '/photos/generated/skin-glow-1.jpg',
    alt: 'Radiant glowing skin after a professional facial ritual',
    category: 'Skin',
    salonCategories: ['skin'],
  },
]

export const categoryPortfolioPhotos: CategoryPortfolioPhoto[] = [
  ...bridalMakeupPortfolioPhotos,
  ...mensPortfolioPhotos,
  ...extraCampaignPortfolioPhotos,
  ...ownerCategoryPhotos,
  ...generatedCategoryPhotos,
]
