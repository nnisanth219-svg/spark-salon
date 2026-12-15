import { imagery } from './brand'

/** Our Story page: reception cover + salon interiors opened in the lightbox. */
export const storyPhotos = [
  {
    id: 'story-reception',
    src: imagery.story.src,
    alt: imagery.story.alt,
    width: 768,
    height: 1024,
  },
  {
    id: 'story-interior-1',
    src: '/photos/story-interior-1.jpg',
    alt: 'Black and gold styling chairs at Spark Salon stations',
    width: 768,
    height: 1024,
  },
  {
    id: 'story-interior-2',
    src: '/photos/story-interior-2.jpg',
    alt: 'Children’s red jeep barber chair at Spark Salon',
    width: 768,
    height: 1024,
  },
  {
    id: 'story-interior-3',
    src: '/photos/story-interior-3.jpg',
    alt: 'Spark Salon waiting lounge with navy sofa and styling stations beyond',
    width: 768,
    height: 1024,
  },
  {
    id: 'story-interior-4',
    src: '/photos/story-interior-4.jpg',
    alt: 'Wash, pedicure and dryer stations on the Spark Salon treatment platform',
    width: 768,
    height: 1024,
  },
  {
    id: 'story-interior-5',
    src: '/photos/story-interior-5.jpg',
    alt: 'Black lounge sofa facing gold-accented styling chairs at Spark Salon',
    width: 768,
    height: 1024,
  },
] as const

export type StoryPhoto = (typeof storyPhotos)[number]
