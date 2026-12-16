import { useEffect, useState } from 'react'
import { formatAppointmentDate, formatIndianMobile, formatSlot } from '@/lib/appointment-booking'
import { listAppointments, type SavedAppointment } from '@/server/appointments'

export function AppointmentInbox() {
  const [rows, setRows] = useState<SavedAppointment[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    listAppointments().then((result) => {
      if (!active) return
      if (result.error) setError(result.error)
      setRows(result.appointments)
    }).catch(() => {
      if (active) setError('Appointments could not be loaded.')
    })
    return () => { active = false }
  }, [])

  if (error) return <p role="alert" className="rounded-xl border border-red-200 bg-white p-5 text-sm text-red-800">{error}</p>
  if (!rows) return <p className="text-sm text-neutral-600">Loading appointments…</p>
  if (!rows.length) return <section className="rounded-xl border border-dashed border-neutral-300 bg-white p-7"><h2 className="text-xl font-semibold">No appointments yet</h2><p className="mt-3 text-sm leading-6 text-neutral-600">New bookings from the website appointment form will appear here.</p></section>

  return (
    <div className="min-w-0 overflow-x-auto rounded-xl border border-neutral-200 bg-white">
      <table className="w-full min-w-[760px] border-collapse text-left text-sm">
        <caption className="px-5 py-4 text-left text-base font-semibold">{rows.length} saved {rows.length === 1 ? 'appointment' : 'appointments'}</caption>
        <thead className="border-y border-neutral-200 bg-[#f7f4ed] text-xs uppercase tracking-wider text-neutral-600">
          <tr>
            <th className="px-4 py-3 font-semibold">Date</th>
            <th className="px-4 py-3 font-semibold">Time</th>
            <th className="px-4 py-3 font-semibold">Name</th>
            <th className="px-4 py-3 font-semibold">Phone</th>
            <th className="px-4 py-3 font-semibold">Enquiry</th>
            <th className="px-4 py-3 font-semibold">Service</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-neutral-100">
              <td className="px-4 py-3">{formatAppointmentDate(row.appointmentDate)}</td>
              <td className="px-4 py-3">{formatSlot(row.appointmentTime)}</td>
              <td className="px-4 py-3">{row.name}</td>
              <td className="px-4 py-3">{formatIndianMobile(row.phone)}</td>
              <td className="px-4 py-3">{row.enquiryType}</td>
              <td className="px-4 py-3">{row.category}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
