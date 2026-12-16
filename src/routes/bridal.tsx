import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { BridalPhotoGallery } from '@/components/bridal-photo-gallery'
import { PageIntro, SectionHeading } from '@/components/editorial'
import { useWebsiteCopy } from '@/lib/website-content'
export const Route = createFileRoute('/bridal')({ component: Bridal })
const bridalExperiences = [
  { title:'Bridal makeup',text:'Explore HD and airbrush makeup, from soft radiance to a traditional bridal statement. Share the colours, textures and details that feel like you.' },
  { title:'Wedding beauty preparation',text:'Begin a conversation about your wedding events, the looks you love and the beauty preparation you have in mind.' },
  { title:'Bridal skin treatments',text:'Talk to us about advanced and bridal facials, your skin care routine and suitable options ahead of your celebration.' },
  { title:'Traditional & reception looks',text:'One story, different moments. Explore looks for your ceremony and reception, with makeup considered for each moment.' },
  { title:'Bridal package enquiries',text:'Tell us about your dates, events and preferred services. Our team can discuss package options and pricing directly with you.' },
]
function Bridal() {
  const edit = useWebsiteCopy('bridal')
  return edit(<><PageIntro label="THE SPARK BRIDAL STUDIO" title={<>A moment in time.<br /><em>A look to remember.</em></>}><p>Bridal makeup in Thanjavur, centred on your individuality. Discover HD and airbrush makeup, from a traditional bridal statement to a reception look.</p></PageIntro><section className="site-container section-space page-grid"><BridalPhotoGallery /><div className="page-copy"><p className="eyebrow">BEAUTIFULLY, UNMISTAKABLY YOU</p><h2>Your day.<br />Your expression.<br /><em>Our artistry.</em></h2><p>Every bride has a vision. Perhaps it is a timeless traditional look, a soft, luminous finish or a little more drama for the reception. We begin with that vision, and with you.</p><p>Share your wedding date, outfit inspiration and the moments you’re planning. Let’s talk about bringing the look together.</p><Link to="/appointment" search={{ service: 'Bridal consultation' }} className="button button-dark mt-7">Enquire about your wedding <ArrowUpRight size={16} /></Link><p className="fine-print">Dates and services are confirmed personally by our team.</p></div></section><section className="philosophy-section section-space"><div className="site-container"><SectionHeading label="YOUR BRIDAL EXPERIENCE" title={<>Every detail.<br /><em>Beautifully considered.</em></>} /><div className="detail-grid">{bridalExperiences.map((item,index) => <article className="detail-item" key={item.title}><p className="eyebrow">0{index+1} / BRIDAL ARTISTRY</p><h3>{item.title}</h3><p>{item.text}</p></article>)}</div></div></section><section className="appointment-banner"><div className="site-container"><p className="eyebrow">LET’S BEGIN WITH YOUR STORY</p><h2>Your forever look<br /><em>starts with a conversation.</em></h2><Link to="/appointment" search={{ service: 'Bridal consultation' }} className="button button-gold mt-8">Bridal enquiry <ArrowUpRight size={16} /></Link></div></section></>)
}
