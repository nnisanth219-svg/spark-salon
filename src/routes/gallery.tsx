import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { AppointmentBanner, EditorialPhoto, PageIntro, SectionHeading } from '@/components/editorial'
import { InspirationGallery } from '@/components/inspiration-gallery'
import { SalonFilms } from '@/components/salon-films'
import { FeaturedVideo } from '@/components/featured-video'
import { imagery } from '@/lib/brand'
import { useWebsiteCopy } from '@/lib/website-content'
const allowed = ['all','hair','bridal','skin','nails','salon','beauty'] as const
type Category = typeof allowed[number]
const defaults = { category: 'all' as Category }
export const Route = createFileRoute('/gallery')({ validateSearch: (search: Record<string, unknown>) => ({ category: allowed.includes(search.category as Category) ? search.category as Category : defaults.category }), search: { middlewares: [stripSearchParams(defaults)] }, component: Gallery })
function Gallery() {
  const edit = useWebsiteCopy('gallery')
  const { category } = Route.useSearch()
  const editorialImages = category === 'hair' ? [imagery.hair] : category === 'skin' ? [imagery.skin] : category === 'nails' ? [imagery.nails] : category === 'bridal' ? [imagery.bridal] : [imagery.hair, imagery.skin, imagery.nails]
  return edit(<><PageIntro label="THE PORTFOLIO" title={<>Beauty, seen<br /><em>through our lens.</em></>}><p>A closer look at Spark’s salon work, films and creative inspiration. Discover the details, the colours and the moments behind a look.</p></PageIntro><InspirationGallery category={category} /><SalonFilms category={category} />{category === 'all' && <FeaturedVideo />}<section id="inspiration" className="site-container section-space gallery-editorial"><SectionHeading label="AN EDITORIAL MOODBOARD" title={<>A little beauty<br /><em>inspiration.</em></>}><p>A curated moodboard to spark ideas for your next look.</p></SectionHeading><div className="editorial-grid">{editorialImages.map(image => <EditorialPhoto key={image.src} image={image} />)}</div></section><AppointmentBanner /></>)
}
