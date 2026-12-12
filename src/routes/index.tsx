import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { ContactSection } from '@/components/site-shell'
import { AppointmentBanner, EditorialPhoto } from '@/components/editorial'
import { Reveal } from '@/components/reveal'
import { imagery, whatsapp } from '@/lib/brand'
import { useOfferings, useWebsiteCopy } from '@/lib/website-content'
import { InspirationGallery } from '@/components/inspiration-gallery'
import { AcademyGallery } from '@/components/academy-gallery'
import { SalonFilms } from '@/components/salon-films'
import { HomeFilmSpotlight } from '@/components/home-film-spotlight'
import { useSiteImage } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'
import { formatRupees } from '@/lib/service-menu'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
  const { serviceCategories, membershipCardPrice } = useOfferings()
  const edit = useWebsiteCopy('home')
  const featured = (['hair', 'skin', 'nails', 'makeup'] as const).flatMap((id) =>
    serviceCategories.filter((category) => category.id === id),
  )
  const hero = useSiteImage('hero', imagery.hero)
  const membershipEnquire = whatsapp(
    `Hello, I would like to enquire about the ${formatRupees(membershipCardPrice)} membership card. Please share membership terms and how to join.`,
  )

  return edit(
    <>
      <section className="cinematic-hero">
        <div className="hero-media">
          <img
            className="hero-image"
            src={mediaSrc(hero.src)}
            alt={hero.alt}
            width={1200}
            height={1400}
            fetchPriority="high"
          />
        </div>
        <div className="hero-shade" aria-hidden="true" />
        <div className="site-container hero-layout">
          <div className="hero-content">
            <p className="eyebrow">SPARK SALON & ACADEMY · THANJAVUR</p>
            <h1>
              Beauty is an art.
              <br />
              <em>Make it yours.</em>
            </h1>
            <div className="hero-actions">
              <Link to="/appointment" search={{ service: '' }} className="button cta-book cta-book-hero">
                Book appointment
                <ArrowUpRight className="cta-book-arrow" size={17} />
              </Link>
              <Link to="/gallery" search={{ category: 'all' }} className="button button-outline button-hero-secondary">
                View gallery <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="hero-bottom">
              <span>WHERE BEAUTY MEETS ARTISTRY.</span>
              <a href="#membership" aria-label="Discover membership">
                <ArrowDown size={20} strokeWidth={1} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <Reveal as="section" id="membership" className="membership-atelier" aria-label="Member offer">
        <div className="site-container membership-atelier-grid">
          <div className="membership-atelier-copy">
            <p className="eyebrow">SPARK MEMBERSHIP</p>
            <h2>
              Members save around
              <br />
              <em>20%.</em>
            </h2>
            <div className="membership-actions">
              <Link to="/pricing" search={{ category: 'all' }} className="button button-membership">
                View member prices <ArrowUpRight size={16} />
              </Link>
              <a href={membershipEnquire} target="_blank" rel="noreferrer" className="membership-enquire">
                Enquire · {formatRupees(membershipCardPrice)} card <ArrowUpRight size={15} />
              </a>
            </div>
            <Link to="/appointment" search={{ service: '' }} className="button button-book-inline">
              Book appointment <ArrowUpRight className="cta-book-arrow" size={15} />
            </Link>
          </div>
          <aside className="membership-atelier-visual" aria-hidden="true">
            <p className="membership-kicker">Members save</p>
            <p className="membership-figure">
              <span>~20</span>
              <sup>%</sup>
            </p>
            <p className="membership-caption">on every service</p>
          </aside>
        </div>
      </Reveal>

      <Reveal as="section" id="hair-smoothening" className="visual-feature visual-feature-paper">
        <div className="visual-feature-copy">
          <p className="eyebrow">HAIR SMOOTHENING</p>
          <h2>
            Silky. Glossy.
            <br />
            <em>Beautifully smooth.</em>
          </h2>
          <p>Smoothening. Keratin. Straightening. Soft, healthy-looking shine.</p>
          <div className="visual-feature-actions">
            <Link to="/appointment" search={{ service: "Women's Hair Treatment — Smoothening (Long)" }} className="button button-dark">
              Book smoothening <ArrowUpRight size={16} />
            </Link>
            <Link to="/pricing" search={{ category: 'hair' }} className="text-link">
              View prices <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="visual-feature-media">
          <EditorialPhoto image={imagery.hairSmooth} priority />
          <EditorialPhoto image={imagery.hairSmoothSecondary} className="visual-feature-secondary" />
        </div>
      </Reveal>

      <Reveal as="section" id="experiences" className="visual-services section-space">
        <div className="site-container">
          <div className="visual-services-head">
            <p className="eyebrow">SIGNATURE TREATMENTS</p>
            <h2>
              <span className="visual-line">Chosen looks.</span>
              <br />
              <em className="visual-line">Lasting impression.</em>
            </h2>
          </div>
          <div className="visual-services-grid">
            {featured.map((category) => (
              <article className="visual-service" key={category.id}>
                <Link
                  to="/services"
                  search={{ category: category.id }}
                  className="visual-service-photo"
                  aria-label={`Explore ${category.name}`}
                >
                  <EditorialPhoto image={category.image} />
                </Link>
                <h3>
                  <Link to="/services" search={{ category: category.id }}>
                    {category.name}
                  </Link>
                </h3>
                <Link to="/appointment" search={{ service: '' }} className="text-link">
                  Book <ArrowUpRight size={14} />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal as="section" id="bridal" className="bridal-feature">
        <div className="site-container bridal-feature-grid">
          <div className="bridal-feature-media">
            <EditorialPhoto image={imagery.bridal} priority />
          </div>
          <div className="feature-copy">
            <p className="eyebrow">THE SPARK BRIDAL STUDIO</p>
            <h2>
              For your day.
              <br />
              <em>Forever, you.</em>
            </h2>
            <div className="feature-actions">
              <Link to="/appointment" search={{ service: 'Bridal consultation' }} className="button button-gold">
                Book consultation <ArrowUpRight size={16} />
              </Link>
              <Link to="/bridal" className="text-link light-link">
                Discover bridal beauty <ArrowUpRight size={15} />
              </Link>
            </div>
            <span className="feature-footnote">HD & AIRBRUSH · HAIR ARTISTRY · SAREE DRAPING</span>
          </div>
        </div>
      </Reveal>

      <Reveal as="section" id="salon-experience" className="visual-feature visual-feature-beige">
        <div className="visual-feature-media visual-feature-single">
          <EditorialPhoto image={imagery.salonMood} />
        </div>
        <div className="visual-feature-copy">
          <p className="eyebrow">THE SALON EXPERIENCE</p>
          <h2>
            An atelier
            <br />
            <em>made for beauty.</em>
          </h2>
          <div className="visual-feature-actions">
            <Link to="/appointment" search={{ service: '' }} className="button button-dark">
              Book appointment <ArrowUpRight size={16} />
            </Link>
            <Link to="/gallery" search={{ category: 'salon' }} className="text-link">
              Explore gallery <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </Reveal>

      <div className="work-preview">
        <InspirationGallery homepage />
        <HomeFilmSpotlight />
        <SalonFilms />
      </div>
      <AcademyGallery homepage />

      <ContactSection />
      <AppointmentBanner />

      <div className="book-dock" aria-label="Quick booking">
        <Link to="/appointment" search={{ service: '' }} className="book-dock-button">
          <span>Book appointment</span>
          <ArrowUpRight className="cta-book-arrow" size={16} />
        </Link>
      </div>
    </>,
  )
}
