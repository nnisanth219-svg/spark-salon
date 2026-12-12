import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { AppointmentBanner, EditorialPhoto, PageIntro } from '@/components/editorial'
import { InspirationGallery } from '@/components/inspiration-gallery'
import { SalonFilms } from '@/components/salon-films'
import { FeaturedVideo } from '@/components/featured-video'
import { imagery } from '@/lib/brand'
import { galleryFocusOptions, type GalleryFocus } from '@/lib/gallery-focus'
import { useWebsiteCopy } from '@/lib/website-content'

const allowed = galleryFocusOptions.map((item) => item.value)
type Category = GalleryFocus
const defaults = { category: 'all' as Category }

export const Route = createFileRoute('/gallery')({
  validateSearch: (search: Record<string, unknown>) => ({
    category: allowed.includes(search.category as Category) ? (search.category as Category) : defaults.category,
  }),
  search: { middlewares: [stripSearchParams(defaults)] },
  component: Gallery,
})

function Gallery() {
  const edit = useWebsiteCopy('gallery')
  const { category } = Route.useSearch()
  const filmCategory =
    category === 'coloring' || category === 'smoothening' || category === 'styling' || category === 'haircut'
      ? 'hair'
      : category === 'bridal'
        ? 'bridal'
        : category === 'skin'
          ? 'skin'
          : category === 'salon'
            ? 'all'
            : 'all'
  const moodImages =
    category === 'coloring'
      ? [imagery.hairColor, imagery.hairColorSecondary]
      : category === 'smoothening'
        ? [imagery.hairSmooth, imagery.hairSmoothSecondary]
        : category === 'bridal'
          ? [imagery.bridal]
          : category === 'skin'
            ? [imagery.skin]
            : category === 'salon'
              ? [imagery.salonMood]
              : [imagery.hairColor, imagery.hairSmooth, imagery.bridal]

  return edit(
    <>
      <PageIntro label="THE PORTFOLIO" title={<>Beauty, seen<br /><em>through our lens.</em></>}>
        <p>Colour. Smooth. Bridal. Skin. Explore the full photographic collection.</p>
      </PageIntro>
      <InspirationGallery category={category} />
      <SalonFilms category={filmCategory} />
      {category === 'all' && <FeaturedVideo />}
      <section id="inspiration" className="site-container section-space gallery-editorial">
        <div className="section-heading">
          <div>
            <p className="eyebrow">FEATURED LOOKS</p>
            <h2>
              Campaign
              <br />
              <em>inspiration.</em>
            </h2>
          </div>
        </div>
        <div className="editorial-grid gallery-mood-grid">
          {moodImages.map((image) => (
            <EditorialPhoto key={image.src} image={image} />
          ))}
        </div>
        <p className="fine-print gallery-inspiration-note">
          Selected looks include campaign inspiration photography and are not presented as Spark customer results.
        </p>
      </section>
      <AppointmentBanner />
    </>,
  )
}
