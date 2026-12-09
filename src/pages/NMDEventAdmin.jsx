import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Check, Download, Loader2, LogOut, Phone, RefreshCw, RotateCcw, Search, Trophy, X } from 'lucide-react'
import AdminSignIn from '../components/nmd/AdminSignIn'
import { api, csvText, download, eventById, noIndex, tel, time, when } from '../components/nmd/adminShared'
import './NMD.css'
import './NMDAdmin.css'

// One event's page, for that event's organisers (their own login) and the main organisers.
// It lists the teams checked in at the gate that picked this event; for each, organisers mark
// it present at the venue, enter a score and give the top three their places.
// New arrivals at the gate appear by themselves: the list refreshes every 30 seconds.

const PLACES = { 1: '1st', 2: '2nd', 3: '3rd' }
const REFRESH_MS = 30000
const SORTS = ['score', 'score-low', 'name']
const SORT_KEY = 'nmd26-event-sort'

// ── one team's row: each change is saved straight away ──
const TeamRow = ({ event, team, rank, takenPlaces, onSaved, onExpired }) => {
    const [busy, setBusy] = useState('')
    const [error, setError] = useState('')
    const [draft, setDraft] = useState(null) // the score being typed; null shows the saved score
    const present = Boolean(team.presentAt)
    const locked = team.score !== null || team.place !== null

    const save = async (what, change) => {
        setBusy(what)
        setError('')
        try {
            onSaved((await api('event', { method: 'PATCH', body: { event, team: team.id, ...change } })).team)
            return true
        } catch (failure) {
            if (failure.status === 401) onExpired()
            else setError(failure.message)
            return false
        } finally {
            setBusy('')
        }
    }

    const commitScore = async () => {
        if (draft === null) return
        const text = draft.trim()
        const value = text === '' ? null : Number(text)
        if (value !== null && !Number.isFinite(value)) return setError('Enter a number.')
        if (value === team.score) return setDraft(null)
        if (await save('score', { score: value })) setDraft(null)
    }

    return (
        <tr className={present ? 'adm-row-present' : ''}>
            <td>
                <strong>{team.teamName}</strong>
                <small>{team.college}</small>
                <small className="adm-members">
                    {team.members.map((m) => (
                        <a key={m.position} href={tel(m.phone)} title={`Call ${m.name}`}>{m.name}</a>
                    ))}
                </small>
                {error && <small className="adm-row-error" role="alert">{error}</small>}
            </td>
            <td className="adm-opt adm-dim">{time(team.arrivedAt)}</td>
            <td>
                {present ? (
                    <span className="adm-present">
                        <span className="adm-yes" title={`Here since ${time(team.presentAt)}`}><Check size={14} /> <span>{time(team.presentAt)}</span></span>
                        <button type="button" className="adm-icon" disabled={!!busy || locked} onClick={() => save('present', { present: false })}
                            aria-label={`Undo ${team.teamName} present`} title={locked ? 'Clear the score and place first' : 'Undo'}>
                            {busy === 'present' ? <Loader2 size={14} className="nmd-spin" /> : <RotateCcw size={14} />}
                        </button>
                    </span>
                ) : (
                    <button type="button" className="adm-btn adm-btn-solid" disabled={!!busy} onClick={() => save('present', { present: true })}>
                        {busy === 'present' ? <Loader2 size={15} className="nmd-spin" /> : <Check size={15} />} Present
                    </button>
                )}
            </td>
            <td>
                <span className="adm-score">
                    <input
                        type="number" inputMode="decimal" step="any"
                        value={draft ?? (team.score ?? '')}
                        onChange={(e) => setDraft(e.target.value)}
                        onBlur={commitScore}
                        onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { setDraft(null); setError('') } }}
                        disabled={!present || busy === 'score'}
                        placeholder={present ? '—' : ''}
                        aria-label={`${team.teamName} score`}
                    />
                    {busy === 'score' ? <Loader2 size={14} className="nmd-spin" /> : rank && draft === null && <span className="adm-rank" title={`Rank ${rank} by score`}>#{rank}</span>}
                </span>
            </td>
            <td>
                <select
                    className={`adm-place${team.place ? ` adm-place-${team.place}` : ''}`}
                    value={team.place ?? ''}
                    onChange={(e) => save('place', { place: e.target.value ? Number(e.target.value) : null })}
                    disabled={!present || !!busy}
                    aria-label={`${team.teamName} place`}
                >
                    <option value="">—</option>
                    {Object.entries(PLACES).map(([value, label]) => (
                        <option key={value} value={value} disabled={takenPlaces.has(Number(value)) && team.place !== Number(value)}>
                            {label}{takenPlaces.has(Number(value)) && team.place !== Number(value) ? ' (taken)' : ''}
                        </option>
                    ))}
                </select>
            </td>
        </tr>
    )
}

