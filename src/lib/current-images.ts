// Current website images. Automatic placeholder and stand-in addresses are not owner replacements.
export const currentHero = {
  src: 'https://files.monstarx.app/pdp6m2imxo/public/images/spark-obsidian-beauty.webp?v=home-20261211',
  alt: 'Editorial beauty portrait with sculptural dark hair and luminous makeup',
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
  'spark-obsidian-beauty.webp',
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
  if (id === 'hero' && (url.includes('/photos/owner-hero.jpg') || url.includes('/hero-model.jpg'))) return true
  if (id === 'logo' && (url.includes('spark-salon-academy') || url.includes('/placeholders/'))) return true
  if (id === 'academy' && isRetiredAcademyImage(url)) return true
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
