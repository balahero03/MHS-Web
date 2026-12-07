import React, { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { api } from './adminShared'

// The organiser sign-in, for the main login and the event logins alike.
// onDone receives the session: { role: 'admin' } or { role: 'event', event }.
const AdminSignIn = ({ title, onDone, notice, username: suggested = '' }) => {
    const [username, setUsername] = useState(suggested)
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const submit = async (e) => {
        e.preventDefault()
        setBusy(true)
        setError('')
        try {
            const session = await api('login', { method: 'POST', body: { username, password } })
            setPassword('')
            await onDone(session)
        } catch (failure) {
            setError(failure.message)
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="container nmd nmd-admin">
            <form className="nmd-form nmd-admin-login" onSubmit={submit}>
                <h1>{title}</h1>
                {notice && <p className="nmd-notice" role="status">{notice}</p>}
                <label className="nmd-field">
                    <span>Username</span>
                    <input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus={!suggested} />
                </label>
                <label className="nmd-field">
                    <span>Password</span>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" autoFocus={!!suggested} />
                </label>
                {error && <p className="nmd-error" role="alert">{error}</p>}
                <button type="submit" className="nmd-button nmd-button-gold" disabled={busy}>
                    {busy ? <><Loader2 size={17} className="nmd-spin" /> Checking…</> : 'Sign in'}
                </button>
            </form>
        </div>
    )
}

export default AdminSignIn
