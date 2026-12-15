import { useEffect, useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useBrand, useWebsiteCopy } from '@/lib/website-content'
import { useSiteImage } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'
import { academyInstagram } from '@/lib/brand'

const navigation = [
  { to: '/', label: 'Home' }, { to: '/about', label: 'Our Story' }, { to: '/pricing', label: 'Service Menu' },
  { to: '/services', label: 'Salon' }, { to: '/bridal', label: 'Bridal' }, { to: '/academy', label: 'Academy' },
  { to: '/gallery', label: 'Gallery' }, { to: '/contact', label: 'Contact' },
] as const
export function Brand() {
  const { site } = useBrand()
  const logo = useSiteImage('logo', { src: site.logo, alt: 'SPARK Salon & Academy — official logo' })
  return (
    <span className="brand brand-official">
      <img src={mediaSrc(logo.src)} alt={logo.alt} width="1240" height="515" fetchPriority="high" />
      <span className="brand-unisex">UNISEX SALON</span>
    </span>
  )
}
export function Header() {
  const edit = useWebsiteCopy('all')
  const [open, setOpen] = useState(false)
  const pathname = useRouterState({ select: state => state.location.pathname })
  useEffect(() => { setOpen(false) }, [pathname])
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1180px)')
    const closeOnDesktop = () => { if (desktop.matches) setOpen(false) }
    closeOnDesktop()
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])
  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') { setOpen(false); document.getElementById('navigation-toggle')?.focus() } }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])
  return edit(
    <>
      <a href="#main" className="skip-link">Skip to content</a>
      <header className="site-header">
        <div className="header-inner site-container">
          <Link to="/" aria-label="SPARK SALON & ACADEMY home">
            <Brand />
          </Link>
          <nav className="desktop-nav" aria-label="Main navigation">
            {navigation.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeProps={{ className: 'nav-active' }}
                activeOptions={link.to === '/' ? { exact: true } : undefined}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <Link
            to="/appointment"
            search={{ service: '' }}
            className="button cta-book cta-book-nav header-book"
          >
            Book appointment
            <ArrowUpRight className="cta-book-arrow" size={16} strokeWidth={1.75} />
          </Link>
          <button
            id="navigation-toggle"
            className="mobile-toggle"
            type="button"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? 'Close navigation' : 'Open navigation'}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
        {open && (
          <nav className="mobile-nav site-container" id="mobile-navigation" aria-label="Mobile navigation">
            {navigation.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeProps={{ className: 'nav-active' }}
                activeOptions={link.to === '/' ? { exact: true } : undefined}
                onClick={() => setOpen(false)}
              >
                {link.label}
                <ArrowUpRight size={15} />
              </Link>
            ))}
            <Link
              to="/appointment"
              search={{ service: '' }}
              className="button cta-book cta-book-nav-mobile"
              onClick={() => setOpen(false)}
            >
              Book appointment
              <ArrowUpRight className="cta-book-arrow" size={17} strokeWidth={1.75} />
            </Link>
          </nav>
        )}
      </header>
    </>,
  )
}
export function ContactSection() {
  const { site } = useBrand()
  const edit = useWebsiteCopy('contact')
  return edit( <section id="visit" className="visit-section section-space"><div className="site-container visit-grid"><div><p className="eyebrow">THANJAVUR, TAMIL NADU</p><h2>Your beauty destination.<br /><em>Closer to you.</em></h2><p className="muted max-w-md mt-6">A new look, a wedding to remember or a first step into beauty artistry. We’d love to hear from you.</p><Link to="/contact" className="text-link mt-6">Visit Spark <ArrowUpRight size={16} /></Link></div><div className="visit-details"><p className="eyebrow">FIND THE ATELIER</p><h3>SPARK SALON & ACADEMY</h3><address>{site.address}</address><a href={site.directions} target="_blank" rel="noreferrer" className="text-link">Get directions <ArrowUpRight size={15} /></a><div className="contact-links"><a href={site.phoneHref}>{site.phone}</a><a href={`mailto:${site.email}`}>{site.email}</a>{site.academyEmail && site.academyEmail !== site.email && <a href={`mailto:${site.academyEmail}`}>Academy enquiries · {site.academyEmail}</a>}</div><p className="fine-print">Book online or call for availability.</p></div></div></section>)
}
export function Footer() {
  const { site, appointmentWhatsApp } = useBrand()
  const edit = useWebsiteCopy('all')
  return edit( <footer className="site-footer"><div className="site-container footer-grid"><div className="footer-brand"><Link to="/" aria-label="Spark home"><Brand /></Link><p>{site.tagline}</p><a href={site.instagram} target="_blank" rel="noreferrer" className="text-link">Instagram · @{site.handle} <ArrowUpRight size={14} /></a><a href={academyInstagram} target="_blank" rel="noreferrer" className="text-link">Academy Instagram · @spark_academy_tnj <ArrowUpRight size={14} /></a></div><div><h2>Discover Spark</h2><nav aria-label="Footer navigation">{navigation.map(link => <Link to={link.to} key={link.to}>{link.label}</Link>)}<Link to="/gallery" search={{ category: 'all' }} hash="credits">Imagery & credits</Link><Link to="/admin">Website admin</Link></nav></div><div><h2>Your next moment</h2><Link to="/appointment" search={{ service: '' }}>Appointment enquiry</Link><Link to="/bridal">Bridal studio</Link><Link to="/academy">Academy admissions</Link><a href={appointmentWhatsApp} target="_blank" rel="noreferrer">WhatsApp us</a><a href="#main">Back to top ↑</a></div><div><h2>Come find us</h2><address>{site.address}</address><a href={site.phoneHref}>{site.phone}</a><a href={`mailto:${site.email}`}>{site.email}</a>{site.academyEmail && site.academyEmail !== site.email && <a href={`mailto:${site.academyEmail}`}>Academy · {site.academyEmail}</a>}<a href={site.directions} target="_blank" rel="noreferrer">Google Maps directions ↗</a></div></div><div className="footer-legal"><div className="site-container footer-legal-inner"><p className="footer-legal-left"><span>© 2026 {site.name}. All Rights Reserved.</span><span aria-hidden="true" className="footer-separator" /><span>Designed by <a href="https://monstarx.com" target="_blank" rel="noreferrer" className="footer-designed">MonstarX</a></span></p><p className="footer-tagline">{site.tagline}</p></div></div></footer>)
}
