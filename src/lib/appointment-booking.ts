import { z } from 'zod'
import { calendarDateKey } from '@/lib/monstarx/calendar'

export const enquiryTypes = ['Hair', 'Facial', 'Makeup', 'Bridal', 'Skin Care', 'Hair Smoothening', 'Hair Coloring'] as const
export type EnquiryType = (typeof enquiryTypes)[number]

/** Services shown for each enquiry. Facial uses the requested treatment names; the others follow the salon menu. */
export const categoriesByEnquiry: Record<EnquiryType, readonly string[]> = {
  Hair: ['Hair cuts', 'Head massage', 'Hair spa', 'Dandruff treatment', 'K Tip', 'Micro', 'Nano', 'Feather Extension', "Men's Wig Fixing", 'All types of extension service'],
  Facial: ['Vitamin C Facial', 'Gold Facial', 'Hydra Facial', 'Fruit Facial', 'Cleanup'],
  Makeup: ['Saree Prepleating', 'Party Makeup', 'HD Makeup', 'Pro HD Makeup', 'Airbrush Makeup'],
  Bridal: ['Bridal Makeup', 'Saree Prepleating', 'HD Makeup', 'Pro HD Makeup', 'Airbrush Makeup', 'Bridal package enquiry'],
  'Skin Care': ['Express Facial', 'Waxing', 'Pedicure', 'Manicure', 'Threading'],
  'Hair Smoothening': ['Smoothening', 'Straightening', 'Keratin', 'Botox', 'Nanoplastia', 'Neoplastia'],
  'Hair Coloring': ['Colouring', 'Fashion Colouring'],
}

/** Salon day, 10:00–19:30 India time, in 30-minute steps. */
export const appointmentSlots: readonly string[] = Array.from({ length: 20 }, (_, index) => {
  const minutes = 10 * 60 + index * 30
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
})

const INDIA = 'Asia/Kolkata'

export function isEnquiryType(value: string): value is EnquiryType {
  return (enquiryTypes as readonly string[]).includes(value)
}

export function categoriesFor(enquiryType: string): readonly string[] {
  return isEnquiryType(enquiryType) ? categoriesByEnquiry[enquiryType] : []
}

/** 10-digit Indian mobile, accepting +91, 91, or a leading 0. */
export function normalizeIndianMobile(value: string): string | null {
  let digits = value.replace(/\D/g, '')
  if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2)
  if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1)
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}

export function formatIndianMobile(digits: string): string {
  return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`
}

export function slotMeridiem(slot: string): 'AM' | 'PM' {
  return Number(slot.split(':')[0]) >= 12 ? 'PM' : 'AM'
}

export function formatSlot(slot: string): string {
  const [hourText, minute] = slot.split(':')
  const hour = Number(hourText)
  const twelve = hour % 12 || 12
  return `${twelve}:${minute} ${slotMeridiem(slot)}`
}

export function indiaToday(now = new Date()): string {
  return calendarDateKey(now, INDIA)
}

export function latestBookableDate(today = indiaToday()): string {
  const [year, month, day] = today.split('-').map(Number)
  const next = new Date(Date.UTC(year + 1, month - 1, day))
  return next.toISOString().slice(0, 10)
}

export function isRealDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function openSlots(date: string, now = new Date()): string[] {
  const today = indiaToday(now)
  if (!isRealDate(date) || date < today || date > latestBookableDate(today)) return []
  if (date !== today) return [...appointmentSlots]
  const current = new Intl.DateTimeFormat('en-GB', { timeZone: INDIA, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(now)
  return appointmentSlots.filter((slot) => slot > current)
}

export function formatAppointmentDate(date: string): string {
  return new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'long', year: 'numeric', timeZone: INDIA }).format(new Date(`${date}T00:00:00+05:30`))
}

/** Message the customer sends to the salon WhatsApp after a saved booking. */
export function appointmentWhatsAppMessage(booking: { name: string; phone: string; enquiryType: string; category: string; date: string; time: string }, salonName: string): string {
  const phone = normalizeIndianMobile(booking.phone)
  return [
    `Hello ${salonName}, I would like to book an appointment.`,
    '',
    `Name: ${booking.name.trim()}`,
    `Phone: ${phone ? formatIndianMobile(phone) : booking.phone.trim()}`,
    `Enquiry: ${booking.enquiryType}`,
    `Service: ${booking.category}`,
    `Date: ${formatAppointmentDate(booking.date)}`,
    `Time: ${formatSlot(booking.time)}`,
  ].join('\n')
}

/** Match a “Book appointment” link to the enquiry list that contains that service. */
export function bookingFromService(service: string): { enquiryType: EnquiryType; category: string } | null {
  const trimmed = service.trim()
  if (!trimmed) return null
  const hits: { enquiryType: EnquiryType; category: string }[] = []
  for (const enquiryType of enquiryTypes) {
    for (const category of categoriesByEnquiry[enquiryType]) {
      if (category.toLowerCase() === trimmed.toLowerCase()) hits.push({ enquiryType, category })
    }
  }
  if (!hits.length) return null
  return hits.find((hit) => hit.enquiryType === 'Bridal' && /bridal/i.test(trimmed)) ?? hits[0]!
}

export const appointmentSchema = z.object({
  operationId: z.string().regex(/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i, 'Please submit the form again.'),
  name: z.string().trim().min(2, 'Enter your name.').max(100, 'Enter your name.'),
  phone: z.string().trim().min(1, 'Enter your phone number.'),
  enquiryType: z.string(),
  category: z.string(),
  date: z.string(),
  time: z.string(),
}).superRefine((value, ctx) => {
  if (!normalizeIndianMobile(value.phone)) {
    ctx.addIssue({ code: 'custom', path: ['phone'], message: 'Enter a valid 10-digit Indian mobile number.' })
  }
  if (!isEnquiryType(value.enquiryType)) {
    ctx.addIssue({ code: 'custom', path: ['enquiryType'], message: 'Choose an enquiry type.' })
  } else if (!categoriesFor(value.enquiryType).includes(value.category)) {
    ctx.addIssue({ code: 'custom', path: ['category'], message: 'Choose a service for this enquiry.' })
  }
  const today = indiaToday()
  if (!isRealDate(value.date)) {
    ctx.addIssue({ code: 'custom', path: ['date'], message: 'Choose a date.' })
  } else if (value.date < today) {
    ctx.addIssue({ code: 'custom', path: ['date'], message: 'Choose today or a future date.' })
  } else if (value.date > latestBookableDate(today)) {
    ctx.addIssue({ code: 'custom', path: ['date'], message: 'Choose a date within the next year.' })
  } else if (!openSlots(value.date).includes(value.time)) {
    ctx.addIssue({ code: 'custom', path: ['time'], message: 'Choose an available time.' })
  }
})

export type AppointmentInput = z.infer<typeof appointmentSchema>
