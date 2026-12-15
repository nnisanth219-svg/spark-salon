import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { mediaSrc } from '@/lib/media-src'
import { heroSlides, type HeroSlide } from '@/lib/hero-slides'
import { useSiteImage } from '@/lib/site-images'
import { imagery } from '@/lib/brand'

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

/** True only on real desktop hover devices — not phones/tablets (tap can fake mouseenter). */
function useDesktopHoverPause() {
  const [enabled, setEnabled] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const sync = () => setEnabled(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  return enabled
}

function useHeroSlideImages(): HeroSlide[] {
  const slide1 = useSiteImage('hero', imagery.hero)
  const slide2 = useSiteImage('hero-slide-2', heroSlides[1]!)
  const slide3 = useSiteImage('hero-slide-3', heroSlides[2]!)
  const slide4 = useSiteImage('hero-slide-4', heroSlides[3]!)
  const slide5 = useSiteImage('hero-slide-5', heroSlides[4]!)
  const slide6 = useSiteImage('hero-slide-6', heroSlides[5]!)
  const overrides = [slide1, slide2, slide3, slide4, slide5, slide6]
  return heroSlides.map((slide, index) => {
    const image = overrides[index]!
    return { ...slide, src: image.src, alt: image.alt }
  })
}

export function HeroCarousel() {
  const slides = useHeroSlideImages()
  const reducedMotion = usePrefersReducedMotion()
  const desktopHover = useDesktopHoverPause()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const indexRef = useRef(0)
  const pageHiddenRef = useRef(false)

  useEffect(() => {
    indexRef.current = index
  }, [index])

  // Autoplay every 5s on mobile and desktop. Pause only for: page hidden, or desktop hover.
  useEffect(() => {
    if (paused || slides.length < 2) return

    const id = window.setInterval(() => {
      if (pageHiddenRef.current) return
      const next = (indexRef.current + 1) % slides.length
      indexRef.current = next
      setIndex(next)
    }, INTERVAL_MS)

    return () => window.clearInterval(id)
  }, [paused, slides.length])

  useEffect(() => {
    const onVisibility = () => {
      pageHiddenRef.current = document.hidden
      // Don't leave paused stuck after returning from background on mobile
      if (!document.hidden) setPaused(false)
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])

  return (
    <section
      className="cinematic-hero cinematic-hero-slider"
      aria-roledescription="carousel"
      aria-label="Salon photography"
      onMouseEnter={() => {
        if (desktopHover) setPaused(true)
      }}
      onMouseLeave={() => {
        if (desktopHover) setPaused(false)
      }}
    >
      <div className="hero-stage" aria-live="off">
        {slides.map((slide, slideIndex) => {
          const active = slideIndex === index
          return (
            <figure
              key={slide.id}
              className={`hero-slide hero-fit-${slide.fit ?? 'cover'}${active ? ' is-active' : ''}${reducedMotion ? ' is-static' : ''}`}
              aria-hidden={!active}
            >
              <img
                className="hero-image"
                src={mediaSrc(slide.src)}
                alt={active ? slide.alt : ''}
                width={1920}
                height={1080}
                decoding={slideIndex === 0 ? 'sync' : 'async'}
                loading={slideIndex === 0 ? 'eager' : 'lazy'}
                fetchPriority={slideIndex === 0 ? 'high' : 'auto'}
                style={{ objectPosition: slide.objectPosition ?? '70% center' } as CSSProperties}
              />
            </figure>
          )
        })}
      </div>

      <div className="hero-shade" aria-hidden="true" />

      <div className="hero-content">
        <p className="eyebrow">SPARK SALON &amp; ACADEMY · THANJAVUR</p>
        <h1>
          Beauty is an art.
          <br />
          <em>Make it yours.</em>
        </h1>
        <p className="hero-description">Men’s grooming and women’s hair, colour and beauty — finished with quiet precision.</p>
        <div className="hero-actions">
          <Link to="/appointment" search={{ service: '' }} className="button cta-book cta-book-hero">
            Book appointment
            <ArrowUpRight className="cta-book-arrow" size={16} strokeWidth={1.75} />
          </Link>
        </div>
      </div>

      <span className="sr-only" aria-live="polite">
        Photograph {index + 1} of {slides.length}
      </span>
    </section>
  )
}
