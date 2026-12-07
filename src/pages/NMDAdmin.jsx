import React, { useEffect, useMemo, useState } from 'react'
import {
    Check, Copy, Download, ExternalLink, FileText, Image as ImageIcon, Loader2, LogOut, Pencil,
    RefreshCw, RotateCcw, Search, Trash2, UserCheck, X
} from 'lucide-react'
import { CHOICE_LIMIT, YEARS, events, symposium } from '../data/symposium'
import './NMD.css'
import './NMDAdmin.css'

// Organisers only: not linked from the site. Signing in sets an HttpOnly session cookie,
// so the password is never kept in the browser. Everything happens on this one page:
// two views of the same data (teams, students), filters, and a side panel per team.

const eventById = Object.fromEntries(events.map((event) => [event.id, event]))
const SHORT = { 'integration-bee': 'Integration Bee', ramanujan: 'Ramanujan', 'treasure-hunt': 'Treasure Hunt', connexions: 'Connexions', digital: 'Digital' }
const STATUS = { pending: 'Pending', verified: 'Verified', rejected: 'Rejected' }

const when = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const time = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
const tel = (phone) => `tel:+${phone.length === 10 ? `91${phone}` : phone}`

const api = async (path, { method = 'GET', body } = {}) => {
    const response = await fetch(`/api/nmd/admin/${path}`, body === undefined
        ? { method }
        : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw Object.assign(new Error(result.error ?? 'Something went wrong. Please try again.'), { status: response.status })
    return result
}

// ── CSV of whatever the table shows ──
// a cell starting with = + - @ would run as a formula in Excel or Sheets, so it is quoted as text
const csvCell = (value) => {
    const text = String(value ?? '')
    return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`
}
const teamColumns = (team) => [
    when(team.createdAt), team.teamName, team.college, team.events.map((id) => eventById[id]?.name ?? id).join('; '),
    team.paymentId, STATUS[team.paymentStatus], team.checkedInAt ? when(team.checkedInAt) : ''
]
const TEAM_HEAD = ['Registered', 'Team', 'College', 'Events', 'Payment ID', 'Payment', 'Arrived']
const MEMBER_HEAD = ['Name', 'Phone', 'Email', 'Department', 'Year']
const memberColumns = (m) => [m.name, m.phone, m.email, m.department, m.year]

const toCsv = (view, teams) => {
    const rows = view === 'teams'
        ? [
            [...TEAM_HEAD, 'Members', ...[1, 2, 3].flatMap((n) => MEMBER_HEAD.map((h) => `Member ${n} ${h.toLowerCase()}`))],
            ...teams.map((team) => [...teamColumns(team), team.members.length, ...team.members.flatMap(memberColumns)])
        ]
        : [
            [...TEAM_HEAD, 'Member', ...MEMBER_HEAD],
            ...teams.flatMap((team) => team.members.map((m) => [...teamColumns(team), m.position, ...memberColumns(m)]))
        ]
    return rows.map((row) => row.map(csvCell).join(',')).join('\r\n')
}

const download = (name, text) => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }))
    link.download = name
    link.click()
    URL.revokeObjectURL(link.href)
}

// ── small pieces ──
const StatusPill = ({ status }) => <span className={`adm-pill adm-pill-${status}`}>{STATUS[status]}</span>

const EventChips = ({ ids }) => (
    <span className="adm-chips">
        {ids.map((id) => <span key={id} className="adm-chip" title={eventById[id]?.name}><b>{eventById[id]?.symbol}</b> {SHORT[id] ?? id}</span>)}
    </span>
)

const CopyButton = ({ text, label }) => {
    const [done, setDone] = useState(false)
    const copy = async () => {
        await navigator.clipboard?.writeText(text)
        setDone(true)
        window.setTimeout(() => setDone(false), 1200)
    }
    return (
        <button type="button" className="adm-icon" onClick={copy} aria-label={`Copy ${label}`} title={`Copy ${label}`}>
            {done ? <Check size={15} /> : <Copy size={15} />}
        </button>
    )
}

// ── sign-in ──
const SignIn = ({ onDone, notice }) => {
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const submit = async (e) => {
        e.preventDefault()
        setBusy(true)
        setError('')
        try {
            await api('login', { method: 'POST', body: { username, password } })
            setPassword('')
            await onDone()
        } catch (failure) {
            setError(failure.message)
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className="container nmd nmd-admin">
            <form className="nmd-form nmd-admin-login" onSubmit={submit}>
                <h1>NMD&rsquo;26 registrations</h1>
                {notice && <p className="nmd-notice" role="status">{notice}</p>}
                <label className="nmd-field">
                    <span>Username</span>
                    <input value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="username" autoCapitalize="none" spellCheck={false} autoFocus />
                </label>
                <label className="nmd-field">
                    <span>Password</span>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoComplete="current-password" />
                </label>
                {error && <p className="nmd-error" role="alert">{error}</p>}
                <button type="submit" className="nmd-button nmd-button-gold" disabled={busy}>
                    {busy ? <><Loader2 size={17} className="nmd-spin" /> Checking…</> : 'Sign in'}
                </button>
            </form>
        </div>
    )
}

// ── a file shown inside the panel ──
const links = new Map() // `${team}:${slot}` → { url, type, at }: links last ten minutes, reuse them for nine
const savedLink = (id) => {
    const saved = links.get(id)
    return saved && Date.now() - saved.at < 9 * 60e3 ? saved : null
}

const FilePreview = ({ team, file, onClose }) => {
    const id = `${team.id}:${file.slot}`
    const [link, setLink] = useState(() => savedLink(id))
    const [error, setError] = useState('')

    useEffect(() => {
        if (savedLink(id)) return
        let live = true
        api(`file?team=${team.id}&slot=${file.slot}`)
            .then((result) => {
                const fresh = { ...result, at: Date.now() }
                links.set(id, fresh)
                if (live) setLink(fresh)
            })
            .catch((failure) => live && setError(failure.message))
        return () => { live = false }
    }, [id, team.id, file.slot])

    return (
        <section className="adm-preview" aria-label={file.label}>
            <div className="adm-preview-head">
                <strong>{file.label}</strong>
                {link && <a href={link.url} target="_blank" rel="noopener noreferrer" className="adm-link"><ExternalLink size={14} /> New tab</a>}
                <button type="button" className="adm-icon" onClick={onClose} aria-label="Close preview"><X size={16} /></button>
            </div>
            <div className="adm-preview-body">
                {error && <p className="nmd-error">{error}</p>}
                {!error && !link && <Loader2 size={22} className="nmd-spin" />}
                {link?.type === 'image' && <img src={link.url} alt={file.label} />}
                {link?.type === 'pdf' && <iframe src={link.url} title={file.label} />}
            </div>
        </section>
    )
}

// ── edit form, same rules as registration (the server checks them again) ──
const TeamEditor = ({ team, onSave, onCancel }) => {
    const [values, setValues] = useState(() => ({
        teamName: team.teamName,
        college: team.college,
        paymentId: team.paymentId,
        events: team.events,
        members: team.members.map(({ name, phone, email, department, year }) => ({ name, phone, email, department, year }))
    }))
    const [error, setError] = useState('')
    const [busy, setBusy] = useState(false)

    const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }))
    const setMember = (i, key) => (e) => setValues((v) => ({ ...v, members: v.members.map((m, j) => (j === i ? { ...m, [key]: e.target.value } : m)) }))
    const toggle = (id) => setValues((v) => ({ ...v, events: v.events.includes(id) ? v.events.filter((x) => x !== id) : [...v.events, id] }))
    const choices = values.events.filter((id) => eventById[id]?.group === 'choice').length

    const submit = async (e) => {
        e.preventDefault()
        if (!values.events.length) return setError('Pick at least one event.')
        if (choices > CHOICE_LIMIT) return setError(`At most ${CHOICE_LIMIT} of Integration Bee, Ramanujan and Connexions.`)
        setBusy(true)
        setError('')
        try {
            await onSave(values)
        } catch (failure) {
            setError(failure.message)
            setBusy(false)
        }
    }

    return (
        <form className="adm-edit" onSubmit={submit}>
            <div className="adm-edit-grid">
                <label className="nmd-field"><span>Team name</span><input value={values.teamName} onChange={set('teamName')} required maxLength={60} /></label>
                <label className="nmd-field"><span>Payment ID</span><input value={values.paymentId} onChange={set('paymentId')} required maxLength={40} pattern="[A-Za-z0-9_\-]{4,40}" /></label>
                <label className="nmd-field adm-wide"><span>College</span><input value={values.college} onChange={set('college')} required maxLength={150} /></label>
            </div>
            <fieldset className="adm-edit-events">
                <legend>Events</legend>
                {events.map((event) => (
                    <label key={event.id} className={values.events.includes(event.id) ? 'on' : ''}>
                        <input type="checkbox" checked={values.events.includes(event.id)} onChange={() => toggle(event.id)} />
                        <b>{event.symbol}</b> {SHORT[event.id]}
                    </label>
                ))}
            </fieldset>
            {values.members.map((m, i) => (
                <fieldset key={i} className="adm-edit-member">
                    <legend>Member {i + 1}</legend>
                    <div className="adm-edit-grid">
                        <label className="nmd-field"><span>Name</span><input value={m.name} onChange={setMember(i, 'name')} required maxLength={80} /></label>
                        <label className="nmd-field"><span>Phone</span><input value={m.phone} onChange={setMember(i, 'phone')} required inputMode="tel" /></label>
                        <label className="nmd-field adm-wide"><span>Email</span><input type="email" value={m.email} onChange={setMember(i, 'email')} required maxLength={120} /></label>
                        <label className="nmd-field"><span>Department</span><input value={m.department} onChange={setMember(i, 'department')} required maxLength={80} /></label>
                        <label className="nmd-field"><span>Year</span>
                            <select value={m.year} onChange={setMember(i, 'year')} required>{YEARS.map((y) => <option key={y}>{y}</option>)}</select>
                        </label>
                    </div>
                </fieldset>
            ))}
            <p className="adm-hint">ID card photos stay as uploaded. If a member is swapped, ask for the new ID card on the day.</p>
            {error && <p className="nmd-error" role="alert">{error}</p>}
            <div className="adm-edit-actions">
                <button type="button" className="adm-btn" onClick={onCancel} disabled={busy}>Cancel</button>
                <button type="submit" className="adm-btn adm-btn-solid" disabled={busy}>{busy ? <Loader2 size={15} className="nmd-spin" /> : <Check size={15} />} Save changes</button>
            </div>
        </form>
    )
}

// ── the side panel for one team ──
const TeamPanel = ({ team, onClose, onChanged, onDeleted, onExpired }) => {
    const [mode, setMode] = useState('view') // view · edit · delete
    const [file, setFile] = useState(null)
    const [busy, setBusy] = useState('')
    const [error, setError] = useState('')
    const verified = team.paymentStatus === 'verified'
    const arrived = Boolean(team.checkedInAt)

    useEffect(() => {
        const onKey = (e) => {
            if (e.key !== 'Escape') return
            if (file) setFile(null)
            else onClose()
        }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [file, onClose])

    const change = async (label, body) => {
        setBusy(label)
        setError('')
        try {
            const { team: updated } = await api('team', { method: 'PATCH', body: { id: team.id, ...body } })
            onChanged(updated)
            return updated
        } catch (failure) {
            if (failure.status === 401) onExpired()
            setError(failure.message)
            throw failure
        } finally {
            setBusy('')
        }
    }
    const quiet = (label, body) => change(label, body).catch(() => {})

    const remove = async () => {
        setBusy('delete')
        setError('')
        try {
            await api(`team?id=${team.id}`, { method: 'DELETE' })
            onDeleted(team.id)
        } catch (failure) {
            if (failure.status === 401) onExpired()
            setError(failure.message)
            setBusy('')
        }
    }

    const fileButton = (slot, label, type) => (
        <button type="button" className={`adm-file${file?.slot === slot ? ' on' : ''}`} onClick={() => setFile({ slot, label })}>
            {type === 'pdf' ? <FileText size={15} /> : <ImageIcon size={15} />} {label.split(' · ')[0]}
        </button>
    )

    return (
        <>
            <div className="adm-backdrop" onClick={onClose} aria-hidden="true" />
            <aside className="adm-panel" role="dialog" aria-modal="true" aria-label={team.teamName}>
                <div className="adm-panel-head">
                    <div>
                        <h2>{team.teamName}</h2>
                        <p>{team.college}</p>
                    </div>
                    <button type="button" className="adm-icon" onClick={onClose} aria-label="Close"><X size={18} /></button>
                </div>

                <div className="adm-panel-body">
                    {mode === 'edit' ? (
                        <TeamEditor
                            team={team}
                            onCancel={() => setMode('view')}
                            onSave={async (details) => { await change('edit', { details }); setMode('view') }}
                        />
                    ) : (
                        <>
                            {/* the two jobs organisers do most: check the payment, mark arrival.
                                only a verified team can be checked in, and an arrived team keeps its verified payment */}
                            <div className="adm-actions">
                                <div className="adm-action">
                                    <span>Payment</span>
                                    <StatusPill status={team.paymentStatus} />
                                    <div>
                                        {team.paymentStatus !== 'verified' && (
                                            <button type="button" className="adm-btn adm-btn-good" disabled={!!busy} onClick={() => quiet('verify', { paymentStatus: 'verified' })}>
                                                {busy === 'verify' ? <Loader2 size={15} className="nmd-spin" /> : <Check size={15} />} Verify
                                            </button>
                                        )}
                                        {team.paymentStatus !== 'rejected' && (
                                            <button type="button" className="adm-btn adm-btn-bad" disabled={!!busy || arrived} onClick={() => quiet('reject', { paymentStatus: 'rejected' })}>
                                                {busy === 'reject' ? <Loader2 size={15} className="nmd-spin" /> : <X size={15} />} Reject
                                            </button>
                                        )}
                                        {team.paymentStatus !== 'pending' && (
                                            <button type="button" className="adm-btn" disabled={!!busy || arrived} onClick={() => quiet('pending', { paymentStatus: 'pending' })}>
                                                {busy === 'pending' ? <Loader2 size={15} className="nmd-spin" /> : <RotateCcw size={15} />} Undo
                                            </button>
                                        )}
                                    </div>
                                    {arrived && <small className="adm-action-why">Undo the arrival to change the payment.</small>}
                                </div>
                                <div className="adm-action">
                                    <span>Arrival</span>
                                    {team.checkedInAt
                                        ? <span className="adm-pill adm-pill-verified">Arrived {time(team.checkedInAt)}</span>
                                        : <span className="adm-pill">Not arrived</span>}
                                    <div>
                                        <button type="button" className={`adm-btn${team.checkedInAt ? '' : ' adm-btn-solid'}`} disabled={!!busy || (!arrived && !verified)} onClick={() => quiet('arrive', { checkedIn: !team.checkedInAt })}>
                                            {busy === 'arrive' ? <Loader2 size={15} className="nmd-spin" /> : team.checkedInAt ? <RotateCcw size={15} /> : <UserCheck size={15} />}
                                            {team.checkedInAt ? ' Undo' : ' Check in'}
                                        </button>
                                    </div>
                                    {!arrived && !verified && <small className="adm-action-why">Verify the payment to check this team in.</small>}
                                </div>
                            </div>
                            {error && <p className="nmd-error" role="alert">{error}</p>}

                            {file && <FilePreview key={file.slot} team={team} file={file} onClose={() => setFile(null)} />}

                            <section className="adm-section">
                                <h3>Payment</h3>
                                <div className="adm-row">
                                    <code>{team.paymentId}</code>
                                    <CopyButton text={team.paymentId} label="payment ID" />
                                    {fileButton('receipt', 'Receipt · ' + team.teamName, team.receiptType)}
                                </div>
                            </section>

                            <section className="adm-section">
                                <h3>Events</h3>
                                <EventChips ids={team.events} />
                            </section>

                            <section className="adm-section">
                                <h3>Members</h3>
                                <ol className="adm-members">
                                    {team.members.map((m) => (
                                        <li key={m.position}>
                                            <div className="adm-member-top">
                                                <strong>{m.name}</strong>
                                                {fileButton(`idCard${m.position}`, `ID card · ${m.name}`, m.idCardType)}
                                            </div>
                                            <span>{m.department} · {m.year}</span>
                                            <span><a href={tel(m.phone)}>{m.phone}</a> <CopyButton text={m.phone} label="phone" /></span>
                                            <span><a href={`mailto:${m.email}`}>{m.email}</a> <CopyButton text={m.email} label="email" /></span>
                                        </li>
                                    ))}
                                </ol>
                            </section>

                            <p className="adm-hint">Registered {when(team.createdAt)}{team.updatedAt ? ` · last changed ${when(team.updatedAt)}` : ''}</p>
                        </>
                    )}
                </div>

                {mode !== 'edit' && (
                    <div className="adm-panel-foot">
                        {mode === 'delete' ? (
                            <div className="adm-confirm" role="alert">
                                <p>Delete <b>{team.teamName}</b>? Their ID cards and receipt are deleted too. This cannot be undone.</p>
                                <div>
                                    <button type="button" className="adm-btn" onClick={() => setMode('view')} disabled={busy === 'delete'}>Keep</button>
                                    <button type="button" className="adm-btn adm-btn-bad-solid" onClick={remove} disabled={busy === 'delete'}>
                                        {busy === 'delete' ? <Loader2 size={15} className="nmd-spin" /> : <Trash2 size={15} />} Delete team
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <>
                                <button type="button" className="adm-btn" onClick={() => { setFile(null); setMode('edit') }}><Pencil size={15} /> Edit details</button>
                                <button type="button" className="adm-btn adm-btn-quiet-bad" onClick={() => setMode('delete')}><Trash2 size={15} /> Delete</button>
                            </>
                        )}
                    </div>
                )}
            </aside>
        </>
    )
}

// ── the page ──
const NMDAdmin = () => {
    const [teams, setTeams] = useState(null)
    const [state, setState] = useState('checking') // checking · signed-out · failed · ready
    const [notice, setNotice] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const [view, setView] = useState('teams')
    const [query, setQuery] = useState('')
    const [eventFilter, setEventFilter] = useState('all')
    const [payFilter, setPayFilter] = useState('all')
    const [arrivalFilter, setArrivalFilter] = useState('all')
    const [openId, setOpenId] = useState(null)

    useEffect(() => {
        const tag = document.createElement('meta')
        tag.name = 'robots'
        tag.content = 'noindex'
        document.head.append(tag)
        return () => tag.remove()
    }, [])

    const expired = () => {
        setTeams(null)
        setOpenId(null)
        setState('signed-out')
        setNotice('Your session has ended. Please sign in again.')
    }

    const load = async () => {
        setLoading(true)
        setError('')
        try {
            setTeams((await api('teams')).teams)
            setState('ready')
            setNotice('')
        } catch (failure) {
            if (failure.status === 401) {
                setTeams(null)
                setState('signed-out')
            } else {
                // the server or the network failed: keep a loaded list on screen, otherwise offer a retry
                setError(failure.message)
                setState((s) => (s === 'ready' ? s : 'failed'))
            }
        } finally {
            setLoading(false)
        }
    }

    // a session from earlier (it lasts 8 hours) opens the list straight away
    useEffect(() => {
        load()
    }, [])

    const signOut = async () => {
        await api('logout', { method: 'POST', body: {} }).catch(() => {})
        setTeams(null)
        setOpenId(null)
        setState('signed-out')
        setNotice('')
    }

    const all = useMemo(() => teams ?? [], [teams])
    const filtered = useMemo(() => all.filter((team) =>
        (eventFilter === 'all' || team.events.includes(eventFilter)) &&
        (payFilter === 'all' || team.paymentStatus === payFilter) &&
        (arrivalFilter === 'all' || (arrivalFilter === 'arrived') === Boolean(team.checkedInAt))
    ), [all, eventFilter, payFilter, arrivalFilter])

    const needle = query.trim().toLowerCase()
    const has = (...values) => !needle || values.some((value) => String(value).toLowerCase().includes(needle))
    const teamRows = filtered.filter((team) => has(team.teamName, team.college, team.paymentId, ...team.members.flatMap((m) => [m.name, m.email, m.phone])))
    const studentRows = filtered.flatMap((team) => team.members.map((m) => ({ team, m }))).filter(({ team, m }) => has(m.name, m.email, m.phone, m.department, team.teamName, team.college))

    if (state === 'checking') return <div className="container nmd nmd-admin adm-loading"><Loader2 size={26} className="nmd-spin" /></div>
    if (state === 'signed-out') return <SignIn onDone={load} notice={notice} />
    if (state === 'failed') {
        return (
            <div className="container nmd nmd-admin">
                <div className="nmd-form nmd-admin-login" role="alert">
                    <h1>NMD&rsquo;26 registrations</h1>
                    <p className="nmd-error">{error} Check your internet connection.</p>
                    <button type="button" className="nmd-button nmd-button-gold" onClick={load} disabled={loading}>
                        {loading ? <><Loader2 size={17} className="nmd-spin" /> Trying…</> : <><RefreshCw size={17} /> Try again</>}
                    </button>
                </div>
            </div>
        )
    }

    const count = (test) => all.filter(test).length
    const stats = {
        pending: count((t) => t.paymentStatus === 'pending'),
        verified: count((t) => t.paymentStatus === 'verified'),
        rejected: count((t) => t.paymentStatus === 'rejected'),
        arrived: count((t) => t.checkedInAt)
    }
    const students = all.reduce((sum, t) => sum + t.members.length, 0)
    const open = all.find((team) => team.id === openId)
    const filtersOn = eventFilter !== 'all' || payFilter !== 'all' || arrivalFilter !== 'all' || needle
    const clear = () => { setEventFilter('all'); setPayFilter('all'); setArrivalFilter('all'); setQuery('') }
    const pick = (setter, value) => setter((current) => (current === value ? 'all' : value))
    const exportCsv = () => {
        const shownTeams = view === 'teams' ? teamRows : [...new Set(studentRows.map(({ team }) => team))]
        const scope = eventFilter === 'all' ? 'all-events' : eventFilter
        download(`nmd26-${view}-${scope}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(view, shownTeams))
    }
    const shown = view === 'teams' ? teamRows.length : studentRows.length

    return (
        <div className="container nmd nmd-admin adm">
            <div className="adm-top">
                <h1>NMD&rsquo;26 registrations</h1>
                <div>
                    <button type="button" className="adm-btn" onClick={load} disabled={loading}>
                        {loading ? <Loader2 size={15} className="nmd-spin" /> : <RefreshCw size={15} />} Refresh
                    </button>
                    <button type="button" className="adm-btn" onClick={signOut}><LogOut size={15} /> Sign out</button>
                </div>
            </div>
            {error && <p className="nmd-error" role="alert">{error}</p>}

            {/* the numbers double as quick filters */}
            <div className="adm-stats">
                <div className="adm-stat"><strong>{all.length}</strong><span>teams · {students} students</span></div>
                <button type="button" className={`adm-stat adm-stat-pending${payFilter === 'pending' ? ' on' : ''}`} onClick={() => pick(setPayFilter, 'pending')}>
                    <strong>{stats.pending}</strong><span>to verify</span>
                </button>
                <button type="button" className={`adm-stat adm-stat-verified${payFilter === 'verified' ? ' on' : ''}`} onClick={() => pick(setPayFilter, 'verified')}>
                    <strong>{stats.verified}</strong><span>verified · ₹{(stats.verified * symposium.fee).toLocaleString('en-IN')}</span>
                </button>
                <button type="button" className={`adm-stat adm-stat-rejected${payFilter === 'rejected' ? ' on' : ''}`} onClick={() => pick(setPayFilter, 'rejected')}>
                    <strong>{stats.rejected}</strong><span>rejected</span>
                </button>
                <button type="button" className={`adm-stat${arrivalFilter === 'arrived' ? ' on' : ''}`} onClick={() => pick(setArrivalFilter, 'arrived')}>
                    <strong>{stats.arrived}<small>/{all.length}</small></strong><span>arrived</span>
                </button>
            </div>

            <div className="adm-tools">
                <div className="adm-switch" role="tablist" aria-label="View">
                    <button type="button" role="tab" aria-selected={view === 'teams'} onClick={() => setView('teams')}>Teams</button>
                    <button type="button" role="tab" aria-selected={view === 'students'} onClick={() => setView('students')}>Students</button>
                </div>
                <label className="adm-search">
                    <Search size={16} />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={view === 'teams' ? 'Search team, college, payment ID, member…' : 'Search name, phone, email, team…'} />
                    {query && <button type="button" className="adm-icon" onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}
                </label>
                <select value={eventFilter} onChange={(e) => setEventFilter(e.target.value)} aria-label="Event">
                    <option value="all">All events</option>
                    {events.map((event) => <option key={event.id} value={event.id}>{event.symbol} {SHORT[event.id]}</option>)}
                </select>
                <select value={payFilter} onChange={(e) => setPayFilter(e.target.value)} aria-label="Payment">
                    <option value="all">Any payment</option>
                    {Object.entries(STATUS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
                <select value={arrivalFilter} onChange={(e) => setArrivalFilter(e.target.value)} aria-label="Arrival">
                    <option value="all">Arrived or not</option>
                    <option value="arrived">Arrived</option>
                    <option value="waiting">Not arrived</option>
                </select>
                <button type="button" className="adm-btn" onClick={exportCsv} disabled={!shown}><Download size={15} /> CSV</button>
            </div>

            <p className="adm-count">
                Showing {shown} {view === 'teams' ? (shown === 1 ? 'team' : 'teams') : (shown === 1 ? 'student' : 'students')}
                {eventFilter !== 'all' && <> in <b>{eventById[eventFilter].name}</b></>}
                {filtersOn && <button type="button" className="adm-link" onClick={clear}>Clear filters</button>}
            </p>

            <div className="adm-table-wrap">
                {view === 'teams' ? (
                    <table className="adm-table">
                        <thead>
                            <tr><th>Team</th><th className="adm-opt">Events</th><th className="adm-opt">Members</th><th>Payment</th><th>Arrived</th><th className="adm-opt">Registered</th></tr>
                        </thead>
                        <tbody>
                            {teamRows.map((team) => (
                                <tr key={team.id} tabIndex={0} className={team.id === openId ? 'on' : ''}
                                    onClick={() => setOpenId(team.id)} onKeyDown={(e) => e.key === 'Enter' && setOpenId(team.id)}>
                                    <td><strong>{team.teamName}</strong><small>{team.college}</small></td>
                                    <td className="adm-opt"><EventChips ids={team.events} /></td>
                                    <td className="adm-opt">{team.members.map((m) => m.name.split(' ')[0]).join(', ')}</td>
                                    <td><StatusPill status={team.paymentStatus} /></td>
                                    <td>{team.checkedInAt ? <span className="adm-yes"><Check size={14} /> {time(team.checkedInAt)}</span> : <span className="adm-no">—</span>}</td>
                                    <td className="adm-opt adm-dim">{when(team.createdAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <table className="adm-table">
                        <thead>
                            <tr><th>Student</th><th>Team</th><th className="adm-opt">Phone</th><th className="adm-opt">Email</th><th>Payment</th><th>Arrived</th></tr>
                        </thead>
                        <tbody>
                            {studentRows.map(({ team, m }) => (
                                <tr key={`${team.id}-${m.position}`} tabIndex={0} className={team.id === openId ? 'on' : ''}
                                    onClick={() => setOpenId(team.id)} onKeyDown={(e) => e.key === 'Enter' && setOpenId(team.id)}>
                                    <td><strong>{m.name}</strong><small>{m.department} · {m.year}</small></td>
                                    <td>{team.teamName}<small>{team.college}</small></td>
                                    <td className="adm-opt">{m.phone}</td>
                                    <td className="adm-opt adm-dim">{m.email}</td>
                                    <td><StatusPill status={team.paymentStatus} /></td>
                                    <td>{team.checkedInAt ? <span className="adm-yes"><Check size={14} /></span> : <span className="adm-no">—</span>}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
                {!shown && (
                    <p className="adm-empty">
                        {all.length ? 'Nothing matches these filters.' : 'No registrations yet.'}
                        {filtersOn && all.length > 0 && <button type="button" className="adm-link" onClick={clear}>Clear filters</button>}
                    </p>
                )}
            </div>

            {open && (
                <TeamPanel
                    key={open.id}
                    team={open}
                    onClose={() => setOpenId(null)}
                    onChanged={(updated) => setTeams((list) => list.map((t) => (t.id === updated.id ? updated : t)))}
                    onDeleted={(id) => { setTeams((list) => list.filter((t) => t.id !== id)); setOpenId(null) }}
                    onExpired={expired}
                />
            )}
        </div>
    )
}

export default NMDAdmin
