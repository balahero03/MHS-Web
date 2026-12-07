import React, { useEffect, useState } from 'react'
import { Download, FileText, Loader2, LogOut, RefreshCw, Search } from 'lucide-react'
import { events, symposium } from '../data/symposium'
import './NMD.css'

// Organisers only: not linked from the site. Signing in sets an HttpOnly session cookie,
// so the password is never kept in the browser.
const eventName = Object.fromEntries(events.map((event) => [event.id, event.name]))
const when = (iso) => new Date(iso).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })

// a cell starting with = + - @ would run as a formula in Excel or Sheets, so it is quoted as text
const csvCell = (value) => {
    const text = String(value ?? '')
    return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`
}
const toCsv = (teams) => {
    const head = ['Registered', 'Team', 'College', 'Events', 'Payment ID', 'Member', 'Name', 'Phone', 'Email', 'Department', 'Year']
    const rows = teams.flatMap((team) => team.members.map((m) => [
        when(team.createdAt), team.teamName, team.college, team.events.map((id) => eventName[id] ?? id).join('; '),
        team.paymentId, m.position, m.name, m.phone, m.email, m.department, m.year
    ]))
    return [head, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

const NMDAdmin = () => {
    const [username, setUsername] = useState('')
    const [typed, setTyped] = useState('')
    const [teams, setTeams] = useState(null)
    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)
    const [query, setQuery] = useState('')

    useEffect(() => {
        const tag = document.createElement('meta')
        tag.name = 'robots'
        tag.content = 'noindex'
        document.head.append(tag)
        return () => tag.remove()
    }, [])

    const call = async (path, body) => {
        const response = await fetch(`/api/nmd/admin/${path}`, body
            ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }
            : {})
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw Object.assign(new Error(result.error ?? 'Something went wrong. Please try again.'), { status: response.status })
        return result
    }

    const load = async ({ quiet = false } = {}) => {
        setLoading(true)
        setError('')
        try {
            setTeams((await call('teams')).teams)
        } catch (failure) {
            if (failure.status === 401) setTeams(null)
            if (!(quiet && failure.status === 401)) setError(failure.message)
        } finally {
            setLoading(false)
        }
    }

    const signIn = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            await call('login', { username, password: typed })
            setTyped('')
            await load()
        } catch (failure) {
            setError(failure.message)
            setLoading(false)
        }
    }

    // a session from earlier (it lasts 8 hours) opens the list straight away
    useEffect(() => {
        load({ quiet: true })
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [])

    const signOut = async () => {
        await call('logout', {}).catch(() => {})
        setTeams(null)
        setError('')
    }

    const download = () => {
        const link = document.createElement('a')
        link.href = URL.createObjectURL(new Blob(['﻿' + toCsv(teams)], { type: 'text/csv;charset=utf-8' }))
        link.download = `nmd26-registrations-${new Date().toISOString().slice(0, 10)}.csv`
        link.click()
        URL.revokeObjectURL(link.href)
    }

    if (!teams) {
        return (
            <div className="container nmd nmd-admin">
                <form className="nmd-form nmd-admin-login" onSubmit={signIn}>
                    <h1>NMD&rsquo;26 registrations</h1>
                    <label className="nmd-field">
                        <span>Username</span>
                        <input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus />
                    </label>
                    <label className="nmd-field">
                        <span>Password</span>
                        <input type="password" value={typed} onChange={(e) => setTyped(e.target.value)} required autoComplete="current-password" />
                    </label>
                    {error && <p className="nmd-error" role="alert">{error}</p>}
                    <button type="submit" className="nmd-button nmd-button-gold" disabled={loading}>
                        {loading ? <><Loader2 size={17} className="nmd-spin" /> Checking…</> : 'Open'}
                    </button>
                </form>
            </div>
        )
    }

    const needle = query.trim().toLowerCase()
    const shown = needle
        ? teams.filter((team) => [team.teamName, team.college, team.paymentId, ...team.members.flatMap((m) => [m.name, m.email, m.phone])]
            .some((value) => value.toLowerCase().includes(needle)))
        : teams
    const counts = events.map((event) => [event.name, teams.filter((team) => team.events.includes(event.id)).length])
    const people = teams.reduce((sum, team) => sum + team.members.length, 0)

    return (
        <div className="container nmd nmd-admin">
            <div className="nmd-admin-bar">
                <h1>NMD&rsquo;26 registrations</h1>
                <div>
                    <button type="button" className="nmd-button nmd-button-line" onClick={() => load()} disabled={loading}>
                        {loading ? <Loader2 size={16} className="nmd-spin" /> : <RefreshCw size={16} />} Refresh
                    </button>
                    <button type="button" className="nmd-button nmd-button-line" onClick={download} disabled={!teams.length}><Download size={16} /> CSV</button>
                    <button type="button" className="nmd-button nmd-button-line" onClick={signOut}><LogOut size={16} /> Sign out</button>
                </div>
            </div>
            {error && <p className="nmd-error" role="alert">{error}</p>}

            <ul className="nmd-admin-stats">
                <li><strong>{teams.length}</strong> teams</li>
                <li><strong>{people}</strong> students</li>
                <li><strong>₹{teams.length * symposium.fee}</strong> expected fees</li>
                {counts.map(([name, count]) => <li key={name}><strong>{count}</strong> {name}</li>)}
            </ul>

            <label className="nmd-admin-search">
                <Search size={16} />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search team, college, payment ID, name, email or phone" />
            </label>
            <p className="nmd-admin-note">File links work for one hour. Refresh to get new ones.</p>

            {!shown.length && <p className="nmd-admin-note">{teams.length ? 'No team matches that search.' : 'No registrations yet.'}</p>}
            <ol className="nmd-admin-list">
                {shown.map((team) => (
                    <li key={team.id} className="nmd-admin-team">
                        <div className="nmd-admin-head">
                            <h2>{team.teamName}</h2>
                            <span>{when(team.createdAt)}</span>
                        </div>
                        <p className="nmd-admin-meta">
                            {team.college} · {team.events.map((id) => eventName[id] ?? id).join(', ')}
                        </p>
                        <p className="nmd-admin-meta">
                            Payment ID <code>{team.paymentId}</code> · <a href={team.receipt} target="_blank" rel="noopener noreferrer"><FileText size={14} /> Receipt</a>
                        </p>
                        <table>
                            <thead>
                                <tr><th>#</th><th>Name</th><th>Phone</th><th>Email</th><th>Department</th><th>Year</th><th>ID card</th></tr>
                            </thead>
                            <tbody>
                                {team.members.map((m) => (
                                    <tr key={m.position}>
                                        <td>{m.position}</td>
                                        <td>{m.name}</td>
                                        <td><a href={`tel:+${m.phone.length === 10 ? '91' + m.phone : m.phone}`}>{m.phone}</a></td>
                                        <td><a href={`mailto:${m.email}`}>{m.email}</a></td>
                                        <td>{m.department}</td>
                                        <td>{m.year}</td>
                                        <td><a href={m.idCard} target="_blank" rel="noopener noreferrer">Open</a></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </li>
                ))}
            </ol>
        </div>
    )
}

export default NMDAdmin
