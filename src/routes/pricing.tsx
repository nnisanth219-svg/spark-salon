import { createFileRoute, Link, stripSearchParams } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { EditorialPhoto, PageIntro } from '@/components/editorial'
import { Reveal } from '@/components/reveal'
import { imagery } from '@/lib/brand'
import { bridalPhotos } from '@/lib/bridal-media'
import { mediaSrc } from '@/lib/media-src'
import { formatRupees, menuServiceName, type MenuRow } from '@/lib/service-menu'
import { isSalonGalleryCategory } from '@/lib/salon-gallery'
import { useBrand, useOfferings, useWebsiteCopy } from '@/lib/website-content'

const defaults = { category: 'all' }
export const Route = createFileRoute('/pricing')({
  validateSearch: (search: Record<string, unknown>) => ({
    category:
      typeof search.category === 'string' && /^[a-z0-9-]+$/.test(search.category) ? search.category : 'all',
  }),
  search: { middlewares: [stripSearchParams(defaults)] },
  component: Pricing,
})

type CatalogueSection = {
  id: string
  category: string
  title: string
  note?: string
  rows: MenuRow[]
}

type Band = 'paper' | 'mist' | 'sand' | 'obsidian'
type Layout = 'flow' | 'duo' | 'featured' | 'compact'

function sectionBand(section: CatalogueSection, index: number): Band {
  if (
    section.id.includes('luxury') ||
    section.id.includes('bridal') ||
    section.id.includes('treatment') ||
    section.id.includes('colour')
  ) {
    return 'obsidian'
  }
  if (section.category === 'nails') return 'sand'
  if (section.category === 'skin' && (section.id.includes('facial') || index % 2 === 1)) return 'mist'
  if (section.category === 'hair' && index % 3 === 2) return 'sand'
  return index % 2 === 0 ? 'paper' : 'mist'
}

function sectionLayout(section: CatalogueSection): Layout {
  if (section.rows.length <= 3) return 'featured'
  if (section.id.includes('treatment') || section.rows.length >= 8) return 'compact'
  if (section.category === 'nails' || section.id.includes('facial')) return 'duo'
  return 'flow'
}

