import { createFileRoute, Link, stripSearchParams } from '@tanstack/react-router'
import { ArrowUpRight, Images } from 'lucide-react'
import { AppointmentBanner, EditorialPhoto, PageIntro } from '@/components/editorial'
import { CategoryGallery } from '@/components/category-gallery'
import { useOfferings, useWebsiteCopy } from '@/lib/website-content'
import { isSalonGalleryCategory } from '@/lib/salon-gallery'

const defaults = { category: 'all', gallery: undefined as string | undefined }

export const Route = createFileRoute('/services')({
  validateSearch: (search: Record<string, unknown>) => ({
    category: typeof search.category === 'string' && /^[a-z0-9-]+$/.test(search.category) ? search.category : 'all',
    gallery:
      typeof search.gallery === 'string' && isSalonGalleryCategory(search.gallery)
        ? search.gallery
        : search.gallery === '1' || search.gallery === 'true'
          ? 'open'
          : undefined,
  }),
  search: { middlewares: [stripSearchParams(defaults)] },
  component: Services,
})

function Services() {
  const { serviceCategories } = useOfferings()
  const edit = useWebsiteCopy('services')
  const { category, gallery } = Route.useSearch()
  const galleryId =
    gallery && gallery !== 'open'
      ? gallery
      : gallery === 'open' && category !== 'all' && isSalonGalleryCategory(category)
        ? category
        : undefined
  const galleryCategory = galleryId ? serviceCategories.find((item) => item.id === galleryId) : undefined

  if (galleryId && galleryCategory) {
    return edit(
      <>
        <CategoryGallery categoryId={galleryId} categoryName={galleryCategory.name} />
        <AppointmentBanner />
      </>,
    )
  }

  const visible = serviceCategories.filter((item) => category === 'all' || item.id === category)

  return edit(
    <>
      <PageIntro label="THE SALON COLLECTION" title={<>Beauty, in every detail.<br /><em>Discover your ritual.</em></>}>
        <p>Explore hair, skin, nail and makeup services at SPARK SALON & ACADEMY, Thanjavur. Open a category photograph to browse related salon work.</p>
      </PageIntro>
      <section className="site-container section-space">
        <nav className="category-nav" aria-label="Service categories">
          <Link
            to="/services"
            search={defaults}
            className={`category-chip ${category === 'all' ? 'active' : ''}`}
            aria-current={category === 'all' ? 'page' : undefined}
          >
            All experiences
          </Link>
          {serviceCategories.map((item) => (
            <Link
              to="/services"
              search={{ category: item.id, gallery: undefined }}
              className={`category-chip ${category === item.id ? 'active' : ''}`}
              aria-current={category === item.id ? 'page' : undefined}
              key={item.id}
            >
              {item.name}
            </Link>
          ))}
        </nav>
        {visible.map((item) => (
          <article className="service-detail" key={item.id} id={item.id}>
            <div className="service-visual">
              {isSalonGalleryCategory(item.id) ? (
                <Link
                  to="/services"
                  search={{ category: item.id, gallery: item.id }}
                  reloadDocument
                  className="service-gallery-trigger"
                  aria-label={`Open ${item.name} photograph gallery`}
                >
                  <EditorialPhoto image={item.image} />
                  <span className="service-gallery-badge">
                    <Images size={15} /> View gallery
                  </span>
                </Link>
              ) : (
                <EditorialPhoto image={item.image} />
              )}
            </div>
            <div className="service-content">
              <p className="eyebrow">{item.line}</p>
              <h2>{item.name}</h2>
              <p>{item.description}</p>
              <ul className="treatment-list">
                {item.items.map((treatment) => (
                  <li key={treatment}>
                    {isSalonGalleryCategory(item.id) ? (
                      <>
                        <Link
                          to="/services"
                          search={{ category: item.id, gallery: item.id }}
                          reloadDocument
                          className="treatment-name"
                        >
                          {treatment}
                        </Link>
                        <Link
                          to="/services"
                          search={{ category: item.id, gallery: item.id }}
                          reloadDocument
                          aria-label={`View ${treatment} photographs`}
                        >
                          <ArrowUpRight size={17} />
                        </Link>
                      </>
                    ) : (
                      <>
                        <span>{treatment}</span>
                        <Link to="/appointment" search={{ service: treatment }} aria-label={`Enquire about ${treatment}`}>
                          <ArrowUpRight size={17} />
                        </Link>
                      </>
                    )}
                  </li>
                ))}
              </ul>
              <div className="service-actions">
                <Link to="/appointment" search={{ service: item.items[0] }} className="button button-dark">
                  Book appointment <ArrowUpRight size={16} />
                </Link>
                {isSalonGalleryCategory(item.id) && (
                  <Link to="/services" search={{ category: item.id, gallery: item.id }} reloadDocument className="text-link">
                    View gallery <ArrowUpRight size={16} />
                  </Link>
                )}
                <Link to="/pricing" search={{ category: item.id }} className="text-link">
                  View pricing <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </article>
        ))}
        <p className="fine-print">Treatment suitability, pricing and your preferred appointment are discussed with our team before confirmation.</p>
      </section>
      <AppointmentBanner />
    </>,
  )
}
