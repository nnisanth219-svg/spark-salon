import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { ContactSection } from '@/components/site-shell'
import { AppointmentBanner, EditorialPhoto, SectionHeading } from '@/components/editorial'
import { imagery, academyInstagram } from '@/lib/brand'
import { useOfferings, useWebsiteCopy } from '@/lib/website-content'
import { InspirationGallery } from '@/components/inspiration-gallery'
import { AcademyGallery } from '@/components/academy-gallery'
import { SalonFilms } from '@/components/salon-films'
import { HomeFilmSpotlight } from '@/components/home-film-spotlight'
import { useSiteImage } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'

export const Route = createFileRoute('/')({ component: Home })
function Home() {
  const { serviceCategories } = useOfferings()
  const edit = useWebsiteCopy('home')
  const featured = (['hair','skin','nails','makeup'] as const).flatMap(id => serviceCategories.filter(category => category.id === id))
  const hero = useSiteImage('hero', imagery.hero)
  return edit(<>
    <section className="cinematic-hero"><div className="hero-shade" /><div className="site-container hero-layout"><div className="hero-content"><p className="eyebrow">SPARK SALON & ACADEMY · THANJAVUR</p><h1>Beauty is an art.<br /><em>Make it yours.</em></h1><p className="hero-description">Extraordinary hair. Radiant skin. Unforgettable beauty.<br className="hidden sm:block" /> Personalised artistry, crafted around you.</p><div className="hero-actions"><Link to="/appointment" search={{ service: '' }} className="button button-gold">Book appointment <ArrowUpRight size={16} /></Link><Link to="/services" search={{ category: 'all' }} className="button button-outline">Explore our services <ArrowUpRight size={16} /></Link></div><div className="hero-bottom"><span>WHERE BEAUTY MEETS ARTISTRY.</span><a href="#introduction" aria-label="Discover Spark"><ArrowDown size={20} strokeWidth={1} /></a></div></div><img className="hero-image" src={mediaSrc(hero.src)} alt={hero.alt} fetchPriority="high" /></div></section>
    <section id="introduction" className="intro-section site-container section-space"><p className="eyebrow">THE ART OF BEING YOU</p><h2>Not a different you.<br /><em>An extraordinary you.</em></h2><p>Welcome to SPARK SALON & ACADEMY, your beauty destination in Thanjavur. From transformative hair styling and thoughtful skin care to bridal makeup and beauty education, we bring artistry to the moments that matter to you.</p><Link to="/about" className="text-link">Step inside our world <ArrowUpRight size={16} /></Link></section>
    <section id="experiences" className="site-container section-space experiences-section"><SectionHeading label="SIGNATURE EXPERIENCES" title={<>Considered care.<br /><em>Exceptional expression.</em></>}><p>A refresh. A transformation. A moment that’s entirely yours.</p><Link to="/services" search={{ category: 'all' }} className="text-link">Discover all services <ArrowUpRight size={15} /></Link></SectionHeading><div className="experience-grid">{featured.map((category, index) => <article className="experience-item" key={category.id}><Link to="/services" search={{ category: category.id }} className="experience-photo-link" aria-label={`Explore ${category.name}`}><EditorialPhoto image={category.image} /><span className="image-corner-arrow"><ArrowUpRight size={21} strokeWidth={1} /></span></Link><div className="experience-title"><span>0{index + 1}</span><h3><Link to="/services" search={{ category: category.id }}>{category.name}</Link></h3></div><p>{category.line}</p></article>)}</div></section>
    <section id="bridal" className="bridal-feature"><div className="site-container bridal-feature-grid"><EditorialPhoto image={imagery.bridal} /><div className="feature-copy"><p className="eyebrow">THE SPARK BRIDAL STUDIO</p><h2>For your day.<br />For your story.<br /><em>Forever, you.</em></h2><p>Soft radiance or a statement of tradition. Your wedding-day look begins with you. Explore bridal makeup, hairstyling and those beautifully considered finishing touches.</p><Link to="/bridal" className="button button-gold">Discover bridal beauty <ArrowUpRight size={16} /></Link><span className="feature-footnote">HD & AIRBRUSH · HAIR ARTISTRY · SAREE DRAPING</span></div></div></section>
    <section id="academy" className="site-container section-space academy-feature"><div className="academy-copy"><p className="eyebrow">SPARK ACADEMY</p><h2>Love beauty?<br /><em>Learn the artistry.</em></h2><p>Turn your curiosity into a creative pursuit. Explore skin, hair, makeup, nail art and hair extension learning at Spark Academy, Thanjavur.</p><div className="flex flex-wrap items-center gap-x-7 gap-y-3"><Link to="/academy" className="text-link">Explore the academy <ArrowUpRight size={16} /></Link><a href={academyInstagram} target="_blank" rel="noreferrer" className="text-link">Academy Instagram <ArrowUpRight size={16} /></a></div><div className="academy-note"><span>BEAUTY AS AN EXPERIENCE.</span><span>ARTISTRY AS A PURSUIT.</span></div></div><EditorialPhoto image={imagery.academy} /></section>
    <div className="work-preview"><HomeFilmSpotlight /><InspirationGallery homepage /><SalonFilms /></div>
    <AcademyGallery homepage />
    <section className="site-container brand-values"><p className="eyebrow">THE SPARK PHILOSOPHY</p><div><h2>Beauty feels personal.<br /><em>So should your experience.</em></h2><p>We believe the best look begins with listening. Your individuality, comfort and the details you care about are at the heart of our approach.</p></div></section>
    <ContactSection /><AppointmentBanner />
  </>)
}
