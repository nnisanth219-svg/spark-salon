import { createFileRoute, Link, stripSearchParams } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { AppointmentBanner, EditorialPhoto, PageIntro } from '@/components/editorial'
import { useOfferings, useWebsiteCopy } from '@/lib/website-content'

const defaults = { category: 'all' }

export const Route = createFileRoute('/services')({
  validateSearch: (search: Record<string, unknown>) => ({
    category: typeof search.category === 'string' && /^[a-z0-9-]+$/.test(search.category) ? search.category : 'all',
  }),
  search: { middlewares: [stripSearchParams(defaults)] },
  component: Services,
})

function Services() {
  const { serviceCategories } = useOfferings()
  const edit = useWebsiteCopy('services')
  const { category } = Route.useSearch()
  const visible = serviceCategories.filter((item) => category === 'all' || item.id === category)

  return edit(
    <>
      <PageIntro label="THE SALON COLLECTION" title={<>Beauty, in every detail.<br /><em>Discover your ritual.</em></>}>
        <p>Explore hair, skin, nail and makeup services at SPARK SALON & ACADEMY, Thanjavur. Begin with what you love. We’ll help you find the right next step.</p>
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
              search={{ category: item.id }}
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
              <EditorialPhoto image={item.image} />
            </div>
            <div className="service-content">
              <p className="eyebrow">{item.line}</p>
              <h2>{item.name}</h2>
              <p>{item.description}</p>
              <ul className="treatment-list">
                {item.items.map((treatment) => (
                  <li key={treatment}>
                    <span>{treatment}</span>
                    <Link to="/appointment" search={{ service: treatment }} aria-label={`Enquire about ${treatment}`}>
                      <ArrowUpRight size={17} />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className="service-actions">
                <Link to="/appointment" search={{ service: item.items[0] }} className="button button-dark">
                  Book appointment <ArrowUpRight size={16} />
                </Link>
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
