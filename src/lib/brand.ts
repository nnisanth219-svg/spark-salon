import { business } from './business'
import { campaignImagery } from './campaign-media'
// Owner-supplied relaunch details. Original imported evidence stays untouched.
export const site = {
  ...business,
  name: 'SPARK SALON & ACADEMY',
  tagline: 'Where Beauty Meets Artistry.',
  address: 'HIG-326, RR Nagar Bus Stop, Prisma Upstairs, Near New Bus Stand, Thanjavur – 613005',
  email: 'dmsparksalon@gmail.com',
  logo: '/placeholders/spark-salon-academy-3.svg?v=4',
  officialLogoSource: 'https://files.monstarx.app/pdp6m2imxo/public/uploads/chat/r5a4lewm1g/SPARK_LOGO_JUNE_16_2025.jpg.jpg',
  academyArtwork: 'https://files.monstarx.app/pdp6m2imxo/public/uploads/chat/5c8qb1d65f/Spark_academy_1_.png',
  directions: `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent('SPARK SALON & ACADEMY, HIG-326, RR Nagar Bus Stop, Prisma Upstairs, Near New Bus Stand, Thanjavur 613005, Tamil Nadu, India')}`,
}
export function whatsapp(message: string) {
  return `https://wa.me/917845173998?text=${encodeURIComponent(message)}`
}
export const appointmentWhatsApp = whatsapp('Hello SPARK SALON & ACADEMY, I would like to enquire about an appointment.')
export const academyInstagram = 'https://www.instagram.com/spark_academy_tnj/'
export const imagery = {
  hero: { src: 'https://files.monstarx.app/pdp6m2imxo/public/ai/5pj221b6wf99.webp', alt: 'Glossy auburn layered blowout with soft glam makeup' },
  hair: { src: 'https://files.monstarx.app/pdp6m2imxo/public/ai/ulsbarajf78i.webp', alt: 'Long, straight, glossy black hair after a smoothing treatment' },
  finishing: { src: 'https://files.monstarx.app/pdp6m2imxo/public/ai/f4zkhy1q5zmy.webp', alt: 'Intricate bridal mehendi on palm and forearm against tropical greenery' },
  hairExtensions: { src: 'https://files.monstarx.app/pdp6m2imxo/public/ai/cu935snnp7l0.webp', alt: 'Long, voluminous glossy hair extensions with soft layered movement and salon shine' },
  mensStyling: { src: '/photos/mens-styling.jpg', alt: 'Professional men’s haircut and styling in a luxury salon chair' },
  skin: { src: 'https://files.monstarx.app/pdp6m2imxo/public/images/spark-skin-model-glow-2.webp', alt: 'Radiant young Indian model with glowing skin and soft glam makeup' },
  nails: { src: '/photos/owner-nails.jpg', alt: 'Burgundy and gold nail art with a red stone and pearls' },
  bridal: { src: '/photos/owner-bridal.jpg?v=studio2', alt: 'Traditional South Indian bridal look with temple jewellery, jasmine gajra and luminous makeup' },
  academy: { src: '/photos/owner-academy.jpg', alt: 'Spark Academy students holding their course certificates in the salon' },
  story: { src: '/photos/owner-salon-reception.jpg', alt: 'Spark Salon reception with marble counter, gold SPARK SALON lettering and warm salon lighting' },
  hairColor: campaignImagery.hairColor,
  hairColorSecondary: campaignImagery.hairColorSecondary,
  hairSmooth: campaignImagery.hairSmooth,
  hairSmoothSecondary: campaignImagery.hairSmoothSecondary,
  salonMood: campaignImagery.salonMood,
}
export type EditorialImage = { src: string; alt: string }
export const serviceCategories = [
  { id: 'skin', name: 'Skin & Beauty', line: 'A ritual of radiance.', description: 'From a quick refresh to a considered bridal ritual. Explore facial care and finishing essentials, with a conversation about what suits your skin.', image: imagery.skin, items: ['Facials', 'Express Facial', 'Waxing', 'Pedicure', 'Manicure', 'Threading'] },
  { id: 'hair', name: 'The Hair Atelier', line: 'A new way to wear you.', description: 'Cut, colour, texture and care. Discover styling and treatment options for women and men, and talk to us about your hair, your routine and the finish you love.', image: imagery.hair, items: ['Hair cuts', 'Head massage', 'Hair spa', 'Dandruff treatment', 'Smoothening', 'Straightening', 'Keratin', 'Botox', 'Nanoplastia', 'Neoplastia', 'Colouring'] },
  { id: 'nails', name: 'Nail Art', line: 'Artistry in the details.', description: 'A quiet nude, a sculpted extension or an expressive set. Explore polish and extension options, then make the details your own.', image: imagery.nails, items: ['Gel Polish', 'Toe Polish', 'Temporary Extension', 'Soft Gel Extension', 'Polygel Extension', 'Acrylic Extension'] },
  { id: 'makeup', name: 'Makeup Artistry', line: 'Your moment. Your expression.', description: 'From occasion-ready beauty to your wedding-day look. Begin with the mood, the outfit and the version of yourself you want to celebrate.', image: imagery.bridal, items: ['Professional Makeup', 'Bridal Makeup', 'Occasion Makeup'] },
  { id: 'finishing', name: 'The Finishing Touches', line: 'Beautifully brought together.', description: 'Discover mehendi for those personal details that complete your look. Speak with our team about the designs and occasions you have in mind.', image: imagery.finishing, items: ['Mehendi'] },
  { id: 'extensions', name: 'Hair Extensions', line: 'Length. Volume. Your finish.', description: 'Beautiful, long, voluminous hair — styled to feel like your own. Explore extension options for everyday glam, bridal looks and special occasions, with a personal consultation on length, texture and the finish you love.', image: imagery.hairExtensions, items: ['Hair Extensions', 'Tape Extensions', 'Clip-in Extensions', 'Bridal Extensions', 'Extension Consultation'] },
  { id: 'mens', name: "Men's Styling", line: 'Sharply considered.', description: 'Dedicated grooming for hair, beard, skin and special occasions. Explore precision cuts, treatments and groom-ready polish — with a conversation about the finish that suits you.', image: imagery.mensStyling, items: ['Haircut', 'Beard Styling', 'Facial', 'Pedicure', 'Manicure', 'Head Massage', 'Hair Spa', 'Hair Treatments', 'Wig Service', 'Groom Makeup'] },
] as const
export const courses = [
  { name: 'Skin & Hair Classes', description: 'Explore the foundations of skin care and hair artistry, from thoughtful preparation to technique and finish.', highlights: 'Skin & hair foundations · Care · Styling' },
  { name: 'Makeup Classes', description: 'Discover makeup as a creative practice. Enquire about learning preparation, application and the art of a balanced look.', highlights: 'Preparation · Application · Beauty looks' },
  { name: 'Master Diploma Course', description: 'Explore a broader beauty learning pathway. Talk to the academy about the syllabus and the right starting point for you.', highlights: 'Beauty foundations · Artistry · Course guidance' },
  { name: 'Nail Art Classes', description: 'Bring precision and imagination together. Enquire about nail-art learning, design and finishing techniques.', highlights: 'Design · Detail · Finish' },
  { name: 'Hair Extension Training', description: 'Explore hair extension artistry. Ask our team about the techniques and learning content covered in this training.', highlights: 'Extension artistry · Technique · Consultation' },
] as const
/** Booking dropdown options — editable in Admin → Appointment. */
export const appointmentServiceNames = [
  'Threading',
  'Detan',
  'Clean up',
  'Facial',
  'Waxing',
  'Pedicure',
  'Manicure',
  'Hair Wash & Blow dry',
  'Blow Setting',
  'Head Massage',
  'Hair Spa',
  'Layer Cut',
  'Dandruff treatment',
  'Smoothening',
  'Botox',
  'Hair Treatments',
  'Hair colouring',
  'Fashion Colouring',
  'Mens Hair Cut',
  'Beard Trim',
  'Hair Extensions',
  'Haircut',
  'Beard Styling',
  'Wig Service',
  'Groom Makeup',
] as const
export const serviceNames: string[] = [...appointmentServiceNames]
