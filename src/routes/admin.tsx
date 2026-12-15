import { useEffect } from 'react'
import { createFileRoute, Link, redirect, stripSearchParams, useLocation, useNavigate } from '@tanstack/react-router'
import { ArrowUpRight, CheckCircle2, Image, LayoutDashboard, LogOut } from 'lucide-react'
import { MarketingPhotos } from '@/components/marketing-photos'
import { AdminImageLibrary } from '@/components/admin-image-library'
import { PublicationControls } from '@/components/cms-publication'
import { AdminSeoSettings } from '@/components/admin-seo-settings'
import { useAction } from '@/lib/actions'
import { authClient } from '@/lib/auth-client'
import { ContentEditor, ContentHelp } from '@/components/admin-content-editor'
import { getEditorAccess, getWebsiteDraft } from '@/server/site-editor'
import { getPublicationStatus } from '@/server/cms'
import { WebsiteProvider } from '@/lib/website-content'
import { ImageProvider } from '@/lib/site-images'

const sections = [
  { id:'home', title:'Homepage', path:'/', description:'Hero portrait, signature experiences, bridal introduction and academy feature.' },
  { id:'about', title:'About / Our Story', path:'/about', description:'Your story, philosophy and the images that support it.' },
  { id:'pricing', title:'Service Menu', path:'/pricing', description:'Treatment menu, membership fee and independent member and non-member prices.' },
  { id:'services', title:'Salon', path:'/services', description:'Service categories, treatment descriptions and salon imagery.' },
  { id:'bridal', title:'Bridal', path:'/bridal', description:'Bridal wording, imagery and enquiry links.' },
  { id:'academy', title:'Academy', path:'/academy', description:'Academy introduction, photographs, courses and admissions links.' },
  { id:'gallery', title:'Gallery media', path:'/services', description:'Salon photographs and films. Assign each photo to Salon portfolio categories (Skin, Hair, Nails, Makeup, Finishing, Extensions, Men’s) so they appear when visitors open a category gallery.' },
  { id:'contact', title:'Contact', path:'/contact', description:'Contact wording, salon details and social profiles.' },
  { id:'appointment', title:'Appointment', path:'/appointment', description:'Appointment page wording, links, and the service list shown in the booking dropdown.' },
  { id:'shared', title:'Shared website details', path:null, description:'Brand details, shared wording, navigation labels, buttons and logo.' },
  { id:'media', title:'Website Media Library', path:null, description:'Every existing image placement and the salon and academy media collections.' },
  { id:'seo', title:'SEO & Social Sharing', path:null, description:'Inspect the managed search settings and social sharing previews.' },
] as const

