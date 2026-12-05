import React, { useState } from 'react'
import { CheckCircle2, Loader2, Send } from 'lucide-react'
import { events, symposium, REGISTRATION_ENDPOINT } from '../../data/symposium'

const empty = { name: '', email: '', phone: '', college: '', department: '', year: '', teammates: '', website: '' }
const open = Boolean(REGISTRATION_ENDPOINT)

const Field = ({ label, children, wide }) => (
    <label className={`nmd-field${wide ? ' nmd-field-wide' : ''}`}>
        <span>{label}</span>
        {children}
    </label>
)

const RegistrationForm = ({ chosen, onToggle, onReset }) => {
    const [values, setValues] = useState(empty)
    const [status, setStatus] = useState('idle') // idle · sending · done · failed
    const [missing, setMissing] = useState(false)
    const inTeam = events.some((event) => event.team && chosen.includes(event.id))

    const bind = (key) => ({ name: key, value: values[key], onChange: (e) => setValues((v) => ({ ...v, [key]: e.target.value })) })

    const submit = async (e) => {
        e.preventDefault()
        if (!chosen.length) return setMissing(true)
        if (!open) return
        setStatus('sending')
        try {
            // sent as plain text so the browser does not need a pre-flight request, which Apps Script cannot answer
            const response = await fetch(REGISTRATION_ENDPOINT, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ ...values, teammates: inTeam ? values.teammates : '', events: events.filter((x) => chosen.includes(x.id)).map((x) => x.name) })
            })
            const result = await response.json()
            if (!result.ok) throw new Error(result.error)
            setStatus('done')
        } catch {
            setStatus('failed')
        }
    }

    if (status === 'done') {
        return (
            <div className="nmd-form nmd-done" role="status">
                <CheckCircle2 size={52} />
                <h3>You&rsquo;re registered!</h3>
                <p>Thank you, {values.name}. See you on {symposium.date}.</p>
                <button type="button" className="nmd-button nmd-button-line" onClick={() => { setValues(empty); onReset(); setStatus('idle') }}>
                    Register someone else
                </button>
            </div>
        )
    }

    return (
        <form className="nmd-form" onSubmit={submit}>
            {!open && <p className="nmd-notice" role="status">Online registration opens soon. For questions, write to <a href={`mailto:${symposium.contact}`}>{symposium.contact}</a>.</p>}

            <fieldset className="nmd-picks">
                <legend>Choose your events</legend>
                {events.map((event) => (
                    <label key={event.id} className={chosen.includes(event.id) ? 'nmd-pick nmd-pick-on' : 'nmd-pick'}>
                        <input type="checkbox" checked={chosen.includes(event.id)} onChange={() => { setMissing(false); onToggle(event.id) }} />
                        <b aria-hidden="true">{event.symbol}</b>
                        {event.name}
                    </label>
                ))}
                {missing && <p className="nmd-error" role="alert">Pick at least one event.</p>}
            </fieldset>

            <div className="nmd-fields">
                <Field label="Full name"><input {...bind('name')} required maxLength={80} autoComplete="name" /></Field>
                <Field label="Email"><input {...bind('email')} type="email" required maxLength={120} autoComplete="email" /></Field>
                <Field label="Phone number"><input {...bind('phone')} type="tel" required pattern="[0-9+ \-]{10,15}" title="10 to 15 digits" autoComplete="tel" /></Field>
                <Field label="College"><input {...bind('college')} required maxLength={120} autoComplete="organization" /></Field>
                <Field label="Department"><input {...bind('department')} required maxLength={80} /></Field>
                <Field label="Year of study">
                    <select {...bind('year')} required>
                        <option value="" disabled>Select</option>
                        {['1st year', '2nd year', '3rd year', '4th year', 'Postgraduate', 'Other'].map((y) => <option key={y}>{y}</option>)}
                    </select>
                </Field>
                {inTeam && (
                    <Field label="Teammates (names, one per line)" wide>
                        <textarea {...bind('teammates')} rows={3} maxLength={300} />
                    </Field>
                )}
                {/* left empty by people; automated spam tends to fill it */}
                <input {...bind('website')} className="nmd-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />
            </div>

            {status === 'failed' && <p className="nmd-error" role="alert">Your registration could not be sent. Please try again, or write to {symposium.contact}.</p>}

            <button type="submit" className="nmd-button nmd-button-gold" disabled={!open || status === 'sending'}>
                {status === 'sending' ? <><Loader2 size={17} className="nmd-spin" /> Sending…</> : <><Send size={17} /> {open ? 'Register' : 'Registration opens soon'}</>}
            </button>
            <p className="nmd-privacy">Your details are used only to organise the symposium.</p>
        </form>
    )
}

export default RegistrationForm
