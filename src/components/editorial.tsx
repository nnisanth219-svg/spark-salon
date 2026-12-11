import type { ReactNode } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useBrand, useWebsiteCopy } from '@/lib/website-content'
import type { EditorialImage } from '@/lib/brand'
import { useEditorialImage } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'

export function EditorialPhoto({ image, className = '', priority = false }: { image: EditorialImage; className?: string; priority?: boolean }) {
  const displayed = useEditorialImage(image)
  return displayed.enabled ? <figure className={`editorial-photo ${className}`}><img src={mediaSrc(displayed.src)} alt={displayed.alt} loading={priority ? 'eager' : 'lazy'} fetchPriority={priority ? 'high' : 'auto'} /></figure> : null
}
export function SectionHeading({ label, title, children }: { label: string; title: ReactNode; children?: ReactNode }) {
  return <div className="section-heading"><div><p className="eyebrow">{label}</p><h2>{title}</h2></div>{children && <div className="section-aside">{children}</div>}</div>
}
export function PageIntro({ label, title, children }: { label: string; title: ReactNode; children: ReactNode }) {
  return <header className="page-intro site-container"><p className="eyebrow">{label}</p><h1>{title}</h1><div className="intro-description">{children}</div></header>
}
export function AppointmentBanner() {
  const { appointmentWhatsApp } = useBrand()
  const edit = useWebsiteCopy('all')
  return edit( <section className="appointment-banner"><div className="site-container"><p className="eyebrow">YOUR NEXT CHAPTER IN BEAUTY</p><h2>A little time for you.<br /><em>An extraordinary feeling.</em></h2><a className="button button-gold" href={appointmentWhatsApp} target="_blank" rel="noreferrer">Book an appointment <ArrowUpRight size={16} /></a><p className="fine-print">Let’s begin a conversation on WhatsApp.</p></div></section>)
}
