import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import { academyInstagramUrl } from '@/lib/academy-media'
import { useAcademyPhotos } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'
import { useWebsiteCopy } from '@/lib/website-content'

export function AcademyGallery({ homepage = false }: { homepage?: boolean }) {
  const edit = useWebsiteCopy('academy')
  const academyPhotos = useAcademyPhotos()
  const trackRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const selected = active === null ? undefined : academyPhotos[active]

  function scroll(direction: number) {
    const track = trackRef.current
    if (track) {
      track.scrollBy({
        left: direction * track.clientWidth * 0.8,
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
      })
    }
  }

  function move(direction: number) {
    setActive((current) =>
      current === null || !academyPhotos.length ? null : (current + direction + academyPhotos.length) % academyPhotos.length,
    )
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (active !== null && dialog && !dialog.open) dialog.showModal()
    if (active === null && dialog?.open) dialog.close()
  }, [active])

  return edit(
    <section id="academy-instagram" className="site-container section-space gallery-section instagram-showcase" aria-labelledby="academy-instagram-heading">
      <div className="section-heading">
        <div className="min-w-0">
          <p className="eyebrow">THE SPARK ACADEMY INSTAGRAM</p>
          <h2 id="academy-instagram-heading">@spark_academy_tnj</h2>
          <p className="instagram-intro">Explore academy moments. Open any photograph to enlarge it, and follow its original post when available.</p>
        </div>
        <div className="section-aside">
          <a href={academyInstagramUrl} target="_blank" rel="noreferrer" className="button button-dark">
            Visit Academy Instagram <ArrowUpRight size={16} />
          </a>
          {homepage ? (
            <Link to="/academy" className="text-link">
              Explore the academy <ArrowUpRight size={16} />
            </Link>
          ) : (
            <span className="fine-print">Photos shared by the academy · open any photo to enlarge</span>
          )}
        </div>
      </div>

      <div className="photo-strip-toolbar">
        <p className="fine-print">{academyPhotos.length} photographs · Scroll to explore · Select a photo to enlarge</p>
        <div className="film-scroll-controls">
          <button type="button" className="film-arrow" aria-label="Scroll to earlier academy photographs" onClick={() => scroll(-1)}>
            <ArrowLeft size={19} />
          </button>
          <button type="button" className="film-arrow" aria-label="Scroll to later academy photographs" onClick={() => scroll(1)}>
            <ArrowRight size={19} />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="inspiration-grid instagram-photo-track"
        role="region"
        aria-label="Spark Academy Instagram photographs, scroll horizontally"
        tabIndex={0}
      >
        {academyPhotos.map((photo, index) => (
          <figure className="inspiration-photo" key={photo.id}>
            <button
              type="button"
              className="photo-open"
              onClick={() => setActive(index)}
              aria-label={`Enlarge academy photograph ${index + 1}`}
            >
              <img src={mediaSrc(photo.src)} width={photo.width} height={photo.height} loading="lazy" alt={photo.alt} />
              <span className="photo-expand" aria-hidden="true">
                <Expand size={17} />
              </span>
            </button>
            <figcaption>
              <span>{photo.category.toUpperCase()} · SHARED BY THE ACADEMY</span>
              {photo.sourceUrl && <a className="instagram-original" href={photo.sourceUrl} target="_blank" rel="noreferrer">
                Original photo source ↗
              </a>}
            </figcaption>
          </figure>
        ))}
      </div>

      <details className="media-credits">
        <summary>Photography &amp; source credits</summary>
        <p>Photo credits and original sources are shown where available.</p>
        <ul>
          {academyPhotos.map((photo, index) => (
            <li key={photo.id}>
              {photo.sourceUrl ? <a href={photo.sourceUrl} target="_blank" rel="noreferrer">
                Academy photograph {index + 1}{photo.credit ? ` · ${photo.credit}` : ''} ↗
              </a> : <span>Academy photograph {index + 1}{photo.credit ? ` · ${photo.credit}` : ''}</span>}
            </li>
          ))}
        </ul>
      </details>

      <dialog
        ref={dialogRef}
        className="photo-dialog"
        aria-labelledby="academy-photo-dialog-title"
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
              <h2 id="academy-photo-dialog-title">Spark Academy work</h2>
              <button type="button" autoFocus className="dialog-icon" onClick={() => dialogRef.current?.close()} aria-label="Close photo viewer">
                <X size={22} />
              </button>
            </header>
            <div className="dialog-photo-wrap">
              <img src={mediaSrc(selected.src)} width={selected.width} height={selected.height} alt={selected.alt} />
            </div>
            <div className="dialog-photo-info" aria-live="polite">
              <p>
                {selected.category} · Shared by the academy <span>{(active ?? 0) + 1} / {academyPhotos.length}</span>
              </p>
              {selected.sourceUrl ? <a className="text-link light-link" href={selected.sourceUrl} target="_blank" rel="noreferrer">
                {selected.credit ? `${selected.credit} · ` : ''}Original source <ArrowUpRight size={14} />
              </a> : selected.credit ? <p>{selected.credit}</p> : null}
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
