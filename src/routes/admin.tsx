import { useState } from 'react'
import { createFileRoute, Link, redirect, stripSearchParams, useNavigate } from '@tanstack/react-router'
import { ArrowUpRight, Eye, FolderOpen, LockKeyhole, LogOut } from 'lucide-react'
import { useAction } from '@/lib/actions'
import { authClient } from '@/lib/auth-client'
import { buildImageLibrary } from '@/lib/image-library'
import type { LibraryImage, AdminImagePage } from '@/lib/image-library'
import { resolveContent } from '@/lib/website-content'
import { AppointmentInbox } from '@/components/appointment-inbox'
import { getEditorAccess } from '@/server/site-editor'
import { getWebsiteSnapshot } from '@/server/cms'

const sections = [
  { id: 'home', title: 'Home', page: 'home', path: '/', description: 'Published homepage image placements and media.' },
  { id: 'about', title: 'Our Story', page: 'about', path: '/about', description: 'Published story and salon interior image placements.' },
  { id: 'pricing', title: 'Service Menu', page: 'pricing', path: '/pricing', description: 'Images associated with the existing service menu.' },
  { id: 'services', title: 'Salon', page: 'services', path: '/services', description: 'Published salon service imagery and portfolio media.' },
  { id: 'mens', title: "Men’s Styling", page: null, path: null, description: 'Reserved for future owner-selected photographs. No media has been added to this backup group.' },
  { id: 'bridal', title: 'Bridal', page: 'bridal', path: '/bridal', description: 'Published bridal image placements and portfolio media.' },
  { id: 'academy', title: 'Academy', page: 'academy', path: '/academy', description: 'Published academy photographs, artwork and film covers.' },
  { id: 'gallery', title: 'Gallery', page: 'gallery', path: '/gallery', description: 'Published gallery photographs and film covers. Existing category assignments are shown for reference.' },
  { id: 'videos', title: 'Videos', page: null, path: null, description: 'Existing playable films and original-source video links.' },
  { id: 'shared', title: 'Shared', page: 'shared', path: null, description: 'Logo, brand artwork and shared image placements.' },
  { id: 'appointments', title: 'Appointments', page: null, path: '/appointment', description: 'Appointment requests saved from the website booking form.' },
] as const
const photoPages = ['Homepage', 'About', 'Salon', 'Bridal', 'Academy', 'Gallery', 'Service Menu', 'Shared'] as const
const aliases: Record<string, string> = { media: 'gallery', contact: 'shared', appointment: 'shared', seo: 'shared' }
type BackupSearch = { section?: string; photoPage?: (typeof photoPages)[number] }
export const Route = createFileRoute('/admin')({
  validateSearch: (search: Record<string, unknown>): BackupSearch => {
    const section = typeof search.section === 'string' ? search.section : 'home'
    return {
      section: sections.some(item => item.id === section) || Object.hasOwn(aliases, section) ? section : 'home',
      photoPage: photoPages.includes(search.photoPage as (typeof photoPages)[number]) ? search.photoPage as (typeof photoPages)[number] : undefined,
    }
  },
  search: { middlewares: [stripSearchParams({ section: 'home', photoPage: undefined })] },
  beforeLoad: async () => {
    const access = await getEditorAccess()
    if (!access.signedIn) throw redirect({ to: '/login', search: { cmsPreview: undefined } })
    return { access }
  },
  loader: ({ context }) => context.access.admin ? getWebsiteSnapshot({ data: { preview: false } }) : null,
  headers: () => ({ 'Cache-Control': 'private, no-store, max-age=0' }),
  component: ReadOnlyBackup,
  errorComponent: () => <section className="mx-auto max-w-2xl px-5 py-16 text-neutral-950"><h1 className="text-4xl">Backup unavailable</h1><p role="alert" className="mt-5">We couldn’t load the website backup. No content has been changed. Try opening it again when your connection is available.</p><Link to="/" search={{ cmsPreview: undefined }} className="mt-6 inline-flex rounded-lg bg-neutral-950 px-4 py-3 text-white">View website</Link></section>,
})

