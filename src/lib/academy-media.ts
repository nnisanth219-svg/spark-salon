export const academyInstagramUrl = 'https://www.instagram.com/spark_academy_tnj/'

export const academyPostUrls = [
  'https://www.instagram.com/p/DeD_74fu0Em/',
  'https://www.instagram.com/p/DgpObbOBfF2/',
  'https://www.instagram.com/p/DgWr-8rmuU8/',
  'https://www.instagram.com/p/DftYP84OIp2/',
  'https://www.instagram.com/p/Df6YHvnODcm/',
  'https://www.instagram.com/p/De9GeTgGv-/',
  'https://www.instagram.com/p/DdN8R7PuE8c/',
  'https://www.instagram.com/p/DauDB0AT3CK/',
  'https://www.instagram.com/p/DYEV9O3k42y/',
]

export type AcademyPhoto = {
  id: string
  src: string
  alt: string
  credit: string
  sourceUrl: string
  category: string
  width: number
  height: number
}

const BASE = 'https://files.monstarx.app/pdp6m2imxo/public/images'

// Academy gallery no longer uses the 20 screenshot uploads shared in chat.
// Those screenshots have been removed per the owner request.
// This set uses only the site's other established imagery — official academy
// artwork plus clearly-labelled editorial inspiration — until the owner
// supplies real academy photographs.
export const academyPhotos: AcademyPhoto[] = [
  {
    id: 'academy-1',
    src: `${BASE}/spark-academy-editorial.webp`,
    alt: 'Academy learning moment — makeup artistry practice',
    credit: 'Spark Academy · editorial inspiration',
    sourceUrl: academyInstagramUrl,
    category: 'Academy',
    width: 1200,
    height: 800,
  },
  {
    id: 'academy-2',
    src: `${BASE}/spark-hair-editorial.webp`,
    alt: 'Glossy hair styling studied in academy hair classes',
    credit: 'Spark Academy · editorial inspiration',
    sourceUrl: academyInstagramUrl,
    category: 'Hair',
    width: 1080,
    height: 1350,
  },
  {
    id: 'academy-3',
    src: `${BASE}/spark-skin-editorial.webp`,
    alt: 'Natural skin beauty studied in academy skin classes',
    credit: 'Spark Academy · editorial inspiration',
    sourceUrl: academyInstagramUrl,
    category: 'Skin',
    width: 1080,
    height: 1350,
  },
  {
    id: 'academy-4',
    src: `${BASE}/spark-nail-editorial.webp`,
    alt: 'Champagne and gold nail art studied in academy nail classes',
    credit: 'Spark Academy · editorial inspiration',
    sourceUrl: academyInstagramUrl,
    category: 'Nails',
    width: 1080,
    height: 1350,
  },
  {
    id: 'academy-5',
    src: `${BASE}/spark-bridal-editorial.webp`,
    alt: 'Bridal beauty look studied in academy makeup classes',
    credit: 'Spark Academy · editorial inspiration',
    sourceUrl: academyInstagramUrl,
    category: 'Makeup',
    width: 1080,
    height: 1350,
  },
  {
    id: 'academy-6',
    src: `${BASE}/spark-obsidian-beauty.webp`,
    alt: 'Editorial beauty portrait with sculptural hair and luminous makeup',
    credit: 'Spark Academy · editorial inspiration',
    sourceUrl: academyInstagramUrl,
    category: 'Academy',
    width: 1600,
    height: 900,
  },
  {
    id: 'academy-7',
    src: `${BASE}/spark-skin-model-glow.webp`,
    alt: 'Radiant skin finish studied in academy skin and beauty classes',
    credit: 'Spark Academy · editorial inspiration',
    sourceUrl: academyInstagramUrl,
    category: 'Skin',
    width: 1080,
    height: 1350,
  },
  {
    id: 'academy-8',
    src: `${BASE}/spark-skin-model-glow-2.webp`,
    alt: 'Soft glam makeup look studied at Spark Academy',
    credit: 'Spark Academy · editorial inspiration',
    sourceUrl: academyInstagramUrl,
    category: 'Makeup',
    width: 1200,
    height: 800,
  },
]
