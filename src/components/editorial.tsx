import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { useBrand, useWebsiteCopy } from '@/lib/website-content'
import type { EditorialImage } from '@/lib/brand'
import { useEditorialImage } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'

export function EditorialPhoto({ image, className = '', priority = false }: { image: EditorialImage; className?: string; priority?: boolean }) {
  const displayed = useEditorialImage(image)
  return displayed.enabled ? (
    <figure className={`editorial-photo ${className}`}>
      <img
        src={mediaSrc(displayed.src)}
        alt={displayed.alt}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding="async"
      />
    </figure>
  ) : null
}
export function SectionHeading({ label, title, children }: { label: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="section-heading">
      <div>
        <p className="eyebrow">{label}</p>
        <h2>{title}</h2>
      </div>
      {children && <div className="section-aside">{children}</div>}
    </div>
  )
}
export function PageIntro({ label, title, children }: { label: string; title: ReactNode; children: ReactNode }) {
  return (
    <header className="page-intro site-container">
      <p className="eyebrow">{label}</p>
      <h1>{title}</h1>
      <div className="intro-description">{children}</div>
    </header>
  )
}
export function AppointmentBanner() {
  const { appointmentWhatsApp } = useBrand()
  const edit = useWebsiteCopy('all')
  return edit(
    <section className="appointment-banner">
      <div className="site-container appointment-banner-inner">
        <p className="eyebrow">READY WHEN YOU ARE</p>
        <h2>
          Book your moment.
          <br />
          <em>We’ll take care of the rest.</em>
        </h2>
        <div className="appointment-banner-actions">
          <Link to="/appointment" search={{ service: '' }} className="button cta-book cta-book-hero">
            Book appointment <ArrowUpRight className="cta-book-arrow" size={16} />
          </Link>
          <a className="button button-outline" href={appointmentWhatsApp} target="_blank" rel="noreferrer">
            WhatsApp us <ArrowUpRight size={16} />
          </a>
        </div>
        <p className="fine-print">Choose a service online, or message us to begin.</p>
      </div>
    </section>,
  )
}
