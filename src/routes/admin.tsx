import { useEffect } from 'react'
import { createFileRoute, Link, redirect, stripSearchParams, useLocation, useNavigate } from '@tanstack/react-router'
import { MarketingPhotos } from '@/components/marketing-photos'
import { PublicationControls } from '@/components/cms-publication'
import { useAction } from '@/lib/actions'
import { authClient } from '@/lib/auth-client'
import { ContentEditor, ContentHelp } from '@/components/admin-content-editor'
import { getEditorAccess, getWebsiteDraft } from '@/server/site-editor'
import { getPublicationStatus } from '@/server/cms'
import { WebsiteProvider } from '@/lib/website-content'
import { ImageProvider } from '@/lib/site-images'

const sections = [
  ['home', 'Homepage Management'], ['about', 'About / Our Story Management'], ['pricing', 'Service Menu Management'],
  ['services', 'Salon Management'], ['bridal', 'Bridal Management'], ['academy', 'Academy Management'],
  ['gallery', 'Gallery Management'], ['contact', 'Contact Management'], ['media', 'Website Media Library'], ['seo', 'SEO and Social Sharing Settings'],
] as const

type AdminSearch = { photoPage?: 'Homepage' | 'About' | 'Services' | 'Bridal' | 'Gallery' | 'Academy' | 'Contact' | 'Pricing' | 'Appointment'; section?: string }
export const Route = createFileRoute('/admin')({
  validateSearch: (search: Record<string, unknown>): AdminSearch => ({ photoPage: (['Homepage','About','Services','Bridal','Gallery','Academy','Contact','Pricing','Appointment'] as const).find(page => page === search.photoPage), section: sections.some(([id]) => id === search.section) ? String(search.section) : 'home' }),
  search: { middlewares: [stripSearchParams({ photoPage: undefined, section: 'home' })] },
  beforeLoad: async () => { const access = await getEditorAccess(); if (!access.signedIn) throw redirect({ to: '/login' }); return { access } },
  loader: async ({ context }) => context.access.admin ? { draft: await getWebsiteDraft(), status: await getPublicationStatus() } : null,
  headers: () => ({ 'Cache-Control': 'private, no-store' }),
  component: Admin,
})
function Admin() {
  const { access } = Route.useRouteContext()
  const data = Route.useLoaderData()
  const { section: selectedSection } = Route.useSearch()
  const section = selectedSection ?? 'home'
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
  return <section className="site-container section-space"><div className="mb-7 flex flex-wrap items-start justify-between gap-5"><div><p className="eyebrow">SPARK SALON & ACADEMY</p><h1 className="mt-3 text-4xl md:text-6xl">Website admin</h1><p className="mt-4 break-words text-sm">Signed in as {access.email}</p></div><div className="flex flex-wrap gap-3"><Link to="/" search={{ cmsPreview: undefined }} className="button button-dark">View website</Link><button className="button button-dark" type="button" disabled={!signout.ready || signout.pending} onClick={() => signout.run()}>{signout.pending ? 'Signing out…' : 'Sign out'}</button></div></div>{signout.error && <p role="alert" className="text-red-700">{signout.error}</p>}
    {!access.admin || !data ? <div className="max-w-xl rounded-xl border border-neutral-300 bg-white p-6 text-neutral-900"><h2 className="text-2xl">Administrator access required</h2><p className="mt-3">This account cannot edit the website. Ask the project owner to grant it administrator access, or sign out and use an administrator account.</p></div> : <WebsiteProvider documents={data.draft.documents} mediaRevision={data.draft.mediaRevision}><ImageProvider images={data.draft.images}>
      <PublicationControls initial={data.status} />
      {data.draft.libraryError && <div role="alert" className="my-5 rounded-lg border border-amber-400 bg-amber-50 p-4 text-sm text-neutral-950"><p>{data.draft.libraryError}</p><Link to="/admin" search={{ section, cmsPreview: undefined }} target="_blank" rel="noreferrer" className="mt-3 inline-block font-semibold underline">Open the latest catalogue in another tab ↗</Link></div>}
      <nav aria-label="Content management sections" className="my-8 grid min-w-0 gap-2 sm:grid-cols-2 lg:grid-cols-3">{sections.map(([id, title]) => <Link key={id} to="/admin" search={{ section: id, cmsPreview: undefined }} className={`rounded-lg border px-4 py-3 text-sm ${section === id ? 'border-neutral-950 bg-neutral-950 text-white' : 'border-neutral-300 bg-white text-neutral-950'}`} aria-current={section === id ? 'page' : undefined}>{title}</Link>)}</nav>
      <h2 className="text-3xl">{sections.find(([id]) => id === section)?.[1]}</h2><p className="mt-3 text-sm">Save a section or photo to update the live website.</p><ContentHelp />
      {['home','about','services','bridal','academy','gallery','contact','pricing'].includes(section) && <div id="edit-words"><ContentEditor key={`copy-${section}`} section="copy" title="Page headings & wording" description="Edit the text for this page. Shared buttons and navigation can also be changed using Every public page." /></div>}
      {['home','about','services','bridal','academy','gallery','contact','pricing','media'].includes(section) && <MarketingPhotos />}
      {['gallery','media'].includes(section) && <div id="edit-media"><ContentEditor section="media" title="Salon photographs & video stories" description="Add, replace, remove and reorder salon photos and films. Images support descriptive alt text and credits. Upload MP4 files up to 50 MB; source-only stories stay clearly labelled." /></div>}
      {section === 'contact' && <div id="edit-details"><ContentEditor section="business" title="Business & contact details" description="Manage the business name, address, phone, WhatsApp, email and Instagram links used throughout the website." /></div>}
      {['services','pricing','academy'].includes(section) && <div id="edit-treatments"><ContentEditor section="offerings" title="Services, prices & academy courses" description="Edit service descriptions, treatment names, exact member/non-member prices, membership card fee and academy course information. Keep existing category IDs unchanged." /></div>}
      {section === 'seo' && <div className="mt-8 rounded-xl border border-neutral-300 bg-white p-6 text-neutral-950"><h3 className="text-2xl">Search & social sharing</h3><p className="mt-3 text-sm">Your website uses the project’s managed search and sharing settings. Open Tools → Reach → SEO/GEO in the project workspace to edit titles, descriptions, sharing images, indexing and your website address. These settings are published separately from website content.</p></div>}
    </ImageProvider></WebsiteProvider>}
  </section>
}
