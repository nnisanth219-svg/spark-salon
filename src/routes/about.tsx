import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowUpRight } from 'lucide-react'
import { AppointmentBanner, PageIntro, SectionHeading } from '@/components/editorial'
import { StoryPhotoGallery } from '@/components/story-photo-gallery'
import { useWebsiteCopy } from '@/lib/website-content'

export const Route = createFileRoute('/about')({ component: About })

const principles = [
  { title: 'Our philosophy', text: 'Beauty is not about becoming someone else. It is about expressing who you are, with care, confidence and a little artistry.' },
  { title: 'Our mission', text: 'To bring personalised beauty and thoughtful service together, making space for each person’s style, comfort and aspirations.' },
  { title: 'Our vision', text: 'To be a destination in Thanjavur where beauty is experienced, individuality is celebrated and a passion for artistry can be explored.' },
  { title: 'Our approach', text: 'Listen first. Understand your vision. Talk through the options. Then bring care and attention to the details of your look.' },
]

function About() {
  const edit = useWebsiteCopy('about')
  return edit(
    <>
      <PageIntro label="OUR STORY" title={<>Beauty, with intention.<br /><em>Artistry, with heart.</em></>}>
        <p>SPARK SALON & ACADEMY brings salon experiences, bridal artistry and beauty learning together in Thanjavur.</p>
      </PageIntro>
      <section className="site-container section-space page-grid">
        <StoryPhotoGallery />
        <div className="page-copy">
          <p className="eyebrow">WHERE BEAUTY MEETS ARTISTRY</p>
          <h2>
            Your individuality.
            <br />
            <em>Our inspiration.</em>
          </h2>
          <p>A hairstyle that feels like a new chapter. Nails that say something about you. A bridal look that belongs to your story. These are the moments that shape the world of Spark.</p>
          <p>Our salon brings hair, skin, nails and makeup into one beauty experience. Alongside it, Spark Academy opens a conversation with those who want to explore the craft behind the finished look.</p>
          <p>At the centre of both is a simple philosophy: listen to the person, respect their individuality and care about the details.</p>
          <Link to="/services" search={{ category: 'all', gallery: undefined }} className="text-link">
            Explore our salon <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <section className="philosophy-section section-space">
        <div className="site-container">
          <SectionHeading label="WHAT GUIDES US" title={<>A thoughtful way<br /><em>to approach beauty.</em></>} />
          <div className="story-rows">
            {principles.map((item, index) => (
              <article key={item.title} className="story-row">
                <span>0{index + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="site-container section-space">
        <SectionHeading label="WHY CHOOSE SPARK" title={<>More than a look.<br /><em>A personal experience.</em></>} />
        <div className="detail-grid">
          {[
            { title: 'Personalised beauty', text: 'Your preferences guide the conversation, whether you love a subtle finish or a transformation.' },
            { title: 'Artistry across disciplines', text: 'Explore hair, skin, nails, makeup and bridal services in one destination.' },
            { title: 'Comfort matters', text: 'We welcome questions. Talk to us about your routine, concerns and what would make your visit feel right.' },
            { title: 'A place to explore your passion', text: 'Beauty lovers can discover salon experiences, while aspiring artists can enquire about Spark Academy.' },
          ].map((item) => (
            <article className="detail-item" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </section>
      <AppointmentBanner />
    </>,
  )
}
