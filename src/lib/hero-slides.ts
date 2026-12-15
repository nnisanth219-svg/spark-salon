import { imagery, type EditorialImage } from '@/lib/brand'

export type HeroSlide = EditorialImage & {
  id: string
  focus: 'women' | 'men' | 'beauty'
  objectPosition?: string
  /** contain = full subject visible on charcoal; cover = fill frame for landscape shots */
  fit?: 'contain' | 'cover'
}

/**
 * Homepage cover slides.
 * Slide 1 keeps the site hero (admin-overridable).
 * Slides 2–6 are dedicated new campaign frames (not reused gallery/site photos).
 */
export const heroSlides: HeroSlide[] = [
  {
    id: 'women-colour',
    src: imagery.hero.src,
    alt: imagery.hero.alt,
    focus: 'women',
    objectPosition: '72% center',
    fit: 'cover',
  },
  {
    id: 'men-grooming',
    src: '/photos/campaign/hero-new-2.jpg',
    alt: 'Men’s precision haircut and grooming in a luxury salon finish',
    focus: 'men',
    objectPosition: '72% center',
    fit: 'cover',
  },
  {
    id: 'women-smooth',
    src: '/photos/campaign/hero-new-3.jpg',
    alt: 'Women’s glossy smoothened hair with a polished salon finish',
    focus: 'women',
    objectPosition: '70% center',
    fit: 'cover',
  },
  {
    id: 'men-cut',
    src: '/photos/campaign/hero-new-4.jpg',
    alt: 'Modern men’s haircut and groomed beard portrait',
    focus: 'men',
    objectPosition: '70% center',
    fit: 'cover',
  },
  {
    id: 'women-style',
    src: '/photos/campaign/hero-new-5.jpg',
    alt: 'Auburn layered blowout with soft glam makeup',
    focus: 'women',
    objectPosition: '72% center',
    fit: 'cover',
  },
  {
    id: 'beauty-finish',
    src: '/photos/campaign/hero-new-6.jpg',
    alt: 'Professional beauty makeup and sleek occasion hairstyling',
    focus: 'beauty',
    objectPosition: '70% center',
    fit: 'cover',
  },
]