function MediaPreview({ item, sourceUrl, category }: { item: LibraryImage; sourceUrl: string; category: string }) {
  const [failed, setFailed] = useState(false)
  const video = item.id.startsWith('video-')
  return <article className="min-w-0 overflow-hidden rounded-xl border border-neutral-200 bg-white">
    <div className="flex aspect-[4/3] min-w-0 items-center justify-center bg-neutral-100">
      {failed ? <p className="p-5 text-center text-sm text-neutral-600">Preview unavailable. The saved address has not been changed.</p> : video ? item.currentImage ? <video className="h-full w-full object-contain" src={item.currentImage} controls playsInline preload="metadata" aria-label={item.imageDescription || item.name} onError={() => setFailed(true)} /> : <p className="p-5 text-center text-sm text-neutral-600">Original-source video · opens on its original website below.</p> : item.currentImage ? <img className="h-full w-full object-contain" src={item.currentImage} alt={item.imageDescription || item.name} loading="lazy" onError={() => setFailed(true)} /> : <p className="p-5 text-sm text-neutral-600">No image saved for this placement.</p>}
    </div>
    <div className="min-w-0 space-y-3 p-5"><p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">{item.collection}</p><h3 className="text-lg font-semibold leading-snug">{item.name}</h3><p className="text-sm leading-6 text-neutral-600">{item.appearsOn}</p>{category && <p className="text-xs leading-5 text-neutral-600">Category: {category}</p>}<div className="flex flex-wrap gap-4 text-sm">{item.currentImage && <a className="inline-flex items-center gap-1 font-semibold underline underline-offset-4" href={item.currentImage} target="_blank" rel="noopener noreferrer">{video ? 'Open video file' : 'Open full image'}<ArrowUpRight size={14}/></a>}{sourceUrl && <a className="inline-flex items-center gap-1 underline underline-offset-4" href={sourceUrl} target="_blank" rel="noopener noreferrer">Original source<ArrowUpRight size={14}/></a>}</div></div>
  </article>
}

