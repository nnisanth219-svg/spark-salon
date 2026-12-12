import { useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowUpRight, Play, Volume2, VolumeX } from 'lucide-react'
import { useFeatureVideo } from '@/lib/site-images'
import { mediaSrc } from '@/lib/media-src'
import { useWebsiteCopy } from '@/lib/website-content'

export function HomeFilmSpotlight(){
  const film=useFeatureVideo('spotlight')
  if(!film.enabled||!film.src)return null
  return <SpotlightPlayer key={`${film.src}:${film.posterSrc}:${film.autoplay}`} film={film}/>
}
function SpotlightPlayer({film}:{film:ReturnType<typeof useFeatureVideo>}){
  const videoRef=useRef<HTMLVideoElement>(null),edit=useWebsiteCopy('home')
  const [started,setStarted]=useState(false),[muted,setMuted]=useState(true),[failed,setFailed]=useState(false)
  function start(){const video=videoRef.current;if(!video)return;video.muted=true;setMuted(true);void video.play().then(()=>setStarted(true)).catch(()=>setFailed(true))}
  return edit(<section aria-label="Inside Spark Salon — watch our work" className="site-container section-space film-spotlight"><div className="film-spotlight-grid"><div className="film-spotlight-media">
    <video ref={videoRef} src={mediaSrc(film.src)} controls={started&&!failed} loop={film.loop} muted playsInline autoPlay={film.autoplay} preload="metadata" poster={film.posterSrc ? mediaSrc(film.posterSrc) : undefined} aria-label={film.label} onPlaying={()=>{setStarted(true);setFailed(false)}} onVolumeChange={event=>setMuted(event.currentTarget.muted)} onError={()=>setFailed(true)}/>
    {!started&&!failed&&<button type="button" className="film-spotlight-posterbtn" onClick={start} aria-label="Play salon video, silent preview"><span className="film-spotlight-play" aria-hidden="true"><Play size={20}/></span><span className="film-spotlight-tap">Tap to play · silent preview</span></button>}
    {started&&!failed&&<div className="film-spotlight-controls"><button type="button" onClick={()=>{const video=videoRef.current;if(video){video.muted=!video.muted;setMuted(video.muted)}}} aria-label={muted?'Turn sound on':'Mute sound'}>{muted?<VolumeX size={15}/>:<Volume2 size={15}/>}<span>{muted?'Tap for sound':'Sound on'}</span></button><a className="film-spotlight-open" href={mediaSrc(film.src)} target="_blank" rel="noreferrer">Open original <ArrowUpRight size={14}/></a></div>}
    <span className="film-spotlight-badge">Inside the salon</span></div><div className="film-spotlight-copy"><p className="eyebrow">Salon showcase · Real work</p><h2>Watch the shine.<br/><em>Then come feel it.</em></h2><p>Smooth blowouts, glossy colour, soft waves — straight from our salon chair in Thanjavur. This is the work our customers walk out with every day.</p><div className="film-spotlight-actions"><Link to="/pricing" search={{category:'all'}} className="button button-gold">View services &amp; pricing <ArrowUpRight size={16}/></Link><Link to="/appointment" search={{service:''}} className="button cta-book">Book appointment <ArrowUpRight className="cta-book-arrow" size={16}/></Link></div>{failed?<p className="fine-print" role="alert">This video could not play on this device. <a className="film-spotlight-video-link" href={mediaSrc(film.src)} target="_blank" rel="noreferrer">Open the original video</a></p>:<p className="fine-print">Tap the preview to play — silent by default, with sound on tap.</p>}</div></div></section>)
}
