import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { useAction } from '@/lib/actions'
import { buildImageLibrary } from '@/lib/image-library'
import type { AdminImagePage, LibraryImage } from '@/lib/image-library'
import { imageFormSchema, useImageRecords } from '@/lib/site-images'
import { useWebsite } from '@/lib/website-content'
import { mediaSrc } from '@/lib/media-src'
import { validateInput } from '@/lib/monstarx/validation'
import { inspectImageSave, uploadWebsiteImage } from '@/server/site-editor'

type PageFilter = 'All' | 'Homepage' | 'About' | 'Salon' | 'Bridal' | 'Academy' | 'Gallery' | 'Service Menu' | 'Shared'
const filterToPage: Record<Exclude<PageFilter, 'All'>, AdminImagePage> = {
  Homepage: 'home',
  About: 'about',
  Salon: 'services',
  Bridal: 'bridal',
  Academy: 'academy',
  Gallery: 'gallery',
  'Service Menu': 'pricing',
  Shared: 'shared',
}
const mediaFilters: PageFilter[] = ['All', 'Homepage', 'About', 'Salon', 'Bridal', 'Academy', 'Gallery', 'Service Menu', 'Shared']

function pagesFor(image: LibraryImage): PageFilter[] {
  const labels: Partial<Record<AdminImagePage, PageFilter>> = {
    home: 'Homepage',
    about: 'About',
    services: 'Salon',
    bridal: 'Bridal',
    academy: 'Academy',
    gallery: 'Gallery',
    pricing: 'Service Menu',
    shared: 'Shared',
  }
  return image.pages.map((page) => labels[page]).filter((label): label is PageFilter => !!label)
}

