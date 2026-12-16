import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, X } from 'lucide-react'
import { useSiteImage } from '@/lib/site-images'
import { imagery } from '@/lib/brand'
import { storyPhotos } from '@/lib/story-media'
import { mediaSrc } from '@/lib/media-src'

const INTERVAL_MS = 5000

function useStoryGalleryPhotos() {
  const cover = useSiteImage('story', imagery.story)
  const interior1 = useSiteImage('story-interior-1', storyPhotos[1]!)
  const interior2 = useSiteImage('story-interior-2', storyPhotos[2]!)
  const interior3 = useSiteImage('story-interior-3', storyPhotos[3]!)
  const interior4 = useSiteImage('story-interior-4', storyPhotos[4]!)
  const interior5 = useSiteImage('story-interior-5', storyPhotos[5]!)
  const resolved = [cover, interior1, interior2, interior3, interior4, interior5]
  return storyPhotos
    .map((photo, index) => {
      const image = resolved[index]!
      return { ...photo, src: image.src, alt: image.alt, enabled: image.enabled }
    })
    .filter((photo) => photo.enabled)
}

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

export function StoryPhotoGallery() {
  const photos = useStoryGalleryPhotos()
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
    if (!photos.length) return
    setIndex((current) => (current + direction + photos.length) % photos.length)
  }

  if (!photos.length || !selected) return null

  return (
    <>
      <div
        className="page-photo story-page-photo"
        role="region"
        aria-roledescription="carousel"
        aria-label="Salon photographs"
      >
        <div className="story-slider">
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
                aria-label={`View salon photograph ${photoIndex + 1} of ${photos.length}`}
              >
                <img
                  src={mediaSrc(photo.src)}
                  alt={active ? photo.alt : ''}
                  width={photo.width}
                  height={photo.height}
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
        aria-labelledby="story-photo-dialog-title"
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
              <h2 id="story-photo-dialog-title">Inside Spark Salon</h2>
              <button type="button" autoFocus className="dialog-icon" onClick={() => dialogRef.current?.close()} aria-label="Close photo viewer">
                <X size={22} />
              </button>
            </header>
            <div className="dialog-photo-wrap">
              <img src={mediaSrc(selected.src)} width={selected.width} height={selected.height} alt={selected.alt} />
            </div>
            <div className="dialog-photo-info" aria-live="polite">
              <p>
                Our Story · Salon interiors <span>{safeIndex + 1} / {photos.length}</span>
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
