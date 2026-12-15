import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react'
import { useSalonPhotos } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'
import {
  isSalonGalleryCategory,
  salonGalleryIntros,
  salonGalleryLabels,
  type SalonGalleryCategoryId,
} from '@/lib/salon-gallery'

export function CategoryGallery({
  categoryId,
  categoryName,
}: {
  categoryId: string
  categoryName: string
}) {
  const photos = useSalonPhotos()
    .filter(
      (photo) =>
        photo.enabled &&
        isSalonGalleryCategory(categoryId) &&
        Array.isArray(photo.salonCategories) &&
        photo.salonCategories.includes(categoryId as SalonGalleryCategoryId),
    )
    .slice()
    .sort((a, b) => {
      const orderA = a.sortOrder ?? Number.MAX_SAFE_INTEGER
      const orderB = b.sortOrder ?? Number.MAX_SAFE_INTEGER
      if (orderA !== orderB) return orderA - orderB
      return a.id.localeCompare(b.id)
    })
  const [active, setActive] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const selected = active === null ? undefined : photos[active]
  const heading = salonGalleryLabels[categoryId as SalonGalleryCategoryId] ?? categoryName
  const intro =
    isSalonGalleryCategory(categoryId) ? salonGalleryIntros[categoryId] : 'Photographs assigned to this salon category.'

  useEffect(() => {
    setActive(null)
  }, [categoryId])

  useEffect(() => {
    const dialog = dialogRef.current
    if (active !== null && dialog && !dialog.open) dialog.showModal()
    if (active === null && dialog?.open) dialog.close()
  }, [active])

  function move(direction: number) {
    setActive((current) =>
      current === null || !photos.length ? null : (current + direction + photos.length) % photos.length,
    )
  }

  return (
    <section className="category-gallery section-space" aria-labelledby="category-gallery-heading">
      <div className="site-container">
        <div className="category-gallery-head">
          <Link to="/services" search={{ category: 'all', gallery: undefined }} className="text-link category-gallery-back">
            <ArrowLeft size={15} /> Back to categories
          </Link>
          <p className="eyebrow">SALON PORTFOLIO</p>
          <h2 id="category-gallery-heading">{heading}</h2>
          <p className="category-gallery-intro">{intro}</p>
          <p className="category-gallery-count">
            {photos.length
              ? `${photos.length} photograph${photos.length === 1 ? '' : 's'}`
              : 'No photographs assigned yet — add them in Website admin → Gallery media.'}
          </p>
        </div>

        {photos.length > 0 && (
          <div className="category-gallery-grid">
            {photos.map((photo, index) => (
              <button
                key={photo.id}
                type="button"
                className="category-gallery-card photo-open"
                onClick={() => setActive(index)}
                aria-label={`Enlarge ${photo.alt || heading} (${index + 1} of ${photos.length})`}
              >
                <img
                  src={mediaSrc(photo.src)}
                  alt={photo.alt}
                  width={photo.width}
                  height={photo.height}
                  loading="lazy"
                  decoding="async"
                />
                <span className="photo-expand" aria-hidden="true">
                  <Expand size={17} />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className="photo-dialog"
        aria-labelledby="category-photo-dialog-title"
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
              <h2 id="category-photo-dialog-title">{heading}</h2>
              <button type="button" autoFocus className="dialog-icon" onClick={() => dialogRef.current?.close()} aria-label="Close photo viewer">
                <X size={22} />
              </button>
            </header>
            <div className="dialog-photo-wrap">
              <img src={mediaSrc(selected.src)} width={selected.width} height={selected.height} alt={selected.alt} />
            </div>
            <div className="dialog-photo-info" aria-live="polite">
              <p>
                {selected.alt || heading}{' '}
                <span>
                  {(active ?? 0) + 1} / {photos.length}
                </span>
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
    </section>
  )
}
