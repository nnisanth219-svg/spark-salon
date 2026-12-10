import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { calendarDateKey } from '@/lib/monstarx/calendar'
import { useBrand, useOfferings, useWebsiteCopy } from '@/lib/website-content'

type Draft = { name: string; phone: string; service: string; topic: string; date: string; time: string; message: string }
type Field = keyof Draft
const initial = (service: string): Draft => ({ name: '', phone: '', service, topic: '', date: '', time: '', message: '' })
function validate(draft: Draft, appointment: boolean, serviceNames: string[]): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {}
  if (draft.name.trim().length < 2 || draft.name.trim().length > 100) errors.name = 'Enter your name (2–100 characters).'
  if (!/^[+\d\s()-]{8,20}$/.test(draft.phone.trim()) || draft.phone.replace(/\D/g, '').length < 8 || draft.phone.replace(/\D/g, '').length > 15) errors.phone = 'Enter a valid phone number with 8–15 digits.'
  if (appointment && !serviceNames.includes(draft.service)) errors.service = 'Choose a service from the list.'
  if (!appointment && !['Salon services', 'Bridal', 'Academy', 'Membership', 'Other'].includes(draft.topic)) errors.topic = 'Choose a topic for your enquiry.'
  if (!appointment && !draft.message.trim()) errors.message = 'Tell us how we can help.'
  if (draft.message.length > 1500) errors.message = 'Keep your message under 1,500 characters.'
  if (appointment) {
    const today = calendarDateKey(new Date(), 'Asia/Kolkata')
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(draft.date)
    const actual = match ? new Date(`${draft.date}T00:00:00Z`) : null
    if (!match || !actual || Number.isNaN(actual.getTime()) || actual.toISOString().slice(0, 10) !== draft.date || draft.date < today) errors.date = 'Choose today or a future date.'
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(draft.time)) errors.time = 'Choose a preferred time.'
    else if (draft.date === today) {
      const current = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date())
      if (draft.time <= current) errors.time = 'Choose a future time in India.'
    }
  }
  return errors
}
export function EnquiryForm({ mode, selectedService = '' }: { mode: 'appointment' | 'contact'; selectedService?: string }) {
  const { site, whatsapp } = useBrand()
  const { serviceNames } = useOfferings()
  const edit = useWebsiteCopy(mode)
  const appointment = mode === 'appointment'
  const [ready, setReady] = useState(false)
  const [draft, setDraft] = useState<Draft>(() => initial(selectedService))
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({})
  const [review, setReview] = useState('')
  useEffect(() => setReady(true), [])
  useEffect(() => {
    if (!appointment) return
    // A different service link must not discard the customer's other details.
    setDraft(previous => previous.service === selectedService ? previous : { ...previous, service: selectedService })
    setReview('')
    setErrors(previous => {
      const next = { ...previous }
      delete next.service
      return next
    })
  }, [appointment, selectedService])
  function change(field: Field, value: string) {
    setDraft(previous => ({ ...previous, [field]: value }))
    setReview('')
    setErrors(previous => {
      const next = { ...previous }
      delete next[field]
      return next
    })
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next = validate(draft, appointment, serviceNames)
    setErrors(next)
    if (Object.keys(next).length) { setReview(''); return }
    const message = appointment ? `Hello ${site.name}, I would like to enquire about an appointment.\n\nName: ${draft.name.trim()}\nPhone: ${draft.phone.trim()}\nService: ${draft.service}\nPreferred date: ${draft.date}\nPreferred time: ${draft.time} (India time)${draft.message.trim() ? `\nMessage: ${draft.message.trim()}` : ''}` : `Hello ${site.name}, I have an enquiry.\n\nName: ${draft.name.trim()}\nPhone: ${draft.phone.trim()}\nTopic: ${draft.topic}\nMessage: ${draft.message.trim()}`
    setReview(message)
  }
  const field = (name: Field, label: string, type = 'text', required = true) => <div className="form-field"><label htmlFor={`${mode}-${name}`}>{label}{required ? ' *' : ''}</label><input id={`${mode}-${name}`} type={type} value={draft[name]} onChange={event => change(name, event.target.value)} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${mode}-${name}-error` : undefined} autoComplete={name === 'name' ? 'name' : name === 'phone' ? 'tel' : undefined} maxLength={name === 'name' ? 100 : name === 'phone' ? 20 : undefined} />{errors[name] && <span className="field-error" id={`${mode}-${name}-error`}>{errors[name]}</span>}</div>
  return edit(<form className="enquiry-form" onSubmit={submit} noValidate><fieldset disabled={!ready}><p className="eyebrow">{appointment ? 'PLAN YOUR VISIT' : 'GET IN TOUCH'} · * REQUIRED</p>{Object.keys(errors).length > 0 && <div role="alert" className="form-error-summary">Please check the highlighted fields. Your details are still here.</div>}<div className="form-grid">{field('name', 'Your name')}{field('phone', 'Phone number', 'tel')}{!appointment && <div className="form-field wide"><label htmlFor="contact-topic">Enquiry topic *</label><select id="contact-topic" value={draft.topic} onChange={event => change('topic', event.target.value)} aria-invalid={!!errors.topic} aria-describedby={errors.topic ? 'contact-topic-error' : undefined}><option value="">Choose a topic</option>{['Salon services', 'Bridal', 'Academy', 'Membership', 'Other'].map(topic => <option key={topic} value={topic}>{topic}</option>)}</select>{errors.topic && <span className="field-error" id="contact-topic-error">{errors.topic}</span>}</div>}{appointment && <><div className="form-field wide"><label htmlFor="appointment-service">Select service *</label><select id="appointment-service" value={draft.service} onChange={event => change('service', event.target.value)} aria-invalid={!!errors.service} aria-describedby={errors.service ? 'appointment-service-error' : undefined}><option value="">Choose a service</option>{serviceNames.map(name => <option key={name} value={name}>{name}</option>)}</select>{errors.service && <span className="field-error" id="appointment-service-error">{errors.service}</span>}</div>{field('date', 'Preferred date', 'date')}{field('time', 'Preferred time (India time)', 'time')}</>}<div className="form-field wide"><label htmlFor={`${mode}-message`}>{appointment ? 'Additional message (optional)' : 'How can we help? *'}</label><textarea id={`${mode}-message`} value={draft.message} onChange={event => change('message', event.target.value)} maxLength={1501} aria-invalid={!!errors.message} aria-describedby={errors.message ? `${mode}-message-error` : undefined} />{errors.message && <span className="field-error" id={`${mode}-message-error`}>{errors.message}</span>}</div></div><p className="form-help">{appointment ? 'Your date and time are preferences, not a confirmed booking. Spark will discuss availability with you.' : 'Your enquiry is not sent until you open WhatsApp and send the message.'} Please avoid sharing sensitive information.</p><button type="submit" className="button button-dark">Review WhatsApp message <ArrowUpRight size={16} /></button>{review && <div className="enquiry-review" role="status"><h3>Review your enquiry</h3><pre>{review}</pre><p>Next, WhatsApp opens with these details. Please press send there. Spark will respond and discuss your request.</p><a href={whatsapp(review)} onClick={event => {
  const next = validate(draft, appointment, serviceNames)
  if (Object.keys(next).length) {
    event.preventDefault()
    setErrors(next)
    setReview('')
  }
}} className="button button-dark" target="_blank" rel="noopener noreferrer">Continue to WhatsApp <ArrowUpRight size={16} /></a></div>}</fieldset></form>)
}
