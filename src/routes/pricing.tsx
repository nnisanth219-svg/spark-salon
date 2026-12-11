import { createFileRoute, Link, stripSearchParams } from '@tanstack/react-router'
import { ArrowUpRight, BadgePercent } from 'lucide-react'
import { PageIntro } from '@/components/editorial'
import { formatRupees, menuServiceName } from '@/lib/service-menu'
import { useBrand, useOfferings, useWebsiteCopy } from '@/lib/website-content'

const defaults = { category: 'all' }
export const Route = createFileRoute('/pricing')({
  validateSearch: (search: Record<string, unknown>) => ({ category: typeof search.category === 'string' && /^[a-z0-9-]+$/.test(search.category) ? search.category : 'all' }),
  search: { middlewares: [stripSearchParams(defaults)] },
  component: Pricing,
})

function Pricing() {
  const { whatsapp } = useBrand()
  const { serviceCategories, membershipCardPrice, menuSections } = useOfferings()
  const edit = useWebsiteCopy('pricing')
  const { category } = Route.useSearch()
  const visible = menuSections.filter(section => category === 'all' || section.category === category)
  const unpriced = serviceCategories.filter(item => (category === 'all' || item.id === category) && (item.id === 'makeup' || item.id === 'finishing'))
  return edit(<>
    <PageIntro label="SPARK SALON & ACADEMY" title={<>The service menu.<br /><em>Find your ritual.</em></>}>
      <p>Explore cuts, colour, skin rituals and nail artistry. Compare member and non-member prices, then choose your treatment to begin an appointment enquiry.</p>
    </PageIntro>
    <section className="site-container" aria-label="Member offer">
      <div className="member-offer">
        <div className="member-offer-copy">
          <p className="eyebrow member-offer-eyebrow"><BadgePercent size={14} aria-hidden="true" /> Member offer</p>
          <h2>Members save around 20% on every service.</h2>
          <p>Look for the gold <strong>Member</strong> column in the menu below — every treatment shows its own member price next to the non-member price.</p>
          <p className="member-offer-fine">Savings vary by service; the exact member price is shown for each treatment. Membership card {formatRupees(membershipCardPrice)} — ask our team for membership terms.</p>
        </div>
        <div className="member-offer-side">
          <span className="member-offer-badge">~20% OFF<span>for members*</span></span>
          <a href={whatsapp(`Hello, I would like to enquire about the ${formatRupees(membershipCardPrice)} membership card. Please share membership terms and how to join.`)} target="_blank" rel="noreferrer" className="button button-gold">Get membership <ArrowUpRight size={16} /></a>
        </div>
      </div>
    </section>
    <section className="site-container section-space" aria-label="Salon service menu">
      <nav className="category-nav" aria-label="Service menu categories">
        <Link to="/pricing" search={defaults} className={`category-chip ${category === 'all' ? 'active' : ''}`} aria-current={category === 'all' ? 'page' : undefined}>All services</Link>
        {serviceCategories.map(item => <Link key={item.id} to="/pricing" search={{ category: item.id }} className={`category-chip ${category === item.id ? 'active' : ''}`} aria-current={category === item.id ? 'page' : undefined}>{item.name}</Link>)}
      </nav>
      <div className="mb-10 flex min-w-0 flex-wrap items-center justify-between gap-5 border-y border-current/15 py-6" id="menu-price-note">
        <div><p className="eyebrow">YOUR TREATMENT, YOUR WAY</p><p className="text-sm">All prices in Indian rupees. Membership card: <strong>{formatRupees(membershipCardPrice)}</strong>.</p><p className="mt-1 text-xs muted">Hair-treatment lengths are listed separately. Ask our team about membership terms.</p></div>
        <a href={whatsapp(`Hello, please tell me about your ${formatRupees(membershipCardPrice)} membership card and membership terms.`)} target="_blank" rel="noreferrer" className="text-link">Membership enquiry <ArrowUpRight size={16} /></a>
      </div>
      {visible.length > 0 && <nav aria-label="Jump to a menu section" className="mb-12 flex flex-wrap gap-x-5 gap-y-3 border-b border-current/15 pb-6">
        {visible.map(section => <a key={section.id} href={`#menu-${section.id}`} className="text-xs underline decoration-current/30 underline-offset-4 hover:decoration-current">{section.title}</a>)}
      </nav>}
      <div className="space-y-14">
        {visible.length === 0 && unpriced.length === 0 && <div className="border-y border-current/15 py-8" role="status"><p>No services found for this category.</p><Link to="/pricing" search={defaults} className="text-link mt-4">View all services <ArrowUpRight size={16} /></Link></div>}
        {visible.map(section => <article key={section.id} id={`menu-${section.id}`} aria-labelledby={`heading-${section.id}`} className="min-w-0 scroll-mt-32">
          <header className="mb-5"><p className="eyebrow">{serviceCategories.find(item => item.id === section.category)?.name}</p><h2 id={`heading-${section.id}`} className="text-3xl md:text-5xl">{section.title}</h2>{section.note && <p className="mt-3 text-xs muted">{section.note}</p>}</header>
          <table className="w-full table-fixed border-collapse text-left" aria-describedby="menu-price-note">
            <caption className="sr-only">{section.title}: non-member and member prices in Indian rupees</caption>
            <colgroup><col className="w-[46%] sm:w-[60%]" /><col className="w-[28%] sm:w-[20%]" /><col className="w-[26%] sm:w-[20%]" /></colgroup>
            <thead className="border-y border-current/25"><tr className="text-[11px] sm:text-sm"><th scope="col" className="py-4 pr-2 font-medium">Service</th><th scope="col" className="px-1 py-4 text-right font-medium">Non-member</th><th scope="col" className="member-head py-4 pl-1 font-medium text-right">Member <span className="offer-pill">~20% off</span></th></tr></thead>
            <tbody>{section.rows.map(row => <tr key={`${row.name}-${row.variant ?? ''}`} className="border-b border-current/15">
              <th scope="row" className="py-4 pr-3 text-xs font-normal leading-relaxed [overflow-wrap:anywhere] sm:text-sm"><Link to="/appointment" search={{ service: menuServiceName(section, row) }} className="underline decoration-current/25 underline-offset-4 hover:decoration-current" aria-label={`Enquire about ${menuServiceName(section, row)}`}>{row.name}{row.variant && <span className="mt-1 block text-[11px] muted">{row.variant}</span>}</Link></th>
              <td className="px-1 py-4 text-right text-xs tabular-nums sm:text-sm">{formatRupees(row.nonMember)}</td><td className="member-cell py-4 pl-1 text-right text-xs font-semibold tabular-nums sm:text-sm">{formatRupees(row.member)}</td>
            </tr>)}</tbody>
          </table>
          <a href={whatsapp(`Hello SPARK SALON & ACADEMY, I would like to enquire about ${section.title}.`)} target="_blank" rel="noreferrer" className="text-link mt-4">Enquire about {section.title} <ArrowUpRight size={16} /></a>
        </article>)}
        {unpriced.map(item => <article key={item.id} className="min-w-0 border-t border-current/15 pt-10"><p className="eyebrow">{item.line}</p><h2 className="text-3xl md:text-5xl">{item.name}</h2><p className="mt-4 text-sm muted">Tell us what you have in mind. Our team will discuss your requirements and pricing with you.</p><ul className="mt-5 divide-y divide-current/15">{item.items.map(service => <li key={service} className="py-4"><Link to="/appointment" search={{ service }} className="text-link">{service}<ArrowUpRight size={16} /></Link></li>)}</ul><Link to="/services" search={{ category: item.id }} className="text-link mt-4">Explore treatments <ArrowUpRight size={16} /></Link></article>)}
      </div>
      <div className="pricing-panel mt-12"><p className="eyebrow">MEMBERSHIP AT SPARK</p><h2>Your membership card. {formatRupees(membershipCardPrice)}.</h2><p>Explore the member prices above. Speak with our team about how to join and the membership terms before you decide.</p><a href={whatsapp(`Hello, I would like to enquire about the ${formatRupees(membershipCardPrice)} membership card. Please share membership terms and how to join.`)} target="_blank" rel="noreferrer" className="button button-dark">Membership enquiry <ArrowUpRight size={16} /></a></div>
    </section>
  </>)
}
