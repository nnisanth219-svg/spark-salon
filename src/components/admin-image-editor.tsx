import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useAction } from '@/lib/actions'
import { imageFormSchema, useImageRecord, useSiteImage } from '@/lib/site-images'
import type { ImageSlot } from '@/lib/site-images'
import { photos } from '@/lib/business'
import { academyPhotos } from '@/lib/academy-media'
import { ReplacementPicker } from '@/components/replacement-picker'
import { validateInput } from '@/lib/monstarx/validation'
import { inspectImageSave, uploadWebsiteImage } from '@/server/site-editor'
import { mediaSrc } from '@/lib/media-src'

export function ImageEditor({ slot }: { slot: ImageSlot }) {
  const [generation, setGeneration] = useState(0)
  return <ImageForm key={generation} slot={slot} reconciled={() => setGeneration(value => value + 1)} />
}
function ImageForm({ slot, reconciled }: { slot: ImageSlot; reconciled: () => void }) {
  const current = useSiteImage(slot.id, slot)
  const record = useImageRecord(slot.id)
  const original = [...photos, ...academyPhotos.map(photo => ({ ...photo, date: '', isPromotion: false }))].find(photo => `photo-${photo.id}` === slot.id)
  const [selection, setSelection] = useState<File | null>(null)
  const [pickerVersion, setPickerVersion] = useState(0)
  const [alt, setAlt] = useState(current.alt)
  const [credit, setCredit] = useState(record?.credit ?? original?.credit ?? '')
  const [sourceUrl, setSourceUrl] = useState(record?.sourceUrl ?? original?.sourceUrl ?? '')
  const [takenOn, setTakenOn] = useState(record?.takenOn ?? original?.date ?? '')
  const [archive, setArchive] = useState(record?.archive ?? original?.isPromotion ?? false)
  const [notice, setNotice] = useState('')
  const [actionError, setActionError] = useState('')
  const [unconfirmed, setUnconfirmed] = useState(false)
  const [recovery, setRecovery] = useState(false)
  const attempt = useRef('')
  const input = useRef<HTMLInputElement>(null)
  const save = useAction(uploadWebsiteImage, {
    validate: (input) => validateInput(imageFormSchema, input?.data),
    onSuccess: () => { setActionError(''); setNotice('Saved. The website now uses this image.'); setSelection(null); setPickerVersion(value => value + 1); if (input.current) input.current.value = '' },
    onError: message => { setActionError(message); if (/could not confirm|could not be confirmed|connection/i.test(message)) setUnconfirmed(true) },
  })
  const inspect = useAction(inspectImageSave, { onSuccess: result => {
    if ('saved' in result && result.saved) { setRecovery(true); setNotice('This save is confirmed. The website has the saved image and details.') }
    else setNotice('This attempt is not confirmed yet. No retry has been sent. Check again shortly; your draft is kept here.')
  } })
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!save.ready || save.pending || save.uncertain || unconfirmed) return
    const data = new FormData(event.currentTarget)
    data.set('id', slot.id); data.set('archive', String(archive))
    const checked = validateInput(imageFormSchema, (() => { data.set('operationId', crypto.randomUUID()); return data })())
    if (checked.ok) attempt.current = String(data.get('operationId'))
    setNotice(''); setActionError(''); save.run({ data })
  }
  const blocked = save.uncertain || unconfirmed
  const errorId = `image-error-${slot.id}`
  const cls = 'mt-2 block w-full rounded border border-neutral-400 bg-white px-3 py-2 text-neutral-900'
  return <form id={`image-${slot.id}`} onSubmit={submit} className="min-w-0 scroll-mt-32 rounded-xl border border-neutral-300 bg-white p-5 text-neutral-900 shadow-sm">
    <h3 className="text-xl">{slot.label}</h3><p className="mt-3 text-xs font-semibold uppercase tracking-wide text-neutral-600">Current website image</p><img src={mediaSrc(current.src)} alt={current.alt} className="mt-4 h-48 w-full rounded bg-neutral-100 object-contain" />
    <p className="mt-3 text-xs text-neutral-600">{slot.kind === 'photo' ? 'Real salon work only. For a replacement, update its own credit, source and date below.' : slot.kind === 'poster' ? 'Cover for this film only; change the video separately under Video stories.' : slot.kind === 'brand' ? 'Brand artwork.' : 'Editorial inspiration, not a client result.'} JPG / JPEG, PNG or WebP, up to 5 MB. Select a replacement below, then save to change this exact image everywhere it is used.</p>
    <fieldset disabled={!save.ready || save.pending || blocked} className="mt-4 space-y-4">
      <ReplacementPicker key={pickerVersion} inputRef={input} name="file" onFileChange={setSelection} />
      <label className="block text-sm font-semibold">Image description<input name="alt" value={alt} onChange={e => setAlt(e.target.value)} required maxLength={200} className={cls} aria-invalid={!!(actionError || save.error)} aria-describedby={actionError || save.error ? errorId : undefined} /></label>
      {slot.kind === 'photo' && <><label className="block text-sm font-semibold">Photo credit<input name="credit" value={credit} onChange={e => setCredit(e.target.value)} required maxLength={200} className={cls} /></label><label className="block text-sm font-semibold">Original photo link (optional)<input name="sourceUrl" type="url" value={sourceUrl} onChange={e => setSourceUrl(e.target.value)} className={cls} /></label><label className="block text-sm font-semibold">Photo date (optional)<input name="takenOn" type="date" value={takenOn} onChange={e => setTakenOn(e.target.value)} className={cls} /></label><label className="flex items-start gap-2 text-sm"><input type="checkbox" checked={archive} onChange={e => setArchive(e.target.checked)} />Historical promotion (date required)</label></>}
      <button type="submit" className="button button-dark">{save.pending ? 'Replacing image…' : selection ? 'Save replacement image' : 'Save image details'}</button>
    </fieldset>
    {(actionError || save.error) && <p id={errorId} role="alert" className="mt-3 text-sm text-red-700">{actionError || save.error}</p>}
    {blocked && <div className="mt-4 space-y-3"><p className="text-sm">The previous save needs checking before another change.</p><button className="button button-dark" type="button" disabled={!inspect.ready || inspect.pending} onClick={() => inspect.run({ data: { id: slot.id, operationId: attempt.current } })}>{inspect.pending ? 'Checking saved image…' : 'Check saved image'}</button>{recovery && <button className="button button-dark" type="button" onClick={reconciled}>Continue with confirmed image</button>}</div>}
    {inspect.error && <p role="alert" className="text-red-700">{inspect.error}</p>}{notice && <p role="status" className="mt-3 text-sm">{notice}</p>}
  </form>
}
