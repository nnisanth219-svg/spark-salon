/**
 * Fail if any live media path from the site media modules is missing under public/.
 * Run before push so GitHub/jsDelivr can serve every published asset.
 */
import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const root = process.cwd()
const mediaFiles = [
  'src/lib/gallery-owner-media.ts',
  'src/lib/campaign-media.ts',
  'src/lib/category-portfolio-media.ts',
  'src/lib/hero-slides.ts',
  'src/lib/story-media.ts',
  'src/lib/academy-media.ts',
  'src/lib/brand.ts',
  'src/lib/business.ts',
  'src/lib/business-reference.json',
  'src/routes/pricing.tsx',
]

const required = new Set(['/spark-service-menu.pdf'])

for (const file of mediaFiles) {
  const full = join(root, file)
  if (!existsSync(full)) continue
  const text = readFileSync(full, 'utf8')
  for (const match of text.matchAll(/['"`](\/(?:photos|videos)\/[^'"`?#]+|\/[^'"`]+\.pdf)(?:\?[^'"`]*)?['"`]/g)) {
    required.add(match[1].split('?')[0])
  }
}

const missing = [...required].filter((path) => !existsSync(join(root, 'public', path.replace(/^\//, ''))))
if (missing.length) {
  console.error('Missing publish assets (add these under public/ before push):')
  for (const path of missing) console.error(' -', path)
  process.exit(1)
}

console.log(`OK ${required.size} live media paths present under public/`)
for (const path of [...required].sort()) console.log(' ', path)
