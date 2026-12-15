import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react'
import { useEditorialImage } from '@/lib/site-images'
import { imagery } from '@/lib/brand'
import { storyPhotos } from '@/lib/story-media'
import { mediaSrc } from '@/lib/media-src'

export function StoryPhotoGallery() {
  const cover = useEditorialImage(imagery.story)
  const photos = storyPhotos.map((photo, index) =>
    index === 0 ? { ...photo, src: cover.src, alt: cover.alt, enabled: cover.enabled } : { ...photo, enabled: true },
  ).filter((photo) => photo.enabled)

  const [active, setActive] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const selected = active === null ? undefined : photos[active]

  function move(direction: number) {
    setActive((current) =>
      current === null || !photos.length ? null : (current + direction + photos.length) % photos.length,
    )
  }

  useEffect(() => {
    const dialog = dialogRef.current
    if (active !== null && dialog && !dialog.open) dialog.showModal()
    if (active === null && dialog?.open) dialog.close()
  }, [active])

  if (!photos.length) return null

  const coverPhoto = photos[0]!

  return (
    <>
      <div className="page-photo story-page-photo">
        <button
          type="button"
          className="photo-open story-photo-open"
          onClick={() => setActive(0)}
          aria-label={`View salon photographs, 1 of ${photos.length}`}
        >
          <figure className="editorial-photo">
            <img
              src={mediaSrc(coverPhoto.src)}
              alt={coverPhoto.alt}
              width={coverPhoto.width}
              height={coverPhoto.height}
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </figure>
          <span className="photo-expand" aria-hidden="true">
            <Expand size={17} />
          </span>
          <span className="story-photo-hint">{photos.length} photos</span>
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className="photo-dialog"
        aria-labelledby="story-photo-dialog-title"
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
                Our Story · Salon interiors <span>{(active ?? 0) + 1} / {photos.length}</span>
              </p>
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
    </>
  )
}
