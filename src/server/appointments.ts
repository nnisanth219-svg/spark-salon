import { createServerFn } from '@tanstack/react-start'
import { and, asc, eq } from 'drizzle-orm'
import { appointments } from '@/db/schema'
import { appointmentSchema, normalizeIndianMobile } from '@/lib/appointment-booking'
import { getDb } from '@/lib/db'
import { validateInput } from '@/lib/monstarx/validation'
import { getEditorAccess } from '@/server/site-editor'

export type SavedAppointment = {
  id: string
  name: string
  phone: string
  enquiryType: string
  category: string
  appointmentDate: string
  appointmentTime: string
  createdAt: string
}

function duplicateMessage(error: unknown): 'operation' | 'slot' | 'other' {
  const message = error instanceof Error ? error.message : String(error)
  if (message.includes('operation_id')) return 'operation'
  if (message.includes('appointments_phone_slot') || message.includes('phone, appointment_date, appointment_time')) return 'slot'
  return 'other'
}

export const createAppointment = createServerFn({ method: 'POST' }).validator((input: unknown) => input).handler(async ({ data }) => {
  const checked = validateInput(appointmentSchema, data)
  if (!checked.ok) return { ok: false as const, error: checked.error.message || 'Please check the highlighted fields.', fieldErrors: checked.error.fieldErrors }
  const phone = normalizeIndianMobile(checked.data.phone)
  if (!phone) return { ok: false as const, error: 'Enter a valid 10-digit Indian mobile number.', fieldErrors: { phone: 'Enter a valid 10-digit Indian mobile number.' } }
  const row = {
    id: crypto.randomUUID(),
    operationId: checked.data.operationId,
    name: checked.data.name,
    phone,
    enquiryType: checked.data.enquiryType,
    category: checked.data.category,
    appointmentDate: checked.data.date,
    appointmentTime: checked.data.time,
    createdAt: new Date().toISOString(),
  }
  try {
    const db = await getDb()
    const alreadySaved = await db.select({ id: appointments.id }).from(appointments).where(eq(appointments.operationId, row.operationId)).get()
    if (alreadySaved) return { ok: true as const, id: alreadySaved.id }
    const sameSlot = await db.select({ id: appointments.id }).from(appointments).where(and(eq(appointments.phone, phone), eq(appointments.appointmentDate, row.appointmentDate), eq(appointments.appointmentTime, row.appointmentTime))).get()
    if (sameSlot) return { ok: false as const, error: 'An appointment for this phone number is already saved at this time.', fieldErrors: { time: 'Choose a different time.' } }
    await db.insert(appointments).values(row)
    return { ok: true as const, id: row.id }
  } catch (error) {
    const kind = duplicateMessage(error)
    if (kind === 'operation') return { ok: true as const, id: row.id }
    if (kind === 'slot') return { ok: false as const, error: 'An appointment for this phone number is already saved at this time.', fieldErrors: { time: 'Choose a different time.' } }
    console.error('Could not save appointment', error)
    return { ok: false as const, error: 'We couldn’t save your appointment. Please call the salon and we’ll book it for you.', fieldErrors: {} }
  }
})

export const listAppointments = createServerFn({ method: 'GET' }).handler(async () => {
  const access = await getEditorAccess()
  if (!access.admin) return { error: 'Administrator access is required.', appointments: [] as SavedAppointment[] }
  try {
    const db = await getDb()
    const rows = await db.select({
      id: appointments.id,
      name: appointments.name,
      phone: appointments.phone,
      enquiryType: appointments.enquiryType,
      category: appointments.category,
      appointmentDate: appointments.appointmentDate,
      appointmentTime: appointments.appointmentTime,
      createdAt: appointments.createdAt,
    }).from(appointments).orderBy(asc(appointments.appointmentDate), asc(appointments.appointmentTime)).limit(200)
    return { appointments: rows }
  } catch (error) {
    console.error('Could not load appointments', error)
    return { error: 'Appointments could not be loaded.', appointments: [] as SavedAppointment[] }
  }
})
