import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { appointmentSchema, appointmentWhatsAppMessage, bookingFromService, categoriesFor, enquiryTypes, formatAppointmentDate, formatIndianMobile, formatSlot, indiaToday, latestBookableDate, normalizeIndianMobile, openSlots, slotMeridiem } from '@/lib/appointment-booking'
import { validateInput } from '@/lib/monstarx/validation'
import { createAppointment } from '@/server/appointments'
import { useBrand } from '@/lib/website-content'

type Field = 'name' | 'phone' | 'enquiryType' | 'category' | 'date' | 'time'
type Draft = Record<Field, string>

const empty: Draft = { name: '', phone: '', enquiryType: '', category: '', date: '', time: '' }

function draftFromService(service: string): Draft {
  const match = bookingFromService(service)
  return match ? { ...empty, enquiryType: match.enquiryType, category: match.category } : empty
}

export function AppointmentForm({ selectedService = '' }: { selectedService?: string }) {
  const { site, whatsapp } = useBrand()
  const [ready, setReady] = useState(false)
  const [today, setToday] = useState('')
  const [latest, setLatest] = useState('')
  const [operationId, setOperationId] = useState(() => crypto.randomUUID())
  const [draft, setDraft] = useState<Draft>(() => draftFromService(selectedService))
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [formError, setFormError] = useState('')
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState<Draft | null>(null)
  const [whatsappOpened, setWhatsappOpened] = useState(false)
  const [meridiem, setMeridiem] = useState<'' | 'AM' | 'PM'>('')
  const successRef = useRef<HTMLElement>(null)

  useEffect(() => {
    setToday(indiaToday())
    setLatest(latestBookableDate())
    setReady(true)
  }, [])

  useEffect(() => {
    if (saved) successRef.current?.scrollIntoView({ block: 'start' })
  }, [saved])

  useEffect(() => {
    const match = bookingFromService(selectedService)
    if (!match) return
    setDraft((previous) => previous.enquiryType === match.enquiryType && previous.category === match.category ? previous : { ...previous, enquiryType: match.enquiryType, category: match.category, time: '' })
    setSaved(null)
  }, [selectedService])

  const slots = draft.date ? openSlots(draft.date) : []
  const categories = categoriesFor(draft.enquiryType)
  const amOpen = slots.some((slot) => slotMeridiem(slot) === 'AM')
  const pmOpen = slots.some((slot) => slotMeridiem(slot) === 'PM')
  const visibleSlots = meridiem ? slots.filter((slot) => slotMeridiem(slot) === meridiem) : []

  function change(field: Field, value: string) {
    setFormError('')
    setErrors((previous) => {
      const next = { ...previous }
      delete next[field]
      return next
    })
    if (field === 'date') {
      const open = openSlots(value)
      const preferred = open.includes(draft.time) ? slotMeridiem(draft.time) : meridiem
      const am = open.some((slot) => slotMeridiem(slot) === 'AM')
      const pm = open.some((slot) => slotMeridiem(slot) === 'PM')
      setMeridiem(preferred === 'AM' && am ? 'AM' : preferred === 'PM' && pm ? 'PM' : am && !pm ? 'AM' : pm && !am ? 'PM' : '')
    }
    setDraft((previous) => {
      const next = { ...previous, [field]: value }
      if (field === 'enquiryType' && !categoriesFor(value).includes(previous.category)) next.category = ''
      if (field === 'date' && !openSlots(value).includes(previous.time)) next.time = ''
      return next
    })
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending || saved) return
    setFormError('')
    const checked = validateInput(appointmentSchema, { ...draft, operationId })
    if (!checked.ok) {
      setErrors(checked.error.fieldErrors)
      setFormError(checked.error.message || 'Please check the highlighted fields.')
      return
    }
    const salonChat = whatsapp(appointmentWhatsAppMessage(draft, site.name))
    const popup = window.open(salonChat, '_blank')
    setPending(true)
    try {
      const result = await createAppointment({ data: checked.data })
      if (result.ok) {
        setWhatsappOpened(Boolean(popup))
        setSaved(draft)
        setErrors({})
        return
      }
      popup?.close()
      setErrors(result.fieldErrors)
      setFormError(result.error)
    } catch {
      popup?.close()
      setFormError('We couldn’t save your appointment. Please call the salon and we’ll book it for you.')
    } finally {
      setPending(false)
    }
  }

  function bookAnother() {
    setSaved(null)
    setWhatsappOpened(false)
    setDraft(draftFromService(selectedService))
    setMeridiem('')
    setErrors({})
    setFormError('')
    setOperationId(crypto.randomUUID())
  }

  function chooseMeridiem(next: 'AM' | 'PM') {
    setMeridiem(next)
    setFormError('')
    setErrors((previous) => {
      const cleared = { ...previous }
      delete cleared.time
      return cleared
    })
    setDraft((previous) => previous.time && slotMeridiem(previous.time) === next ? previous : { ...previous, time: '' })
  }

  if (saved) {
    const phone = normalizeIndianMobile(saved.phone)
    const salonChat = whatsapp(appointmentWhatsAppMessage(saved, site.name))
    return (
      <section className="appointment-success" role="status" ref={successRef}>
        <p className="eyebrow">APPOINTMENT SAVED</p>
        <h2>We’ll see you at Spark.</h2>
        <p>{whatsappOpened ? 'WhatsApp opened with these details. Press send there so the salon receives your appointment.' : 'Your appointment is saved. Press send on WhatsApp so the salon receives these details.'}</p>
        <dl>
          <div><dt>Name</dt><dd>{saved.name.trim()}</dd></div>
          <div><dt>Phone</dt><dd>{phone ? formatIndianMobile(phone) : saved.phone}</dd></div>
          <div><dt>Service</dt><dd>{saved.category}</dd></div>
          <div><dt>Enquiry</dt><dd>{saved.enquiryType}</dd></div>
          <div><dt>Date</dt><dd>{formatAppointmentDate(saved.date)}</dd></div>
          <div><dt>Time</dt><dd>{formatSlot(saved.time)}</dd></div>
        </dl>
        <div className="appointment-actions">
          <a className="button button-dark appointment-confirm" href={salonChat} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
          <button type="button" className="button button-outline" onClick={bookAnother}>Book another appointment</button>
        </div>
      </section>
    )
  }

  return (
    <form className="enquiry-form appointment-booking" onSubmit={submit} noValidate>
      <fieldset disabled={!ready || pending}>
        <p className="eyebrow">PLAN YOUR VISIT</p>
        <h2>Reserve your time.</h2>
        {(formError || Object.keys(errors).length > 0) && <div role="alert" className="form-error-summary">{formError || 'Please check the highlighted fields.'}</div>}
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="appointment-name">Name</label>
            <input id="appointment-name" name="name" type="text" required autoComplete="name" maxLength={100} placeholder="Enter your name" value={draft.name} onChange={(event) => change('name', event.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'appointment-name-error' : undefined} />
            {errors.name && <span className="field-error" id="appointment-name-error">{errors.name}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="appointment-phone">Phone Number</label>
            <input id="appointment-phone" name="phone" type="tel" inputMode="numeric" required autoComplete="tel" maxLength={16} placeholder="Enter your phone number" value={draft.phone} onChange={(event) => change('phone', event.target.value)} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'appointment-phone-error' : undefined} />
            {errors.phone && <span className="field-error" id="appointment-phone-error">{errors.phone}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="appointment-enquiry">Enquiry Type</label>
            <select id="appointment-enquiry" name="enquiryType" required value={draft.enquiryType} onChange={(event) => change('enquiryType', event.target.value)} aria-invalid={!!errors.enquiryType} aria-describedby={errors.enquiryType ? 'appointment-enquiry-error' : undefined}>
              <option value="">Choose an enquiry type</option>
              {enquiryTypes.map((type) => <option key={type} value={type}>{type}</option>)}
            </select>
            {errors.enquiryType && <span className="field-error" id="appointment-enquiry-error">{errors.enquiryType}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="appointment-category">Categories</label>
            <select id="appointment-category" name="category" required value={draft.category} disabled={!draft.enquiryType} onChange={(event) => change('category', event.target.value)} aria-invalid={!!errors.category} aria-describedby={errors.category ? 'appointment-category-error' : undefined}>
              <option value="">{draft.enquiryType ? 'Choose a service' : 'Choose an enquiry type first'}</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
            {errors.category && <span className="field-error" id="appointment-category-error">{errors.category}</span>}
          </div>
          <div className="form-field">
            <label htmlFor="appointment-date">Date</label>
            <input id="appointment-date" name="date" type="date" required min={today || undefined} max={latest || undefined} value={draft.date} onChange={(event) => change('date', event.target.value)} aria-invalid={!!errors.date} aria-describedby={errors.date ? 'appointment-date-error' : undefined} />
            {errors.date && <span className="field-error" id="appointment-date-error">{errors.date}</span>}
          </div>
          <div className="form-field wide">
            <span id="appointment-time-label">Time</span>
            <div className="meridiem-choice" role="radiogroup" aria-label="AM or PM">
              {(['AM', 'PM'] as const).map((period) => {
                const open = period === 'AM' ? amOpen : pmOpen
                return (
                  <button key={period} type="button" className={meridiem === period ? 'is-selected' : undefined} aria-pressed={meridiem === period} disabled={!draft.date || !open} onClick={() => chooseMeridiem(period)}>
                    {period}
                  </button>
                )
              })}
            </div>
            {visibleSlots.length > 0 ? (
              <div className="slot-grid" role="radiogroup" aria-labelledby="appointment-time-label" aria-invalid={!!errors.time} aria-describedby={errors.time ? 'appointment-time-error' : undefined}>
                {visibleSlots.map((slot) => (
                  <label key={slot} className={draft.time === slot ? 'is-selected' : undefined}>
                    <input type="radio" name="time" value={slot} checked={draft.time === slot} onChange={() => change('time', slot)} />
                    {formatSlot(slot)}
                  </label>
                ))}
              </div>
            ) : <p className="form-help slot-empty">{!draft.date ? 'Choose a date, then select AM or PM.' : slots.length === 0 ? 'No times left on this date. Please choose another day.' : 'Select AM or PM to see the times.'}</p>}
            {errors.time && <span className="field-error" id="appointment-time-error">{errors.time}</span>}
          </div>
        </div>
        <p className="form-help">Times are shown for India. Confirming saves the appointment and opens WhatsApp with these details. Press send there so the salon receives them.</p>
        <button type="submit" className="button button-dark appointment-confirm" disabled={pending}>{pending ? 'Saving appointment…' : 'Confirm Appointment'}</button>
      </fieldset>
    </form>
  )
}
