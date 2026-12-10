import { createFileRoute, stripSearchParams } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { PageIntro } from '@/components/editorial'
import { EnquiryForm } from '@/components/enquiry-form'
import { useBrand, useWebsiteCopy } from '@/lib/website-content'
const defaults = { service: '' }
export const Route = createFileRoute('/appointment')({ validateSearch: (search: Record<string, unknown>) => ({ service: typeof search.service === 'string' && search.service.length <= 500 ? search.service : '' }), search: { middlewares: [stripSearchParams(defaults)] }, component: Appointment })
function Appointment() {
  const { site } = useBrand()
  const edit = useWebsiteCopy('appointment')
  const { service } = Route.useSearch()
  return edit(<><PageIntro label="APPOINTMENT ENQUIRY" title={<>A moment for you.<br /><em>Let’s make it beautiful.</em></>}><p>Tell us what you have in mind. Review your request, then send it to SPARK SALON & ACADEMY on WhatsApp.</p></PageIntro><section className="site-container section-space enquiry-layout"><div className="enquiry-aside"><p className="eyebrow">PERSONALLY YOURS</p><h2>We look forward<br /><em>to meeting you.</em></h2><p>Choose your service and preferred date and time. Our team will respond to discuss availability, pricing and the details of your visit.</p><div className="contact-links"><a href={site.phoneHref}>Call {site.phone}</a><a href={`mailto:${site.email}`}>{site.email}</a></div><address>{site.address}</address><a className="text-link" href={site.directions} target="_blank" rel="noreferrer">Get directions <ArrowUpRight size={15} /></a></div><EnquiryForm mode="appointment" selectedService={service} /></section></>)
}