const photoPages = ['Homepage', 'About', 'Salon', 'Bridal', 'Academy', 'Gallery', 'Service Menu', 'Shared'] as const
type AdminSearch = { photoPage?: (typeof photoPages)[number]; section?: string }
export const Route = createFileRoute('/admin')({
  validateSearch: (search: Record<string, unknown>): AdminSearch => ({
    photoPage: photoPages.includes(search.photoPage as (typeof photoPages)[number]) ? (search.photoPage as (typeof photoPages)[number]) : undefined,
    section: sections.some(item => item.id === search.section) ? String(search.section) : 'home',
  }),
  search: { middlewares: [stripSearchParams({ photoPage: undefined, section: 'home' })] },
  beforeLoad: async () => { const access = await getEditorAccess(); if (!access.signedIn) throw redirect({ to: '/login' }); return { access } },
  loader: async ({ context }) => { if (!context.access.admin) return null; const [draft,status] = await Promise.all([getWebsiteDraft(),getPublicationStatus()]); return {draft,status} },
  headers: () => ({ 'Cache-Control': 'private, no-store' }),
  component: Admin,
})
function Admin() {
  const { access } = Route.useRouteContext()
  const data = Route.useLoaderData()
  const { section: selectedSection } = Route.useSearch()
  const section = selectedSection ?? 'home'
  const selected = sections.find(item => item.id === section) ?? sections[0]
  const page = section === 'shared' ? 'all' : section
  const isPage = !!selected.path || section === 'shared'
  const navigate = useNavigate()
  const hash = useLocation({ select: location => location.hash })
  const signout = useAction(() => authClient.signOut(), { onSuccess: () => { void navigate({ to: '/login', search: { cmsPreview: undefined } }) } })
  useEffect(() => {
    if (!access.admin) return
    const reveal = () => {
      let id = ''
      try { id = decodeURIComponent(window.location.hash.slice(1)) } catch { return }
      if (!id) return
      const target = document.getElementById(id)
      if (!target) return
      if (target instanceof HTMLDetailsElement) target.open = true
      let ancestor = target.parentElement
      while (ancestor) { if (ancestor instanceof HTMLDetailsElement) ancestor.open = true; ancestor = ancestor.parentElement }
      target.scrollIntoView({ block: 'start' })
      target.querySelector<HTMLElement>('input:not([type="hidden"]), summary, button')?.focus({ preventScroll: true })
    }
    reveal()
    window.addEventListener('hashchange', reveal)
    return () => window.removeEventListener('hashchange', reveal)
  }, [access.admin, hash, section])
  return <div className="min-h-screen bg-[#f7f4ed] text-neutral-950 [overflow-wrap:anywhere]">
    <a href="#admin-content" className="skip-link">Skip to editor</a>
    <header className="border-b border-white/10 bg-[#151513] px-5 py-5 text-white sm:px-8"><div className="mx-auto flex max-w-[1600px] min-w-0 flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-semibold tracking-[.22em] text-[#dbc49d]">SPARK SALON & ACADEMY</p><p className="mt-1 text-xs text-neutral-300">Website management</p></div><div className="flex flex-wrap items-center gap-3"><Link to="/" search={{ cmsPreview: undefined }} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded border border-white/30 bg-transparent px-4 py-2 text-sm text-white">View live website <ArrowUpRight size={16}/></Link><button className="inline-flex items-center gap-2 rounded bg-[#c7ad7c] px-4 py-2 text-sm font-semibold text-neutral-950 disabled:opacity-60" type="button" disabled={!signout.ready || signout.pending} onClick={() => signout.run()}><LogOut size={15}/>{signout.pending ? 'Signing out…' : 'Sign out'}</button></div></div></header>
    {signout.error && <p role="alert" className="mx-5 mt-4 text-red-800">{signout.error}</p>}
    {!access.admin || !data ? <main id="admin-content" className="mx-auto my-12 max-w-xl rounded-xl border border-neutral-300 bg-white p-6 text-neutral-900"><h1 className="text-4xl">Administrator access required</h1><p className="mt-4">Signed in as {access.email}. This account cannot edit the website. Ask the project owner to grant administrator access, or sign out and use an administrator account.</p></main> : <WebsiteProvider documents={data.draft.documents} mediaRevision={data.draft.mediaRevision}><ImageProvider images={data.draft.images}>
      <div className="mx-auto grid max-w-[1600px] min-w-0 lg:grid-cols-[240px_minmax(0,1fr)]">
        <aside className="min-w-0 border-b border-neutral-300 bg-[#eae4da]/40 p-5 lg:border-r lg:border-b-0 lg:p-6"><div className="lg:sticky lg:top-5 lg:max-h-[calc(100dvh-40px)] lg:overflow-y-auto"><p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-neutral-600"><LayoutDashboard size={15}/>Your website</p><nav aria-label="Content management sections" className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">{sections.map(item => <Link key={item.id} to="/admin" search={{ section: item.id, cmsPreview: undefined }} className={`rounded-lg border px-3 py-3 text-xs leading-5 sm:text-sm ${section === item.id ? 'border-neutral-950 bg-neutral-950 text-white' : 'border-transparent bg-transparent text-neutral-800 hover:border-neutral-300 hover:bg-white'}`} aria-current={section === item.id ? 'page' : undefined}>{item.title}</Link>)}</nav><p className="mt-6 hidden text-xs leading-6 text-neutral-600 lg:block">Your current website design stays the same. Use the named placements to change only the content you intend.</p></div></aside>
        <main id="admin-content" className="min-w-0 p-5 sm:p-8 lg:p-10" tabIndex={-1}>
          <div className="flex min-w-0 flex-wrap items-start justify-between gap-5"><div className="min-w-0"><p className="mb-3 text-xs uppercase tracking-widest text-[#79603a]">Website admin / {selected.title}</p><h1 className="text-4xl tracking-tight sm:text-5xl">{selected.title}</h1><p className="mt-4 max-w-2xl text-sm text-neutral-600">{selected.description}</p></div>{selected.path && <Link to={selected.path} search={{cmsPreview:undefined}} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-950">Open this page <ArrowUpRight size={15}/></Link>}</div>
          <p className="mt-4 text-xs text-neutral-600">Signed in as {access.email} · Administrator</p>
          <PublicationControls initial={data.status}/>
          <div className="mb-6 flex flex-wrap gap-3 text-xs text-neutral-600"><span className="inline-flex items-center gap-2"><CheckCircle2 size={15}/> Existing page layouts preserved</span><span className="inline-flex items-center gap-2"><Image size={15}/> Shared images list every placement</span></div>
          <ContentHelp/>
          {isPage && <><div id="edit-words"><ContentEditor key={`copy-${page}`} section="copy" page={page} title="Headings & page wording" description="Open an existing phrase and edit its replacement. Only entries for this page appear here. Shared website details contains wording used across pages."/></div><div id="edit-actions"><ContentEditor key={`actions-${page}`} section="actions" page={page} title="Buttons & links" description="Change labels and destinations for this page. Leave a destination blank to keep its original automatic link. The existing button style and placement stay the same."/></div></>}
          {['home','about','services','bridal','academy','gallery','contact','appointment','pricing','shared','media'].includes(section) && <MarketingPhotos pageScope={section}/>}
          {section === 'media' && <AdminImageLibrary />}
          {['home','academy','gallery','media'].includes(section) && <div id="edit-media"><ContentEditor key={`media-${section}`} section="media" fields={section==='home'?['spotlight']:section==='academy'?['academyPhotos','academyVideos']:section==='gallery'?['photos','videos','featuredVideo']:undefined} title={section==='home'?'Homepage salon film':section==='academy'?'Academy media collection':section==='gallery'?'Salon photographs & video stories':'Complete media collections'} description="Add, replace, remove or reorder the relevant media. Save the collection after uploading. Images keep their existing website containers; source-only films retain their original links. Shared collections affect every listed placement."/></div>}
          {['contact','shared'].includes(section) && <div id="edit-details"><ContentEditor section="business" title="Business & contact details" description="Manage the salon name, address, phone, WhatsApp, email and Instagram profiles used throughout the website."/></div>}
          {['services','pricing','academy'].includes(section) && <div id="edit-treatments"><ContentEditor key={`offerings-${section}`} section="offerings" fields={section==='academy'?['courses']:section==='services'?['categories']:['membershipCardPrice','menu']} title={section==='academy'?'Academy courses':section==='services'?'Salon service categories':'Prices & membership'} description="Edit the existing entries. Keep category and section IDs unchanged. Prices remain independent member and non-member values in whole rupees."/></div>}
          {section==='appointment' && <div id="edit-appointment-services"><ContentEditor key="offerings-appointment" section="offerings" fields={['appointmentServices']} title="Appointment service list" description="These names appear in the Book appointment service dropdown. Add, rename, reorder or remove services, then Save Changes."/></div>}
          {section==='seo' && <AdminSeoSettings/>}
        </main>
      </div>
    </ImageProvider></WebsiteProvider>}
  </div>
}
