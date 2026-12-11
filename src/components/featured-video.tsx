import { useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { useFeatureVideo } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'
import { useWebsiteCopy } from '@/lib/website-content'

export function FeaturedVideo(){
  const film=useFeatureVideo('featuredVideo'),edit=useWebsiteCopy('gallery')
  const [failedSrc,setFailedSrc]=useState('')
  if(!film.enabled||!film.src)return null
  return edit(<section className="site-container section-space" aria-labelledby="featured-video-heading"><div className="grid min-w-0 items-center gap-8 md:grid-cols-2 md:gap-16"><div className="min-w-0"><p className="eyebrow">A MOMENT AT SPARK</p><h2 id="featured-video-heading" className="mt-4 text-4xl md:text-5xl">A closer look.<br/><em>In motion.</em></h2><p className="mt-5 max-w-md">Explore more from Spark Salon &amp; Academy.</p><a href={mediaSrc(film.src)} target="_blank" rel="noreferrer" className="text-link mt-6 inline-flex">Open video <ArrowUpRight size={16}/></a></div><div className="min-w-0 overflow-hidden rounded-sm bg-neutral-950"><video key={film.src} src={mediaSrc(film.src)} poster={film.posterSrc ? mediaSrc(film.posterSrc) : undefined} className="block max-h-[620px] min-h-[240px] w-full object-contain" controls playsInline preload="metadata" muted autoPlay={film.autoplay} loop={film.loop} aria-label={film.label} onError={()=>setFailedSrc(film.src)} onCanPlay={()=>setFailedSrc('')}>Your browser cannot play this video. Use the Open video link to view it.</video>{failedSrc===film.src&&<p role="alert" className="px-4 pb-4 text-sm text-white">This video could not be played here. Try the Open video link.</p>}</div></div></section>)
}
