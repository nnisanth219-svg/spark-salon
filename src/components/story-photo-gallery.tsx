import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react'
import { useSiteImage } from '@/lib/site-images'
import { imagery } from '@/lib/brand'
import { storyPhotos } from '@/lib/story-media'
import { mediaSrc } from '@/lib/media-src'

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

export function StoryPhotoGallery() {
  const photos = useStoryGalleryPhotos()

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
