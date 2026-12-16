import { useState } from 'react'
import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { authClient } from '@/lib/auth-client'
import { getSessionUser } from '@/lib/session'
import { useAction } from '@/lib/actions'

export const Route = createFileRoute('/login')({ loader: () => getSessionUser(), component: Login })
function Login() {
  const user = Route.useLoaderData()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const login = useAction(() => authClient.signIn.email({ email, password }), { onSuccess: () => { void navigate({ to: '/admin' }) } })
  const signout = useAction(() => authClient.signOut(), { onSuccess: () => { void navigate({ to: '/login' }) } })
  return <section className="site-container section-space"><div className="mx-auto max-w-lg"><p className="eyebrow">SPARK SALON & ACADEMY</p><h1 className="mt-3 text-4xl md:text-6xl">Website backup</h1>{user ? <div className="mt-7"><p>Signed in as {user.email}.</p><div className="mt-6 flex flex-wrap gap-4"><Link to="/admin" className="button button-dark">Open read-only backup</Link><button type="button" className="button button-gold" onClick={() => signout.run()} disabled={!signout.ready || signout.pending}>{signout.pending ? 'Signing out…' : 'Sign out / switch account'}</button></div>{signout.error && <p role="alert" className="mt-4 text-red-700">{signout.error}</p>}</div> : <form className="mt-8 space-y-5" onSubmit={event => { event.preventDefault(); login.run() }}><p>Sign in with your existing website administrator account to view the read-only backup. Website content management belongs in MonstarX Manage → Admin → Studio; your MonstarX project access is separate from this sign-in.</p><fieldset disabled={!login.ready} className="space-y-5"><label className="block text-sm font-semibold">Email<input className="mt-2 block w-full rounded border border-neutral-400 bg-white px-4 py-3 text-neutral-900" type="email" autoComplete="username" required value={email} onChange={event => setEmail(event.target.value)} /></label><label className="block text-sm font-semibold">Password<input className="mt-2 block w-full rounded border border-neutral-400 bg-white px-4 py-3 text-neutral-900" type="password" autoComplete="current-password" required value={password} onChange={event => setPassword(event.target.value)} /></label><button className="button button-dark" type="submit" disabled={login.pending}>{login.pending ? 'Signing in…' : 'Sign in'}</button></fieldset>{login.error && <p role="alert" className="text-red-700">{login.error}</p>}</form>}</div></section>
}