// ── the page ──
const NMDEventAdmin = () => {
    const { event: eventId } = useParams()
    const event = eventById[eventId]
    const [teams, setTeams] = useState(null)
    const [state, setState] = useState('checking') // checking · signed-out · forbidden · failed · ready
    const [session, setSession] = useState(null)
    const [notice, setNotice] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [query, setQuery] = useState('')
    const [show, setShow] = useState('all') // all · present · waiting
    // the list is ranked by score unless the organiser picks otherwise; the choice is kept for the next visit
    const [sort, setSort] = useState(() => (SORTS.includes(localStorage.getItem(SORT_KEY)) ? localStorage.getItem(SORT_KEY) : 'score'))
    const [scoreShow, setScoreShow] = useState('any') // any · scored · unscored
    const [minScore, setMinScore] = useState('')

    useEffect(noIndex, [])
    useEffect(() => { localStorage.setItem(SORT_KEY, sort) }, [sort])

    const expired = useCallback(() => {
        setTeams(null)
        setState('signed-out')
        setNotice('Your session has ended. Please sign in again.')
    }, [])

    const load = useCallback(async ({ quiet = false } = {}) => {
        if (!event) return
        if (!quiet) setLoading(true)
        try {
            const [list, who] = await Promise.all([api(`event?event=${eventId}`), api('login')])
            setTeams(list.teams)
            setSession(who)
            setState('ready')
            setNotice('')
            setError('')
        } catch (failure) {
            if (failure.status === 401) {
                setTeams(null)
                setState('signed-out')
            } else if (failure.status === 403) {
                setSession(await api('login').catch(() => null))
                setError(failure.message)
                setState('forbidden')
            } else if (!quiet) {
                // the server or the network failed: keep a loaded list on screen, otherwise offer a retry
                setError(failure.message)
                setState((s) => (s === 'ready' ? s : 'failed'))
            }
        } finally {
            if (!quiet) setLoading(false)
        }
    }, [event, eventId])

    useEffect(() => { load() }, [load])

    // new gate check-ins show up without anyone pressing Refresh
    useEffect(() => {
        if (state !== 'ready') return undefined
        const timer = window.setInterval(() => { if (document.visibilityState === 'visible') load({ quiet: true }) }, REFRESH_MS)
        return () => window.clearInterval(timer)
    }, [state, load])

    const signOut = async () => {
        await api('logout', { method: 'POST', body: {} }).catch(() => {})
        setTeams(null)
        setSession(null)
        setState('signed-out')
        setNotice('')
    }

    const all = useMemo(() => teams ?? [], [teams])
    const takenPlaces = useMemo(() => new Set(all.map((t) => t.place).filter(Boolean)), [all])
    // rank among every scored team (ties share a rank), so it stays the same whatever the list shows
    const ranks = useMemo(() => {
        const scores = all.map((t) => t.score).filter((v) => v !== null).map(Number)
        return new Map(all.filter((t) => t.score !== null).map((t) => [t.id, 1 + scores.filter((v) => v > Number(t.score)).length]))
    }, [all])
    const needle = query.trim().toLowerCase()
    const floor = minScore.trim() === '' || Number.isNaN(Number(minScore)) ? null : Number(minScore)
    const rows = useMemo(() => all
        .filter((t) => show === 'all' || (show === 'present') === Boolean(t.presentAt))
        .filter((t) => scoreShow === 'any' || (scoreShow === 'scored') === (t.score !== null))
        .filter((t) => floor === null || (t.score !== null && Number(t.score) >= floor))
        .filter((t) => !needle || [t.teamName, ...t.members.flatMap((m) => [m.name, m.phone, m.college])].some((v) => String(v).toLowerCase().includes(needle)))
        .sort((a, b) => {
            if (sort === 'name') return a.teamName.localeCompare(b.teamName)
            // unscored teams always go last, whichever way the scores run
            if ((a.score === null) !== (b.score === null)) return a.score === null ? 1 : -1
            const diff = Number(b.score) - Number(a.score)
            return (sort === 'score-low' ? -diff : diff) || a.teamName.localeCompare(b.teamName)
        }), [all, show, scoreShow, floor, needle, sort])

    if (!event) {
        return (
            <div className="container nmd nmd-admin">
                <div className="nmd-form nmd-admin-login">
                    <h1>No such event</h1>
                    <p>There is no event at <code>/nmd26/admin/{eventId}</code>.</p>
                    <Link to="/nmd26/admin" className="adm-link"><ArrowLeft size={15} /> All registrations</Link>
                </div>
            </div>
        )
    }

    const title = `${event.symbol} ${event.name}`
    if (state === 'checking') return <div className="container nmd nmd-admin adm-loading"><Loader2 size={26} className="nmd-spin" /></div>
    if (state === 'signed-out') return <AdminSignIn title={title} onDone={() => load()} notice={notice} username={eventId} />
    if (state === 'forbidden' || state === 'failed') {
        const other = session?.role === 'event' && session.event !== eventId ? eventById[session.event] : null
        return (
            <div className="container nmd nmd-admin">
                <div className="nmd-form nmd-admin-login" role="alert">
                    <h1>{title}</h1>
                    <p className="nmd-error">{error}{state === 'failed' && ' Check your internet connection.'}</p>
                    {state === 'failed' ? (
                        <button type="button" className="nmd-button nmd-button-gold" onClick={() => load()} disabled={loading}>
                            {loading ? <><Loader2 size={17} className="nmd-spin" /> Trying…</> : <><RefreshCw size={17} /> Try again</>}
                        </button>
                    ) : (
                        <>
                            {other && <Link to={`/nmd26/admin/${other.id}`} className="nmd-button nmd-button-gold">Open {other.name}</Link>}
                            <button type="button" className="nmd-button nmd-button-line" onClick={signOut}><LogOut size={17} /> Sign in with another login</button>
                        </>
                    )}
                </div>
            </div>
        )
    }

    const present = all.filter((t) => t.presentAt).length
    const scored = all.filter((t) => t.score !== null).length
    const exportCsv = () => {
        const head = ['Team', 'Colleges', ...[1, 2, 3].flatMap((n) => [`Member ${n}`, `Member ${n} phone`, `Member ${n} college`]), 'Arrived at gate', 'Present at event', 'Score', 'Rank', 'Place']
        const body = rows.map((t) => [
            t.teamName, t.college,
            ...[0, 1, 2].flatMap((i) => [t.members[i]?.name ?? '', t.members[i]?.phone ?? '', t.members[i]?.college ?? '']),
            when(t.arrivedAt), t.presentAt ? when(t.presentAt) : '', t.score ?? '', ranks.get(t.id) ?? '', PLACES[t.place] ?? ''
        ])
        download(`nmd26-${eventId}-${new Date().toISOString().slice(0, 10)}.csv`, csvText([head, ...body]))
    }
    const winners = [1, 2, 3].map((place) => all.find((t) => t.place === place)).filter(Boolean)

    return (
        <div className="container nmd nmd-admin adm">
            {session?.role === 'admin' && <Link to="/nmd26/admin" className="nmd-back"><ArrowLeft size={16} /> All registrations</Link>}
            <div className="adm-top">
                <h1><span className="adm-symbol" aria-hidden="true">{event.symbol}</span>{event.name}</h1>
                <div>
                    <button type="button" className="adm-btn" onClick={() => load()} disabled={loading}>
                        {loading ? <Loader2 size={15} className="nmd-spin" /> : <RefreshCw size={15} />} Refresh
                    </button>
                    <button type="button" className="adm-btn" onClick={signOut}><LogOut size={15} /> Sign out</button>
                </div>
            </div>
            <p className="adm-lead">Teams appear here once they are checked in at the gate. Mark each team present at your venue, then enter its score and give the top three their places. Every change saves straight away.</p>
            {error && <p className="nmd-error" role="alert">{error}</p>}

            <div className="adm-stats adm-stats-event">
                <div className="adm-stat"><strong>{all.length}</strong><span>checked in at the gate</span></div>
                <button type="button" className={`adm-stat adm-stat-verified${show === 'present' ? ' on' : ''}`} onClick={() => setShow((s) => (s === 'present' ? 'all' : 'present'))}>
                    <strong>{present}<small>/{all.length}</small></strong><span>present here</span>
                </button>
                <button type="button" className={`adm-stat${show === 'waiting' ? ' on' : ''}`} onClick={() => setShow((s) => (s === 'waiting' ? 'all' : 'waiting'))}>
                    <strong>{all.length - present}</strong><span>not here yet</span>
                </button>
                <div className="adm-stat"><strong>{scored}<small>/{present}</small></strong><span>scored</span></div>
            </div>

            {winners.length > 0 && (
                <div className="adm-winners" aria-label="Places">
                    <Trophy size={16} />
                    {winners.map((t) => <span key={t.id} className={`adm-place-tag adm-place-${t.place}`}>{PLACES[t.place]} · {t.teamName}</span>)}
                </div>
            )}

            <div className="adm-tools">
                <label className="adm-search">
                    <Search size={16} />
                    <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search team, college, member, phone…" />
                    {query && <button type="button" className="adm-icon" onClick={() => setQuery('')} aria-label="Clear search"><X size={14} /></button>}
                </label>
                <select value={show} onChange={(e) => setShow(e.target.value)} aria-label="Show">
                    <option value="all">Present or not</option>
                    <option value="present">Present</option>
                    <option value="waiting">Not here yet</option>
                </select>
                <select value={scoreShow} onChange={(e) => setScoreShow(e.target.value)} aria-label="Score">
                    <option value="any">Scored or not</option>
                    <option value="scored">Scored</option>
                    <option value="unscored">Not scored yet</option>
                </select>
                <label className="adm-min-score">
                    <span>Score ≥</span>
                    <input type="number" inputMode="decimal" step="any" value={minScore} onChange={(e) => setMinScore(e.target.value)} placeholder="any" aria-label="Minimum score" />
                </label>
                <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
                    <option value="score">Score, highest first</option>
                    <option value="score-low">Score, lowest first</option>
                    <option value="name">Team name</option>
                </select>
                <button type="button" className="adm-btn" onClick={exportCsv} disabled={!rows.length}><Download size={15} /> CSV</button>
            </div>

            <p className="adm-count">Showing {rows.length} {rows.length === 1 ? 'team' : 'teams'}</p>

            <div className="adm-table-wrap">
                <table className="adm-table adm-table-event">
                    <thead>
                        <tr><th>Team</th><th className="adm-opt">At gate</th><th>Here</th><th>Score</th><th>Place</th></tr>
                    </thead>
                    <tbody>
                        {rows.map((team) => (
                            <TeamRow key={team.id} event={eventId} team={team} rank={ranks.get(team.id)} takenPlaces={takenPlaces} onExpired={expired}
                                onSaved={(updated) => setTeams((list) => list.map((t) => (t.id === updated.id ? updated : t)))} />
                        ))}
                    </tbody>
                </table>
                {!rows.length && (
                    <p className="adm-empty">
                        {all.length ? 'Nothing matches.' : 'No team for this event has checked in at the gate yet.'}
                    </p>
                )}
            </div>
            <p className="adm-foot-note"><Phone size={13} /> Tap a member&rsquo;s name to call them.</p>
        </div>
    )
}

export default NMDEventAdmin