function formatSize(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`
}

function frameFor(image: LibraryImage) {
  if (image.id === 'share') return 'aspect-[1200/630] bg-neutral-950 [&_img]:object-contain'
  if (image.collection === 'Logo & branding') return 'aspect-[4/3] bg-neutral-950 [&_img]:object-contain'
  if (image.collection === 'Video covers') return 'aspect-[9/16] bg-neutral-950 [&_img]:object-contain'
  if (image.id === 'hero' || image.id.startsWith('hero-slide-')) return 'aspect-[2/3] max-h-80 bg-neutral-950 [&_img]:object-contain'
  return 'aspect-[3/4] bg-neutral-100 [&_img]:object-cover'
}

function isAllowedMarketingFile(file: File) {
  if (!file.size || file.size > 5 * 1024 * 1024) return { ok: false as const, reason: 'size' as const }
  if (file.type === 'image/jpeg' && /\.jpe?g$/i.test(file.name)) return { ok: true as const }
  if (file.type === 'image/png' && /\.png$/i.test(file.name)) return { ok: true as const }
  if (file.type === 'image/webp' && /\.webp$/i.test(file.name)) return { ok: true as const }
  return { ok: false as const, reason: 'type' as const }
}

function MarketingPhotoCard({ image }: { image: LibraryImage }) {
  const [generation, setGeneration] = useState(0)
  return <PhotoForm key={generation} image={image} reconciled={() => setGeneration((value) => value + 1)} />
}

function PhotoForm({ image, reconciled }: { image: LibraryImage; reconciled: () => void }) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [message, setMessage] = useState('')
  const [localError, setLocalError] = useState('')
  const [unconfirmed, setUnconfirmed] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const [savedUrl, setSavedUrl] = useState('')
  const [alt, setAlt] = useState(image.imageDescription)
  const [credit, setCredit] = useState(image.collection === 'Academy photographs' ? 'Spark Academy' : 'Spark Salon')
  const [sourceUrl, setSourceUrl] = useState('')
  const [takenOn, setTakenOn] = useState('')
  const [archive, setArchive] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const operation = useRef('')
  const errorId = `photo-error-${image.id}`
  const isPhoto = image.id.startsWith('photo-')
  useEffect(() => {
    if (!file) {
      setPreview('')
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  const save = useAction(uploadWebsiteImage, {
    validate: (input) => validateInput(imageFormSchema, input?.data),
    onSuccess: () => {
      setMessage('Saved. The live website now uses this photo.')
      setLocalError('')
      setFile(null)
      if (input.current) input.current.value = ''
    },
    onError: (message) => {
      setLocalError(message)
      if (/could not confirm|could not be confirmed|connection/i.test(message)) setUnconfirmed(true)
    },
  })
  const inspect = useAction(inspectImageSave, {
    onSuccess: (result) => {
      if ('saved' in result) {
        setConfirmed(result.saved === true)
        setSavedUrl(result.url ?? '')
        setMessage(
          result.saved
            ? 'This exact save is confirmed. Continue with the saved photo below.'
            : 'This save is not confirmed yet. Your draft is kept and no retry has been sent. Check again shortly.',
        )
      }
    },
  })
  const blocked = save.uncertain || unconfirmed
  function clearError() {
    setLocalError('')
    setMessage('')
    save.clearError()
  }
  function removeChoice() {
    setFile(null)
    if (input.current) input.current.value = ''
    clearError()
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!save.ready || save.pending || blocked) return
    if (!file) {
      setLocalError('Choose a JPG, PNG or WebP image first, then save.')
      return
    }
    const data = new FormData()
    operation.current = crypto.randomUUID()
    data.set('id', image.id)
    data.set('mode', 'marketing')
    data.set('file', file)
    data.set('alt', alt)
    data.set('credit', credit)
    data.set('sourceUrl', sourceUrl)
    data.set('takenOn', takenOn)
    data.set('archive', String(archive))
    data.set('operationId', operation.current)
    clearError()
    save.run({ data })
  }
  const error = localError || save.error
  const field = 'mt-1 block w-full min-w-0 rounded border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900'
  return (
    <article className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white text-neutral-900">
      <div className="p-4 pb-0">
        <h3 className="break-words text-lg font-semibold">{image.name}</h3>
        <p className="mt-1 text-xs leading-5 text-neutral-600">
          <strong>Appears on:</strong> {image.appearsOn}
        </p>
      </div>
      <div className="p-4">
        <p className="mb-2 text-xs font-semibold">Current photo</p>
        <div className={`w-full overflow-hidden rounded-lg ${frameFor(image)}`}>
          <img src={mediaSrc(image.currentImage)} alt={image.imageDescription} loading="eager" className="h-full w-full" />
        </div>
      </div>
      <form noValidate onSubmit={submit} className="min-w-0 px-4 pb-4">
        <fieldset disabled={!save.ready || save.pending || blocked} className="min-w-0 space-y-3">
          <label className="block text-sm font-semibold">
            Choose image
            <input
              ref={input}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
              aria-invalid={!!error}
              aria-describedby={error ? errorId : undefined}
              className="mt-2 block w-full min-w-0 max-w-full text-xs file:mr-2 file:rounded file:border-0 file:bg-neutral-900 file:px-3 file:py-2 file:text-white"
              onChange={(event) => {
                const chosen = event.target.files?.[0]
                clearError()
                if (!chosen) return
                const check = isAllowedMarketingFile(chosen)
                if (!check.ok) {
                  setLocalError(
                    check.reason === 'size'
                      ? 'Choose an image of at most 5 MB. Your previous choice has been kept.'
                      : 'Choose a valid JPG, PNG or WebP image. Your previous choice has been kept.',
                  )
                  event.target.value = ''
                  return
                }
                setFile(chosen)
              }}
            />
          </label>
          <p className="text-xs text-neutral-600">JPG, PNG or WebP · up to 5 MB. Shared photos change in every listed location.</p>
          {preview && (
            <div className="min-w-0 rounded-lg border border-amber-300 bg-amber-50 p-3">
              <p className="mb-2 text-xs font-semibold text-neutral-900">New preview · not saved</p>
              <div className={`overflow-hidden rounded ${frameFor(image)}`}>
                <img src={preview} alt={`New preview for ${image.name}`} className="h-full w-full" />
              </div>
              <p className="mt-2 break-all text-xs text-neutral-700">
                {file?.name} · {formatSize(file?.size ?? 0)}
              </p>
              <button type="button" onClick={removeChoice} className="mt-2 text-xs text-neutral-900 underline underline-offset-4">
                Remove choice
              </button>
            </div>
          )}
          <details open={error ? true : undefined} className="rounded-lg border border-neutral-200 p-3">
            <summary className="cursor-pointer text-xs font-semibold">Photo description{isPhoto ? ' & credit' : ''}</summary>
            <p className="mt-2 text-xs leading-5 text-neutral-600">
              Describe the replacement. For real work, use its own credit and source, not those of the previous photograph.
            </p>
            <label className="mt-3 block text-xs">
              Image description
              <input
                aria-invalid={!!error}
                aria-describedby={error ? errorId : undefined}
                value={alt}
                onChange={(event) => {
                  setAlt(event.target.value)
                  clearError()
                }}
                maxLength={200}
                className={field}
              />
            </label>
            {isPhoto && (
              <>
                <label className="mt-3 block text-xs">
                  Credit
                  <input
                    aria-invalid={!!error}
                    aria-describedby={error ? errorId : undefined}
                    value={credit}
                    onChange={(event) => {
                      setCredit(event.target.value)
                      clearError()
                    }}
                    maxLength={200}
                    className={field}
                  />
                </label>
                <label className="mt-3 block text-xs">
                  Original photo link (optional)
                  <input
                    type="url"
                    aria-invalid={!!error}
                    aria-describedby={error ? errorId : undefined}
                    value={sourceUrl}
                    onChange={(event) => {
                      setSourceUrl(event.target.value)
                      clearError()
                    }}
                    className={field}
                  />
                </label>
                <label className="mt-3 block text-xs">
                  Photo date (optional)
                  <input
                    type="date"
                    aria-invalid={!!error}
                    aria-describedby={error ? errorId : undefined}
                    value={takenOn}
                    onChange={(event) => {
                      setTakenOn(event.target.value)
                      clearError()
                    }}
                    className={field}
                  />
                </label>
                <label className="mt-3 flex gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={archive}
                    onChange={(event) => {
                      setArchive(event.target.checked)
                      clearError()
                    }}
                  />
                  Historical promotion (date required)
                </label>
              </>
            )}
          </details>
          <button type="submit" className="inline-flex rounded-md bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-700">
            {save.pending ? 'Saving photo…' : 'Save for this photo'}
          </button>
        </fieldset>
        {error && (
          <p id={errorId} role="alert" className="mt-3 text-sm text-red-700">
            {error}
          </p>
        )}
      </form>
      {blocked && (
        <div className="space-y-3 px-4 pb-4">
          <p className="text-xs leading-5">Check this save before making another change. Your chosen photo is kept here.</p>
          <button
            type="button"
            disabled={!inspect.ready || inspect.pending}
            onClick={() => inspect.run({ data: { id: image.id, operationId: operation.current } })}
            className="rounded border border-neutral-400 bg-white px-3 py-2 text-xs font-semibold text-neutral-900"
          >
            {inspect.pending ? 'Checking saved photo…' : 'Check saved photo'}
          </button>
          {savedUrl && (
            <a href={savedUrl} target="_blank" rel="noreferrer" className="block text-xs underline">
              View the stored photo in a new tab
            </a>
          )}
          {confirmed && (
            <button type="button" onClick={reconciled} className="rounded bg-neutral-900 px-3 py-2 text-xs text-white">
              Continue with confirmed photo
            </button>
          )}
          {inspect.error && (
            <p role="alert" className="text-xs text-red-700">
              {inspect.error}
            </p>
          )}
        </div>
      )}
      {message && (
        <p role="status" className="px-4 pb-4 text-xs leading-5 text-green-800">
          {message}
        </p>
      )}
    </article>
  )
}

function belongsToScope(image: LibraryImage, pageScope: string, filter: PageFilter) {
  if (pageScope === 'media') {
    if (filter === 'All') return true
    return image.pages.includes(filterToPage[filter])
  }
  if (pageScope === 'shared') return image.pages.includes('shared') || image.collection === 'Logo & branding'
  return image.pages.includes(pageScope as AdminImagePage)
}

export function MarketingPhotos({ pageScope = 'media' }: { pageScope?: string }) {
  const images = useImageRecords()
  const { documents } = useWebsite()
  const library = buildImageLibrary(images, documents).filter((image) => !image.id.startsWith('video-'))
  const { photoPage } = useSearch({ from: '/admin' })
  const filter: PageFilter =
    photoPage === 'Homepage' ||
    photoPage === 'About' ||
    photoPage === 'Salon' ||
    photoPage === 'Bridal' ||
    photoPage === 'Academy' ||
    photoPage === 'Gallery' ||
    photoPage === 'Service Menu' ||
    photoPage === 'Shared'
      ? photoPage
      : 'All'
  const navigate = useNavigate({ from: '/admin' })
  const belongs = (image: LibraryImage) => belongsToScope(image, pageScope, filter)
  const visible = library.filter(belongs)
  return (
    <section id="marketing-photos" aria-label="Marketing photos" className="my-10 min-w-0 scroll-mt-32 rounded-xl border border-neutral-300 bg-white p-4 text-neutral-900 sm:p-6">
      <h2 className="text-3xl">
        {pageScope === 'media' ? 'All website images' : 'Images on this page'} <span className="text-lg">({visible.length})</span>
      </h2>
      <p className="mt-3 max-w-3xl text-sm leading-6">
        Every photograph on this page is listed below — including the header logo. Choose a JPG, PNG or WebP, preview it and save that photo only. Replacements fit the existing website shape without stretching.
      </p>
      <p className="mt-2 text-xs text-neutral-600">A shared photo (such as the logo) changes everywhere it appears. Page filters keep unsaved choices.</p>
      {pageScope === 'media' && (
        <div role="group" aria-label="Filter photos by page" className="mt-5 flex flex-wrap gap-2">
          {mediaFilters.map((page) => (
            <button
              key={page}
              type="button"
              aria-pressed={filter === page}
              onClick={() => {
                void navigate({
                  search: (previous) => ({ ...previous, photoPage: page === 'All' ? undefined : page }),
                  hash: 'marketing-photos',
                  resetScroll: false,
                })
              }}
              className={`rounded-full border px-4 py-2 text-sm font-semibold ${filter === page ? 'border-neutral-900 bg-neutral-900 text-white' : 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-900'}`}
            >
              {page} ({page === 'All' ? library.length : library.filter((image) => pagesFor(image).includes(page)).length})
            </button>
          ))}
        </div>
      )}
      {!visible.length && <p className="mt-6 text-sm">No photos appear on this page yet.</p>}
      <div className="mt-6 grid min-w-0 grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {library.map((image) => (
          <div id={`marketing-${image.id}`} key={image.id} hidden={!belongs(image)} className="min-w-0 scroll-mt-32">
            <MarketingPhotoCard image={image} />
          </div>
        ))}
      </div>
    </section>
  )
}
