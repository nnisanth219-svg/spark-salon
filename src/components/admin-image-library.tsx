import { Link } from '@tanstack/react-router'
import { buildImageLibrary } from '@/lib/image-library'
import { useImageRecords } from '@/lib/site-images'
import { useWebsite } from '@/lib/website-content'
import { mediaSrc } from '@/lib/media-src'

export function AdminImageLibrary() {
  const images = useImageRecords()
  const { documents } = useWebsite()
  const library = buildImageLibrary(images, documents)
  const groups = [...new Set(library.map(image => image.collection))]
  return <section id="image-library" className="my-10 min-w-0 scroll-mt-32 rounded-xl border border-neutral-300 bg-white p-4 text-neutral-900 sm:p-6">
    <h2 className="text-3xl">Your website media <span className="text-lg">({library.length})</span></h2>
    <p className="mt-3 max-w-3xl text-sm leading-6">Find the current image, its name and where it appears. Choose Replace this image to go to its existing replacement controls. Your website keeps the same layout.</p>
    <aside className="mt-4 rounded-lg bg-neutral-100 p-4 text-sm leading-6"><strong>Using Manage → Admin?</strong> In <strong>Website Image Library</strong>, change a photo’s Current image to a public HTTPS image address or a public website image path and save the row. The same photo updates wherever it appears. To choose a JPG from your device and preview it before saving, use Replace this image here instead. Publish the latest website changes before expecting the new connection to work on your live site.</aside>
    <nav aria-label="Image collections" className="my-5 flex flex-wrap gap-x-5 gap-y-3 text-sm underline underline-offset-4">{groups.map((group, index) => <a key={group} href={`#image-collection-${index}`}>{group}</a>)}</nav>
    {groups.map((group, index) => <section key={group} id={`image-collection-${index}`} className="mt-8 min-w-0 scroll-mt-32">
      <h3 className="mb-4 text-xl">{group}</h3>
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">{library.filter(image => image.collection === group).map(image => <article key={image.id} className="min-w-0 overflow-hidden rounded-lg border border-neutral-200">
        <div className={`flex aspect-[4/3] items-center justify-center p-3 ${image.id === 'logo' ? 'bg-black' : 'bg-neutral-100'}`}>{image.id.startsWith('video-') ? image.currentImage ? <video src={mediaSrc(image.currentImage)} controls playsInline preload="metadata" aria-label={image.name} className="h-full w-full object-contain" /> : <span className="text-sm text-neutral-700">Instagram story · no playable video file</span> : <img src={mediaSrc(image.currentImage)} alt={image.imageDescription} loading="lazy" className="h-full w-full object-contain" />}</div>
        <div className="p-4"><h4 className="break-words font-semibold">{image.name}</h4><p className="mt-2 text-xs leading-5 text-neutral-700"><strong>Appears on:</strong> {image.appearsOn}</p><Link to="/admin" hash={image.replaceImageLink.split('#')[1]} onClick={() => { const target = document.getElementById(image.replaceImageLink.split('#')[1]); if (target instanceof HTMLDetailsElement) target.open = true }} className="mt-4 inline-flex rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-neutral-900">{image.id.startsWith('video-') ? 'Replace this video' : 'Replace this image'}</Link></div>
      </article>)}</div>
    </section>)}
  </section>
}
