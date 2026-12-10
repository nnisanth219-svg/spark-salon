import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import { mediaUploadSchema } from '@/lib/media-input'
import { validateInput } from '@/lib/monstarx/validation'

export function ReplacementPicker({ video = false, disabled = false, onFileChange, inputRef, name, resetKey = 0 }: { video?: boolean; disabled?: boolean; onFileChange?: (file: File | null) => void; inputRef?: RefObject<HTMLInputElement | null>; name?: string; resetKey?: number }) {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { setFile(null); setError('') }, [resetKey])
  useEffect(() => {
    if (!file) { setPreview(''); return }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])
  return <div className="min-w-0 space-y-3">
    <label className="block text-sm font-semibold">{video ? 'Choose replacement MP4' : 'Replace image — choose JPG / JPEG'}
      <input ref={inputRef} name={name} type="file" accept={video ? '.mp4,video/mp4' : '.jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp'} disabled={disabled} className="mt-2 block w-full min-w-0 max-w-full text-xs file:mr-3 file:rounded file:border-0 file:bg-neutral-900 file:px-3 file:py-2 file:text-white" aria-invalid={!!error} onChange={event => {
        const chosen = event.target.files?.[0] ?? null
        if (!chosen) { setFile(null); setError(''); event.target.setCustomValidity(''); onFileChange?.(null); return }
        const data = new FormData(); data.set('file', chosen); data.set('kind', video ? 'video' : 'image'); data.set('operationId', crypto.randomUUID())
        const checked = validateInput(mediaUploadSchema, data)
        if (!checked.ok) { setError(checked.error.message); event.target.setCustomValidity(checked.error.message); setFile(null); onFileChange?.(null); return }
        event.target.setCustomValidity(''); setError(''); setFile(chosen); onFileChange?.(chosen)
      }} />
    </label>
    {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
    {preview && <div className="rounded-lg border border-amber-300 bg-amber-50 p-3"><p className="mb-2 text-xs font-semibold text-neutral-900">New selection · not published yet</p>{video ? <video src={preview} controls playsInline preload="metadata" className="h-44 w-full object-contain" /> : <img src={preview} alt="Preview of your selected replacement" className="h-44 w-full object-contain" />}<p className="mt-2 break-all text-xs text-neutral-700">{file?.name}</p></div>}
  </div>
}