function ReadOnlyBackup() {
  const { access } = Route.useRouteContext()
  const snapshot = Route.useLoaderData()
  const { section: requestedSection } = Route.useSearch()
  const sectionId = aliases[requestedSection ?? 'home'] ?? requestedSection ?? 'home'
  const selected = sections.find(item => item.id === sectionId) ?? sections[0]
  const navigate = useNavigate()
  const signout = useAction(() => authClient.signOut(), { onSuccess: () => { void navigate({ to: '/login', search: { cmsPreview: undefined } }) } })
  const library = snapshot ? buildImageLibrary(snapshot.images, snapshot.documents) : []
  const media = snapshot ? resolveContent(snapshot.documents).media : null
  const metadata = new Map<string, { sourceUrl: string; category: string }>([
    ...(media ? [...media.photos, ...media.academyPhotos].map(photo => [`photo-${photo.id}`, { sourceUrl: photo.sourceUrl, category: photo.category }] as const) : []),
    ...(media ? [...media.videos, ...media.academyVideos].flatMap(film => [
      [`video-${film.id}`, { sourceUrl: film.url, category: film.category }] as const,
      [`poster-${film.id}`, { sourceUrl: film.url, category: film.category }] as const,
    ]) : []),
  ])
  const items = selected.id === 'mens' ? [] : selected.id === 'videos'
    ? library.filter(item => item.id.startsWith('video-'))
    : library.filter(item => !item.id.startsWith('video-') && selected.page !== null && item.pages.includes(selected.page as AdminImagePage))
  return <div className="min-h-screen bg-[#f7f4ed] text-neutral-950 [overflow-wrap:anywhere]">
    <a href="#backup-content" className="skip-link">Skip to backup</a>
    <header className="border-b border-white/10 bg-[#151513] px-5 py-5 text-white sm:px-8"><div className="mx-auto flex max-w-[1500px] min-w-0 flex-wrap items-center justify-between gap-4"><div><p className="text-xs font-semibold tracking-[.18em] text-[#dbc49d]">SPARK SALON & ACADEMY</p><p className="mt-2 flex items-center gap-2 text-sm text-neutral-200"><LockKeyhole size={15}/>Read-only website backup</p></div><div className="flex flex-wrap gap-3"><Link to="/" search={{ cmsPreview: undefined }} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-transparent px-4 py-2 text-sm text-white">View live website<ArrowUpRight size={15}/></Link><button className="inline-flex items-center gap-2 rounded-lg bg-[#dbc49d] px-4 py-2 text-sm font-semibold text-neutral-950 disabled:opacity-60" disabled={!signout.ready || signout.pending} type="button" onClick={() => signout.run()}><LogOut size={15}/>{signout.pending ? 'Signing out…' : 'Sign out'}</button></div></div></header>
    {signout.error && <p role="alert" className="mx-5 mt-4 text-red-800">{signout.error}</p>}
    {!access.admin || !snapshot ? <main id="backup-content" className="mx-auto my-12 max-w-xl rounded-xl border border-neutral-300 bg-white p-6"><h1 className="text-4xl">Backup access required</h1><p className="mt-4 leading-7">Signed in as {access.email}. This website account cannot view the protected backup. Website content management belongs in MonstarX Manage → Admin → Studio.</p><p className="mt-4 text-sm text-neutral-600">MonstarX project access is separate from this website sign-in.</p></main> : <div className="mx-auto grid max-w-[1500px] min-w-0 lg:grid-cols-[230px_minmax(0,1fr)]">
      <aside className="min-w-0 border-b border-neutral-300 p-5 lg:border-r lg:border-b-0 lg:p-6"><div className="lg:sticky lg:top-5 lg:max-h-[calc(100dvh-40px)] lg:overflow-y-auto"><p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-neutral-600"><FolderOpen size={15}/>Backup sections</p><nav aria-label="Read-only backup sections" className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">{sections.map(item => <Link key={item.id} to="/admin" search={{ section: item.id, cmsPreview: undefined }} aria-current={selected.id === item.id ? 'page' : undefined} className={`rounded-lg border px-3 py-3 text-sm ${selected.id === item.id ? 'border-neutral-950 bg-neutral-950 text-white' : 'border-transparent bg-transparent text-neutral-800 hover:border-neutral-300 hover:bg-white'}`}>{item.title}</Link>)}</nav><p className="mt-6 text-xs leading-6 text-neutral-600">Previews only. No upload, save, delete, reorder or publishing controls are available here.</p></div></aside>
      <main id="backup-content" tabIndex={-1} className="min-w-0 p-5 sm:p-8 lg:p-10">
        <aside className="mb-8 rounded-xl border border-amber-300 bg-amber-50 p-5 text-amber-950"><p className="font-semibold">Primary management: MonstarX Manage → Admin → Studio</p><p className="mt-2 text-sm leading-6">This address is only a read-only reference. The native website management workspace still needs to be configured in Admin Studio. Its upload controls and project permissions have not been configured by this update.</p><p className="mt-2 text-sm leading-6">Project Owner and Project Admin access must be handled inside MonstarX, not by creating website administrator accounts.</p></aside>
        <div className="mb-7 flex min-w-0 flex-wrap items-start justify-between gap-5"><div className="min-w-0"><p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#79603a]"><Eye size={15}/>Published website reference</p><h1 className="text-4xl tracking-tight sm:text-5xl">{selected.title}</h1><p className="mt-4 max-w-2xl text-sm leading-6 text-neutral-600">{selected.description}</p></div>{selected.path && <Link to={selected.path} search={{ cmsPreview: undefined }} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-950">Open this page<ArrowUpRight size={15}/></Link>}</div>
        <p className="mb-6 text-xs leading-6 text-neutral-600">Viewing as {access.email}. These previews read the existing published content; opening this backup does not save or publish changes. Shared media may appear in more than one section.</p>
        {selected.id === 'appointments' ? <AppointmentInbox /> : items.length ? <><h2 className="mb-4 text-lg font-semibold">{items.length} media {items.length === 1 ? 'placement' : 'placements'}</h2><div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">{items.map(item => <MediaPreview key={`${item.id}:${item.currentImage}`} item={item} sourceUrl={metadata.get(item.id)?.sourceUrl ?? ''} category={metadata.get(item.id)?.category ?? ''}/>)}</div></> : <section className="rounded-xl border border-dashed border-neutral-300 bg-white p-7"><h2 className="text-xl font-semibold">{selected.id === 'mens' ? 'Reserved for future uploads' : 'No media in this section'}</h2><p className="mt-3 text-sm leading-6 text-neutral-600">{selected.id === 'mens' ? 'This group is intentionally empty. No photographs have been invented or assigned to it. Future upload controls belong in the native Admin Studio workspace.' : 'No existing published media placements are listed here. No content has been removed.'}</p></section>}
      </main>
    </div>}
  </div>
}
