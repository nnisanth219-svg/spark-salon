import { useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { useAction } from '@/lib/actions'
import { getPublicationStatus, publishWebsite } from '@/server/cms'
import type { PublicationStatus } from '@/lib/cms'

export function PublicationControls({ initial }: { initial: PublicationStatus }) {
  const [status, setStatus] = useState(initial)
  const [notice, setNotice] = useState('')
  const [unconfirmed, setUnconfirmed] = useState(false)
  const [confirmed, setConfirmed] = useState(false)
  const operation = useRef('')
  const publish = useAction(publishWebsite, {
    onSuccess: result => { if ('success' in result && result.success) { setNotice('Published successfully. The live website now uses your saved content. Open pages refresh automatically within 15 seconds.'); setConfirmed(false) } },
    onError: message => { if (/confirm|connection/i.test(message)) setUnconfirmed(true) },
  })
  const inspect = useAction(getPublicationStatus, { onSuccess: next => {
    setStatus(next)
    setConfirmed(false)
    if (operation.current && next.operationId === operation.current) { setNotice('This publication is confirmed. Your saved changes are live.'); setUnconfirmed(false) }
    else setNotice('Latest publication status loaded. Review the saved content before republishing. If a previous attempt is still unconfirmed, do not submit it again.')
  } })
  const current = initial.draftRevision > status.draftRevision || initial.publishedRevision > status.publishedRevision ? initial : status
  const blocked = publish.uncertain || unconfirmed
  return <section className="my-7 min-w-0 rounded-xl border border-amber-300 bg-amber-50 p-5 text-neutral-950 md:p-7" aria-labelledby="publication-heading">
    <div className="flex min-w-0 flex-wrap items-start justify-between gap-4"><div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-widest">Edit → Save → View live</p><h2 id="publication-heading" className="mt-2 text-3xl">Your website, under your control.</h2><p className="mt-3 text-sm">Save Changes updates the live website. Save every edited form first; unsaved fields are not included.</p><p className="mt-3 text-sm font-semibold">A successful Save Changes makes that section live. No rebuild or redeployment is needed for later content edits.</p><p className="mt-1 text-xs">Draft revision {current.draftRevision} · Published revision {current.publishedRevision}<br />Last published: {current.publishedAt.replace('T', ' ').replace(/\.\d+Z$/, ' UTC')}</p></div></div>
    <div className="mt-5 flex flex-wrap gap-3"><Link to="/" search={{ cmsPreview: true }} target="_blank" rel="noreferrer" className="button button-dark">Review saved content ↗</Link><Link to="/" search={{ cmsPreview: undefined }} target="_blank" rel="noreferrer" className="button button-dark">View live website ↗</Link><button type="button" className="rounded border border-neutral-500 bg-white px-4 py-2 text-sm text-neutral-950 disabled:opacity-60" disabled={!inspect.ready || inspect.pending || publish.pending} onClick={() => inspect.run()}>{inspect.pending ? 'Checking status…' : 'Refresh / check publication'}</button></div>
    <details className="mt-5 rounded-lg border border-amber-300 bg-white/50 p-4"><summary className="cursor-pointer text-sm font-semibold">Advanced: republish all saved sections together</summary><p className="mt-3 text-xs">Normal section saves are already live. This optional control publishes every saved section together; it does not include unsaved edits.</p><label className="mt-5 flex items-start gap-3 text-sm"><input type="checkbox" className="mt-1" checked={confirmed} disabled={publish.pending || blocked || !publish.ready} onChange={event => setConfirmed(event.target.checked)} />I have saved my changes and reviewed the private preview. Publish all saved sections together.</label>
    <button type="button" className="button button-dark mt-4 disabled:opacity-50" disabled={!publish.ready || publish.pending || blocked || !confirmed} onClick={() => { operation.current = crypto.randomUUID(); setNotice(''); publish.run({ data: { revision: current.draftRevision, operationId: operation.current } }) }}>{publish.pending ? 'Publishing saved changes…' : 'Publish Changes'}</button>
    </details>
    {blocked && <p role="alert" className="mt-3 text-sm">Publication has not been confirmed. Further publication is locked. Use Check publication to reconcile this same attempt; no automatic retry will be sent.</p>}
    {(publish.error || inspect.error) && <p role="alert" className="mt-3 text-sm text-red-800">{publish.error || inspect.error}</p>}
    {notice && <p role="status" className="mt-4 text-sm font-medium">{notice}</p>}
  </section>
}
