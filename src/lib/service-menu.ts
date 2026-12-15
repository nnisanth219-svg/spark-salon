// Transcribed from the owner's eight menu screenshots supplied in project chat.
// Prices are independent source values, not calculated member discounts.
export type MenuRow = { name: string; nonMember: number; member: number; variant?: string }
export type MenuSection = { id: string; category: 'skin' | 'hair' | 'nails' | 'makeup' | 'finishing' | 'extensions' | 'mens'; title: string; note?: string; rows: MenuRow[] }
type PriceEntry = readonly [name: string, nonMember: number, member: number, variant?: string]
function rows(entries: PriceEntry[]): MenuRow[] {
  return entries.map(([name, nonMember, member, variant]) => ({ name, nonMember, member, ...(variant ? { variant } : {}) }))
}
export const membershipCardPrice = 100
export const menuSections: MenuSection[] = [
  { id: 'threading', category: 'skin', title: 'Threading', rows: rows([
    ['Eyebrow', 62, 50], ['Upperlip', 62, 50], ['Forehead', 62, 50], ['Chin', 62, 50], ['Full Face', 250, 200], ['Side', 120, 96],
  ]) },
  { id: 'waxing', category: 'skin', title: 'Waxing', rows: rows([
    ['Under Arms', 250, 200], ['Full Face Waxing', 300, 240], ['Full Arms', 600, 480], ['Half Arms', 450, 360], ['Full Legs', 1000, 800], ['Half Legs', 700, 560],
  ]) },
  { id: 'women-cut', category: 'hair', title: "Women's Cut & Styling", rows: rows([
    ['Shampoo Wash & Conditioner', 500, 400], ['Classic Cut', 700, 560], ['U Cut', 700, 560], ['Layer Cut', 1500, 1200],
  ]) },
  { id: 'women-massage', category: 'hair', title: "Women's Head Massage", rows: rows([
    ['Coconut', 500, 400], ['Olive', 700, 560], ['Almond', 700, 560], ['Navratna Oil', 700, 560],
  ]) },
  { id: 'women-spa', category: 'hair', title: "Women's Hair Spa", rows: rows([
    ['Moisturizing Hair Spa', 1200, 960], ['Frizz Control', 1500, 1200], ['Volume Boost', 1500, 1200], ['Hair Fall Control', 1800, 1440], ['Dandruff Treatment', 2200, 1760],
  ]) },
  { id: 'women-treatment', category: 'hair', title: "Women's Hair Treatment", rows: rows([
    ['Smoothening', 8000, 6400, 'Medium'], ['Smoothening', 9999, 8000, 'Long'],
    ['Straightening', 8000, 6400, 'Medium'], ['Straightening', 9999, 8000, 'Long'],
    ['Keratin', 9000, 7200, 'Medium'], ['Keratin', 12000, 9600, 'Long'],
    ['Botex', 9500, 7600, 'Medium'], ['Botex', 13000, 10400, 'Long'],
    ['Nanoplastia', 10500, 8400, 'Medium'], ['Nanoplastia', 14000, 11200, 'Long'],
  ]) },
  { id: 'women-colour', category: 'hair', title: "Women's Global Colouring", rows: rows([
    ['Root Touch-Up', 1800, 1440], ['Full Global Short', 3500, 2800], ['Full Global Long', 4800, 3840], ['Fashion Colors', 5200, 4160], ['Streaks Per (Mini 6)', 300, 240], ['Balayage', 8000, 6400],
  ]) },
  { id: 'nail-extension', category: 'nails', title: 'Nail Extension', rows: rows([
    ['Gel Polish', 500, 400], ['Toe Polish', 600, 480], ['Temporary Extension', 1800, 1500], ['Soft Gel Extension', 3200, 2500], ['Polygel Extension', 4500, 3500], ['Acrylic Extension', 5000, 4000],
  ]) },
  { id: 'men-cut', category: 'hair', title: "Men's Cut & Style", rows: rows([
    ['Hair Cut', 250, 200], ['Hair Cut (Advance)', 280, 250], ['Beard Trim', 150, 120], ['Beard Style', 250, 200], ['Clean Shave', 150, 120], ['Head Shave', 300, 240],
  ]) },
  { id: 'men-ammonia-free', category: 'hair', title: "Men's Ammonia Free", rows: rows([
    ['Global Colour', 1200, 960], ['Beard Colour', 500, 400], ['Fashion Colours Streaks', 250, 200],
  ]) },
  { id: 'hair-dye', category: 'hair', title: 'Hair Dye', rows: rows([
    ['Global Color', 800, 640],
  ]) },
  { id: 'men-massage', category: 'hair', title: "Men's Head Massage", rows: rows([
    ['Coconut', 400, 320], ['Olive', 600, 480], ['Almond', 600, 480], ['Navratna', 600, 480],
  ]) },
  { id: 'men-spa', category: 'hair', title: "Men's Hair Spa", rows: rows([
    ['Moisturizing Hair Spa', 1000, 800], ['Frizz Control', 1000, 800], ['Volume Boost', 1000, 800], ['Hair Fall Control', 1200, 960], ['Dandruff Treatment', 1800, 1440],
  ]) },
  { id: 'pedicure', category: 'nails', title: 'Pedicure', note: 'For men & women', rows: rows([
    ['Herbal Pedicure', 1000, 800], ['Organic Pedicure', 1200, 960], ['Crystal Spa Pedicure', 1600, 1280], ['Peel Treatment', 2200, 1760],
  ]) },
  { id: 'manicure', category: 'nails', title: 'Manicure', note: 'For men & women', rows: rows([
    ['Herbal', 800, 640], ['Organic', 1000, 800], ['Crystal Spa', 1400, 1120],
  ]) },
  { id: 'express-facial', category: 'skin', title: 'Express Facial', note: '30 min', rows: rows([
    ['Detan Face', 400, 320], ['Detan Neck', 400, 320], ['Detan Face & Neck', 700, 560], ['Detan + Express Mask', 1700, 1360],
  ]) },
  { id: 'maintenance-facial', category: 'skin', title: 'Maintenance Facial', rows: rows([
    ['Clean Up', 700, 560], ['Fruit Facial', 900, 720], ['Aroma Facial', 900, 720], ['Redwine Facial', 1200, 960], ['Vitamin-C Facial', 1800, 1440], ['Anti-Aging Facial', 2000, 1600],
  ]) },
  { id: 'advanced-bridal-facial', category: 'skin', title: 'Advance & Bridal Facial', rows: rows([
    ['Skin Brightening & Lightening Facial', 2500, 2100], ['Bridal Facial', 3000, 2400], ['Korean Facial', 3500, 2800], ['O3+ Bridal Glow Facial', 4200, 3360], ['Hydra Facial', 6000, 4800],
  ]) },
  { id: 'luxury-facial', category: 'skin', title: 'Luxury Facial', rows: rows([
    ['Signature Radiance Facial', 8000, 6400], ['Oxygen Facial With Eye Treatment', 8500, 6800],
  ]) },
  { id: 'masks', category: 'skin', title: 'Add on Mask', rows: rows([
    ['Charcoal Mask', 1500, 1200], ['Gold Mask', 1500, 1200], ['Vitamin-C Mask', 1500, 1200], ['Anti-Aging Mask', 1200, 960],
  ]) },
]
export function menuServiceName(section: Pick<MenuSection, 'title'>, row: MenuRow): string {
  return `${section.title} — ${row.name}${row.variant ? ` (${row.variant})` : ''}`
}
export const menuServiceNames = menuSections.flatMap(section => section.rows.map(row => menuServiceName(section, row)))
export function formatRupees(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`
}
