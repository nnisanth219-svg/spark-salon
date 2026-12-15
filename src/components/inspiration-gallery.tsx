import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import { displayDate } from '@/lib/business'
import { galleryFocusOptions, matchesGalleryFocus, type GalleryFocus } from '@/lib/gallery-focus'
import { useBrand, useWebsiteCopy } from '@/lib/website-content'
import { useSalonPhotos } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'

type Category = GalleryFocus | 'nails' | 'hair' | 'beauty'

export function InspirationGallery({ category = 'all', homepage = false }: { category?: Category; homepage?: boolean }) {
  const { site: business } = useBrand()
  const edit = useWebsiteCopy('gallery')
  const photos = useSalonPhotos()
  const trackRef = useRef<HTMLDivElement>(null)

  function scroll(direction: number) {
    const track = trackRef.current
    if (track) {
      track.scrollBy({
        left: direction * track.clientWidth * 0.8,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
    }
  }

  const visible = photos.filter((photo) => matchesGalleryFocus(photo, category))
  const ranked = homepage
    ? [...visible].sort((a, b) => {
        const rank = (photo: (typeof photos)[number]) => {
          if (photo.id.startsWith('gallery-')) return 5
          if (photo.id.startsWith('campaign-color') || photo.id.startsWith('campaign-smooth')) return 0
          if (photo.id.startsWith('campaign-')) return 1
          if (photo.category === 'Hair' || photo.category === 'Bridal') return 2
          return 3
        }
        return rank(a) - rank(b)
      })
    : visible
  const preview = homepage ? ranked.slice(0, 12) : visible
  const [active, setActive] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const selected = active === null ? undefined : preview[active]

  useEffect(() => {
    setActive(null)
  }, [category])

  useEffect(() => {
    const dialog = dialogRef.current
    if (active !== null && dialog && !dialog.open) dialog.showModal()
    if (active === null && dialog?.open) dialog.close()
  }, [active])

  function move(direction: number) {
    setActive((current) =>
      current === null || !preview.length ? null : (current + direction + preview.length) % preview.length,
    )
  }

  return edit(
    <section
      id="instagram"
      className={`site-container section-space gallery-section instagram-showcase ${homepage ? 'gallery-preview' : 'gallery-full'}`}
    >
      <div className="section-heading">
        <div>
          <p className="eyebrow">{homepage ? 'GALLERY PREVIEW' : 'THE SPARK GALLERY'}</p>
          <h2>
            {homepage ? (
              <>
                Beauty,
                <br />
                <em>in focus.</em>
              </>
            ) : (
              <>@{business.handle}</>
            )}
          </h2>
        </div>
        <div className="section-aside">
          {homepage ? (
            <Link to="/services" search={{ category: 'all', gallery: undefined }} className="button button-dark">
              Explore salon categories <ArrowUpRight size={16} />
            </Link>
          ) : (
            <a href={business.instagram} target="_blank" rel="noreferrer" className="button button-dark">
              Visit Instagram <ArrowUpRight size={16} />
            </a>
          )}
        </div>
      </div>

      {!homepage && (
        <nav className="category-nav gallery-focus-nav" aria-label="Gallery categories">
          {galleryFocusOptions.map((item) => (
            <Link
              key={item.value}
              to="/services"
              search={{ category: 'all', gallery: undefined }}
              className={`category-chip ${category === item.value ? 'active' : ''}`}
              aria-current={category === item.value ? 'page' : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      )}

      {!homepage && (
        <div className="photo-strip-toolbar">
          <p className="fine-print">
            {preview.length
              ? `${preview.length} photographs · Select a photo to enlarge`
              : 'Find your inspiration'}
          </p>
        </div>
      )}

      {homepage && preview.length > 1 && (
        <div className="photo-strip-toolbar">
          <p className="fine-print">Scroll to explore · Select a photo to enlarge</p>
          <div className="film-scroll-controls">
            <button type="button" className="film-arrow" aria-label="Scroll to earlier photographs" onClick={() => scroll(-1)}>
              <ArrowLeft size={19} />
            </button>
            <button type="button" className="film-arrow" aria-label="Scroll to later photographs" onClick={() => scroll(1)}>
              <ArrowRight size={19} />
            </button>
          </div>
        </div>
      )}

      {preview.length ? (
        <div
          ref={homepage ? trackRef : undefined}
          className={homepage ? 'inspiration-grid instagram-photo-track' : 'gallery-masonry'}
          role="region"
          aria-label={homepage ? 'Spark gallery preview, scroll horizontally' : 'Spark gallery photographs'}
          tabIndex={homepage ? 0 : undefined}
        >
          {preview.map((photo, index) => (
            <figure className={`inspiration-photo ${photo.isPromotion ? 'archive-photo' : ''}`} key={photo.id}>
              <button
                type="button"
                className="photo-open"
                onClick={() => setActive(index)}
                aria-label={`Enlarge ${photo.category} image ${index + 1}`}
              >
                <img
                  src={mediaSrc(photo.src)}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  alt={
                    photo.isPromotion
                      ? `Historical Spark Salon nail promotion from ${displayDate(photo.date)}; not a current offer`
                      : photo.alt
                  }
                />
                <span className="photo-expand" aria-hidden="true">
                  <Expand size={17} />
                </span>
              </button>
              {!homepage && (
                <figcaption>
                  <span>
                    {photo.isPromotion
                      ? `FROM THE ARCHIVE · ${displayDate(photo.date)}`
                      : `${[photo.category.toUpperCase(), displayDate(photo.date)].filter(Boolean).join(' · ')}`}
                  </span>
                  {photo.credit.includes('Campaign inspiration') && (
                    <p className="gallery-inspiration-note">Campaign inspiration · not a Spark customer result</p>
                  )}
                  {photo.isPromotion && <p>Past promotion. Ask us for current prices and offers.</p>}
                  {photo.sourceUrl && (
                    <a className="instagram-original" href={photo.sourceUrl} target="_blank" rel="noreferrer">
                      Original photo source ↗
                    </a>
                  )}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      ) : (
        <p className="fine-print">
          Explore{' '}
          <Link to="/services" search={{ category: 'all', gallery: undefined }} className="text-link">
            Salon categories <ArrowUpRight size={14} />
          </Link>
          .
        </p>
      )}

      {!homepage && (
        <details className="media-credits" id="credits">
          <summary>Photography & source credits</summary>
          <p>
            Campaign inspiration photographs are commercially licensed stock imagery used for mood and service
            storytelling. They are not presented as Spark Salon customer results.
          </p>
          <ul>
            {photos.map((photo, index) => (
              <li key={photo.id}>
                {photo.sourceUrl ? (
                  <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
                    {photo.category} photograph {index + 1} · {displayDate(photo.date)} · {photo.credit} ↗
                  </a>
                ) : (
                  <span>
                    {photo.category} photograph {index + 1} · {photo.credit}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      <dialog
        ref={dialogRef}
        className="photo-dialog"
        aria-labelledby="photo-dialog-title"
        onClose={() => setActive(null)}
        onCancel={() => setActive(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close()
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            move(-1)
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            move(1)
          }
        }}
      >
        {selected && (
          <div className="photo-dialog-inner">
            <header>
              <h2 id="photo-dialog-title">The Spark portfolio</h2>
              <button type="button" autoFocus className="dialog-icon" onClick={() => dialogRef.current?.close()} aria-label="Close photo viewer">
                <X size={22} />
              </button>
            </header>
            <div className="dialog-photo-wrap">
              <img src={mediaSrc(selected.src)} width={selected.width} height={selected.height} alt={selected.alt} />
            </div>
            <div className="dialog-photo-info" aria-live="polite">
              <p>
                {selected.category} · {displayDate(selected.date)}{' '}
                <span>
                  {(active ?? 0) + 1} / {preview.length}
                </span>
              </p>
              {selected.credit.includes('Campaign inspiration') && (
                <p className="gallery-inspiration-note">Campaign inspiration · not a Spark customer result</p>
              )}
              {selected.isPromotion && <p className="archive-warning">Past promotion. Ask us for current prices and offers.</p>}
              {selected.sourceUrl ? (
                <a className="text-link light-link" href={selected.sourceUrl} target="_blank" rel="noreferrer">
                  {selected.credit} · Original photo source <ArrowUpRight size={14} />
                </a>
              ) : (
                <p>{selected.credit}</p>
              )}
            </div>
            <div className="dialog-pagination">
              <button type="button" className="dialog-icon" onClick={() => move(-1)} aria-label="Previous photograph">
                <ArrowLeft size={20} /> Previous
              </button>
              <span>Use arrow keys to explore</span>
              <button type="button" className="dialog-icon" onClick={() => move(1)} aria-label="Next photograph">
                Next <ArrowRight size={20} />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>,
  )
}