function Pricing() {
  const { whatsapp } = useBrand()
  const { serviceCategories, membershipCardPrice, menuSections } = useOfferings()
  const edit = useWebsiteCopy('pricing')
  const { category } = Route.useSearch()
  const visible = menuSections.filter((section) => category === 'all' || section.category === category)
  const unpriced = serviceCategories.filter(
    (item) => (category === 'all' || item.id === category) && (item.id === 'makeup' || item.id === 'finishing' || item.id === 'extensions' || item.id === 'mens'),
  )
  const membershipMessage = whatsapp(
    `Hello, I would like to enquire about the ${formatRupees(membershipCardPrice)} membership card. Please share membership terms and how to join.`,
  )

  const catalogueVisuals: Record<string, typeof imagery.hair> = {
    hair: imagery.hair,
    skin: imagery.skin,
    nails: imagery.nails,
    makeup: imagery.bridal,
    finishing: imagery.finishing,
    extensions: imagery.hairExtensions,
    mens: imagery.mensStyling,
  }

  return edit(
    <>
      <PageIntro label="SPARK SALON & ACADEMY" title={<>The service menu.<br /><em>Find your ritual.</em></>}>
        <p>Member and non-member prices. Choose a treatment to book.</p>
        <div className="intro-actions pricing-menu-actions">
          <a
            href={mediaSrc('/spark-service-menu.pdf')}
            target="_blank"
            rel="noreferrer"
            className="button cta-book pricing-menu-pdf"
          >
            Explore menu and prices <ArrowUpRight className="cta-book-arrow" size={16} />
          </a>
        </div>
      </PageIntro>

      <Reveal as="section" className="catalogue-visual-rail" aria-label="Service category photograph galleries">
        <div className="catalogue-visual-track">
          {serviceCategories.map((item) => (
            <Link
              key={item.id}
              to="/services"
              search={
                isSalonGalleryCategory(item.id)
                  ? { category: item.id, gallery: item.id }
                  : { category: item.id, gallery: undefined }
              }
              reloadDocument
              className="catalogue-visual-card"
              aria-label={`Open ${item.name} photograph gallery`}
            >
              <EditorialPhoto image={catalogueVisuals[item.id] ?? item.image} />
              <span>{item.name}</span>
            </Link>
          ))}
        </div>
      </Reveal>

      <Reveal as="section" className="catalogue-membership" aria-label="Member offer">
        <div className="site-container catalogue-membership-grid">
          <div className="catalogue-membership-copy">
            <p className="eyebrow">SPARK MEMBERSHIP</p>
            <h2>
              Members save around <em>20%</em>
            </h2>
            <div className="catalogue-membership-actions">
              <a href={membershipMessage} target="_blank" rel="noreferrer" className="button button-gold">
                Get membership <ArrowUpRight size={16} />
              </a>
              <Link to="/appointment" search={{ service: '' }} className="catalogue-text-cta">
                Book appointment <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
          <aside className="catalogue-membership-figure" aria-hidden="true">
            <p className="catalogue-membership-kicker">Exclusive rate</p>
            <p className="catalogue-membership-amount">
              <span>~20</span>
              <sup>%</sup>
            </p>
            <p className="catalogue-membership-caption">card {formatRupees(membershipCardPrice)}</p>
          </aside>
        </div>
      </Reveal>

      <section className="catalogue-shell section-space" aria-label="Salon service menu">
        <div className="site-container">
          <div className="catalogue-toolbar" id="menu-price-note">
            <nav className="catalogue-nav" aria-label="Service menu categories">
              <Link
                to="/pricing"
                search={defaults}
                className={`catalogue-nav-item ${category === 'all' ? 'is-active' : ''}`}
                aria-current={category === 'all' ? 'page' : undefined}
              >
                All services
              </Link>
              {serviceCategories.map((item) => (
                <Link
                  key={item.id}
                  to="/pricing"
                  search={{ category: item.id }}
                  className={`catalogue-nav-item ${category === item.id ? 'is-active' : ''}`}
                  aria-current={category === item.id ? 'page' : undefined}
                >
                  {item.name}
                </Link>
              ))}
            </nav>
            <div className="catalogue-legend">
              <p className="eyebrow">PRICES</p>
              <p>
                INR · Membership card <strong>{formatRupees(membershipCardPrice)}</strong>
              </p>
              <div className="catalogue-legend-keys" aria-hidden="true">
                <span>
                  <i className="catalogue-key-regular" /> Regular
                </span>
                <span>
                  <i className="catalogue-key-member" /> Member
                </span>
              </div>
            </div>
          </div>

          {visible.length > 0 && (
            <nav className="catalogue-jump" aria-label="Jump to a menu section">
              {visible.map((section) => (
                <a key={section.id} href={`#menu-${section.id}`} className="catalogue-jump-link">
                  {section.title}
                </a>
              ))}
            </nav>
          )}
        </div>

        <div className="catalogue-sections">
          {visible.map((section, index) => {
            const band = sectionBand(section, index)
            const layout = sectionLayout(section)
            const categoryName = serviceCategories.find((item) => item.id === section.category)?.name
            const showVisual =
              index === 0 ||
              visible[index - 1]?.category !== section.category
            const visual = catalogueVisuals[section.category]
            return (
              <Reveal
                as="article"
                key={section.id}
                id={`menu-${section.id}`}
                aria-labelledby={`heading-${section.id}`}
                className={`catalogue-section catalogue-band-${band} catalogue-layout-${layout} scroll-mt-32`}
              >
                <div className="site-container catalogue-section-inner">
                  {showVisual && visual && (
                    <div className="catalogue-section-visual">
                      <EditorialPhoto image={visual} />
                    </div>
                  )}
                  <header className="catalogue-section-header">
                    <div>
                      <p className="eyebrow">{categoryName}</p>
                      <h2 id={`heading-${section.id}`}>{section.title}</h2>
                      {section.note && <p className="catalogue-section-note">{section.note}</p>}
                    </div>
                    <a
                      href={whatsapp(`Hello SPARK SALON & ACADEMY, I would like to enquire about ${section.title}.`)}
                      target="_blank"
                      rel="noreferrer"
                      className="catalogue-section-enquire"
                    >
                      Enquire <ArrowUpRight size={15} />
                    </a>
                  </header>

                  <ul className="catalogue-list" aria-describedby="menu-price-note">
                    {section.rows.map((row) => (
                      <ServiceEntry key={`${row.name}-${row.variant ?? ''}`} section={section} row={row} />
                    ))}
                  </ul>
                </div>
              </Reveal>
            )
          })}

          {unpriced.map((item) => (
            <Reveal as="article" key={item.id} className="catalogue-section catalogue-band-mist catalogue-layout-featured scroll-mt-32">
              <div className="site-container catalogue-section-inner">
                <header className="catalogue-section-header">
                  <div>
                    <p className="eyebrow">{item.line}</p>
                    <h2>{item.name}</h2>
                    <p className="catalogue-section-note">
                      Tell us what you have in mind. Our team will discuss your requirements and pricing with you.
                    </p>
                  </div>
                  <Link to="/services" search={{ category: item.id, gallery: undefined }} className="catalogue-section-enquire">
                    Explore treatments <ArrowUpRight size={15} />
                  </Link>
                </header>
                {item.id === 'makeup' && (
                  <div className="category-gallery-grid catalogue-makeup-photos">
                    {bridalPhotos.filter((photo) => photo.id >= 'bridal-makeup-5').map((photo) => (
                      <Link
                        key={photo.id}
                        to="/services"
                        search={{ category: 'makeup', gallery: 'makeup' }}
                        reloadDocument
                        className="category-gallery-card"
                        aria-label={`Open Makeup Artistry gallery: ${photo.alt}`}
                      >
                        <img src={mediaSrc(photo.src)} alt={photo.alt} width={photo.width} height={photo.height} style={{ objectPosition: photo.objectPosition }} />
                      </Link>
                    ))}
                  </div>
                )}
                <ul className="catalogue-consult-list">
                  {item.items.map((service) => (
                    <li key={service}>
                      <Link
                        to="/services"
                        search={{ category: item.id, gallery: item.id }}
                        reloadDocument
                        className="catalogue-consult-link"
                      >
                        <span>{service}</span>
                        <span>
                          View photographs <ArrowUpRight size={15} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="site-container">
          <Reveal as="div" className="catalogue-close">
            <div className="catalogue-close-copy">
              <p className="eyebrow">MEMBERSHIP AT SPARK</p>
              <h2>
                Your membership card.
                <br />
                <em>{formatRupees(membershipCardPrice)}.</em>
              </h2>
            </div>
            <div className="catalogue-close-actions">
              <a href={membershipMessage} target="_blank" rel="noreferrer" className="button button-gold">
                Membership enquiry <ArrowUpRight size={16} />
              </a>
              <Link to="/appointment" search={{ service: '' }} className="button button-outline catalogue-close-book">
                Book appointment <ArrowUpRight size={16} />
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>,
  )
}

function ServiceEntry({ section, row }: { section: CatalogueSection; row: MenuRow }) {
  const save = Math.max(0, row.nonMember - row.member)
  const service = menuServiceName(section, row)
  return (
    <li className="catalogue-service">
      <div className="catalogue-service-info">
        <h3>
          <Link
            to="/services"
            search={{ category: section.category === 'hair' && section.id.startsWith('men-') ? 'mens' : section.category, gallery: section.category === 'hair' && section.id.startsWith('men-') ? 'mens' : section.category }}
            reloadDocument
            aria-label={`View ${row.name} photographs`}
          >
            {row.name}
          </Link>
        </h3>
        {row.variant && <p className="catalogue-variant">{row.variant}</p>}
      </div>
      <div className="catalogue-prices">
        <div className="catalogue-price catalogue-price-regular">
          <span>Regular</span>
          <strong>{formatRupees(row.nonMember)}</strong>
        </div>
        <div className="catalogue-price catalogue-price-member">
          <span>Member</span>
          <strong>{formatRupees(row.member)}</strong>
        </div>
        {save > 0 && <p className="catalogue-save">Save {formatRupees(save)}</p>}
      </div>
      <Link to="/appointment" search={{ service }} className="catalogue-service-cta" aria-label={`Book ${service}`}>
        Book <ArrowUpRight size={14} />
      </Link>
    </li>
  )
}
