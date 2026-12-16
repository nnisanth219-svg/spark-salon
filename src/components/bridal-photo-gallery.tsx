import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { bridalPhotos } from '@/lib/bridal-media'
import { mediaSrc } from '@/lib/media-src'

const INTERVAL_MS = 5000

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduced(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  return reduced
}

export function BridalPhotoGallery() {
  const photos = bridalPhotos
  const reducedMotion = usePrefersReducedMotion()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const safeIndex = photos.length ? index % photos.length : 0
  const selected = photos[safeIndex]

  useEffect(() => {
    if (open || reducedMotion || photos.length < 2) return
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % photos.length)
    }, INTERVAL_MS)
    return () => window.clearInterval(id)
  }, [open, reducedMotion, photos.length])

  useEffect(() => {
    const dialog = dialogRef.current
    if (open && dialog && !dialog.open) dialog.showModal()
    if (!open && dialog?.open) dialog.close()
  }, [open])

  function step(direction: number) {
    setIndex((current) => (current + direction + photos.length) % photos.length)
  }

  if (!selected) return null

  return (
    <>
      <div
        className="page-photo story-page-photo"
        role="region"
        aria-roledescription="carousel"
        aria-label="Bridal photographs"
      >
        <div className="story-slider bridal-slider">
          {photos.map((photo, photoIndex) => {
            const active = photoIndex === safeIndex
            return (
              <button
                key={photo.id}
                type="button"
                className={`story-slide${active ? ' is-active' : ''}`}
                aria-hidden={!active}
                tabIndex={active ? 0 : -1}
                onClick={() => {
                  setIndex(photoIndex)
                  setOpen(true)
                }}
                aria-label={`View bridal photograph ${photoIndex + 1} of ${photos.length}`}
              >
                <img
                  src={mediaSrc(photo.src)}
                  alt={active ? photo.alt : ''}
                  width={photo.width}
                  height={photo.height}
                  style={{ objectPosition: photo.objectPosition }}
                  loading={photoIndex === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </button>
            )
          })}
        </div>
        <span className="sr-only" aria-live="polite">
          Photograph {safeIndex + 1} of {photos.length}
        </span>
      </div>

      <dialog
        ref={dialogRef}
        className="photo-dialog"
        aria-labelledby="bridal-photo-dialog-title"
        onClose={() => setOpen(false)}
        onCancel={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close()
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowLeft') {
            event.preventDefault()
            step(-1)
          }
          if (event.key === 'ArrowRight') {
            event.preventDefault()
            step(1)
          }
        }}
      >
        {open && (
          <div className="photo-dialog-inner">
            <header>
              <h2 id="bridal-photo-dialog-title">Bridal photographs</h2>
              <button type="button" autoFocus className="dialog-icon" onClick={() => dialogRef.current?.close()} aria-label="Close photo viewer">
                <X size={22} />
              </button>
            </header>
            <div className="dialog-photo-wrap">
              <img src={mediaSrc(selected.src)} width={selected.width} height={selected.height} alt={selected.alt} />
            </div>
            <div className="dialog-photo-info" aria-live="polite">
              <p>
                Bridal studio <span>{safeIndex + 1} / {photos.length}</span>
              </p>
            </div>
            <div className="dialog-pagination">
              <button type="button" className="dialog-icon" onClick={() => step(-1)} aria-label="Previous photograph">
                <ArrowLeft size={20} /> Previous
              </button>
              <span>Use arrow keys to explore</span>
              <button type="button" className="dialog-icon" onClick={() => step(1)} aria-label="Next photograph">
                Next <ArrowRight size={20} />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
