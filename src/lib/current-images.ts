// Current website images. Automatic placeholder and stand-in addresses are not owner replacements.
export const currentHero = {
  src: '/photos/campaign/hero-new-1.jpg',
  alt: 'Glossy auburn layered blowout with soft glam makeup',
}

export const academyCertificatePhotos: Record<string, { src: string; alt: string }> = {
  'academy-1': { src: '/photos/owner-academy-1.jpg', alt: 'Spark Academy student receiving a course certificate in the salon' },
  'academy-2': { src: '/photos/owner-academy-2.jpg', alt: 'Spark Academy student in a purple kurta holding a course certificate' },
  'academy-3': { src: '/photos/owner-academy-3.jpg', alt: 'Spark Academy student in a teal dress holding a course certificate' },
  'academy-4': { src: '/photos/owner-academy-4.jpg', alt: 'Spark Academy student in a pink saree holding a course certificate' },
  'academy-5': { src: '/photos/owner-academy-5.jpg', alt: 'Spark Academy graduate holding an advanced makeup course certificate' },
}

const retiredAcademyImages = [
  'spark-academy-editorial.webp',
  'spark-hair-editorial.webp',
  'spark-skin-editorial.webp',
  'spark-nail-editorial.webp',
  'spark-bridal-editorial.webp',
  'spark-skin-model-glow.webp',
]

export function isRetiredAcademyImage(url: string) {
  return retiredAcademyImages.some(name => url.includes(name))
}

export function isPlaceholderImage(url: string) {
  return url.includes('/placeholders/') || url.includes('/public/ai/')
}

export function isStaleSlotImage(id: string, url: string) {
  if (!url) return true
  if (isPlaceholderImage(url)) return true
  // Keep older/cropped hero files from replacing the current wide auburn campaign hero.
  if (
    id === 'hero' &&
    (url.includes('/photos/owner-hero.jpg') ||
      url.includes('/photos/owner-hero-auburn.jpg') ||
      url.includes('/hero-model.jpg') ||
      url.includes('spark-obsidian-beauty') ||
      (url.includes('/photos/owner-hero') && !url.includes('hero-new-1')))
  ) {
    return true
  }
  // Finishing touches now uses the mehendi editorial, not the shared hair photo.
  if (id === 'finishing' && (url.includes('/photos/owner-hair.jpg') || url.includes('v=finishing'))) return true
  // Hair Atelier uses the chestnut fringe portrait, not the previous smoothening photo
  // or the saved back-of-head upload that is still published on the live site.
  if (id === 'hair' && (url.includes('/photos/owner-hair.jpg') || url.includes('hair-atelier.jpg') || url.includes('9kkozqzhe0-img-0189'))) return true
  // Silky / glossy feature uses the wide salon portrait stored as text so MonstarX can import it.
  if (id === 'hairSmooth' && (url.includes('/photos/campaign/hair-smooth-owner.jpg') || url.includes('hair-silky-gloss.jpg'))) return true
  if (id === 'bridal' && (url.includes('spark-bridal-editorial.webp') || (url.includes('/photos/owner-bridal.jpg') && !url.includes('v=studio2')))) return true
  if (id === 'logo' && (url.includes('spark-salon-academy') || url.includes('/placeholders/'))) return true
  // Old bridal/social share cards must not replace the current auburn OG JPEG.
  if (
    id === 'share' &&
    (url.includes('spark-social-preview') ||
      url.includes('spark-obsidian-beauty') ||
      url.includes('/placeholders/') ||
      url.includes('/public/ai/'))
  ) {
    return true
  }
  if (id === 'academy' && isRetiredAcademyImage(url)) return true
  if (
    (id === 'hairColor' || id === 'hairColorSecondary' || id === 'hairSmoothSecondary') &&
    (url.includes('/photos/campaign/hair-color-1.jpg') ||
      url.includes('/photos/campaign/hair-color-2.jpg') ||
      url.includes('/photos/campaign/hair-color-3.jpg') ||
      url.includes('/photos/campaign/hair-color-balayage.jpg') ||
      url.includes('/photos/campaign/hair-color-4.jpg') ||
      url.includes('/photos/campaign/hair-style-1.jpg') ||
      url.includes('/photos/campaign/hair-smooth-2.jpg'))
  ) {
    return true
  }
  return false
}

export function isStaleAcademyPhoto(url: string) {
  return isRetiredAcademyImage(url) || isPlaceholderImage(url) || url.includes('/public/ai/')
}

export function currentAcademyPhoto(id: string, src: string, alt: string) {
  const current = academyCertificatePhotos[id]
  if (!current || !isStaleAcademyPhoto(src)) return { src, alt }
  return current
}
