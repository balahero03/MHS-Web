import React, { useState } from 'react'
import { CheckCircle2, ExternalLink, Loader2, Paperclip, Send } from 'lucide-react'
import { CHOICE_LIMIT, YEARS, events, symposium, uploads } from '../../data/symposium'

// registration opens when VITE_REGISTRATION_OPEN=true is set in the hosting settings (or .env.local)
// and closes by itself after the last date; the server checks the same two things
const enabled = import.meta.env.VITE_REGISTRATION_OPEN === 'true'
const closed = () => Date.now() >= symposium.registrationCloses
const [MIN_TEAM, MAX_TEAM] = symposium.teamSize
const choiceEvents = events.filter((event) => event.group === 'choice')
const openEvents = events.filter((event) => event.group === 'open' && !event.registrationFull)
const megabytes = uploads.maxBytes / 1024 / 1024
// the event is for undergraduates only, so the form does not offer a postgraduate year
const formYears = YEARS.filter((y) => y !== 'Postgraduate')

const blankMember = () => ({ name: '', email: '', phone: '', college: '', department: '', year: '', idCard: null })
const blank = () => ({
    teamName: '',
    size: MIN_TEAM,
    members: Array.from({ length: MAX_TEAM }, blankMember),
    paymentId: '',
    receipt: null,
    website: ''
})

// every field is required: the inputs say so to screen readers, and the * shows it on screen
const Required = () => <b className="nmd-req" aria-hidden="true">*</b>

const Field = ({ label, children, wide }) => (
    <label className={`nmd-field${wide ? ' nmd-field-wide' : ''}`}>
        <span>{label} <Required /></span>
        {children}
    </label>
)

// a file picker that refuses files over the size limit before the form is sent
const FileField = ({ label, file, onPick, wide }) => {
    const pick = (e) => {
        const chosen = e.target.files[0] ?? null
        const tooBig = chosen && chosen.size > uploads.maxBytes
        e.target.setCustomValidity(tooBig ? `This file is larger than ${megabytes} MB. Please choose a smaller one.` : '')
        if (tooBig) e.target.reportValidity()
        onPick(tooBig ? null : chosen)
    }
    return (
        <label className={`nmd-field nmd-file${wide ? ' nmd-field-wide' : ''}`}>
            <span>{label} <Required /></span>
            <input type="file" accept={uploads.types} onChange={pick} required />
            <em className={file ? 'nmd-file-name nmd-file-on' : 'nmd-file-name'}>
                <Paperclip size={15} /> {file ? file.name : `JPG, PNG or PDF, up to ${megabytes} MB`}
            </em>
        </label>
    )
}

// The Razorpay page accepts its fields in the link (participant_name, email, phone, institution_name),
// but silently drops a name that holds anything other than plain letters and spaces, so names are cleaned first.
const lettersOnly = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ')
    .replace(/['’]/g, '').replace(/[^A-Za-z]+/g, ' ').trim()

const paymentLink = (values) => {
    const lead = values.members[0]
    const phone = lead.phone.replace(/\D/g, '')
    const fields = {
        participant_name: lettersOnly(values.teamName) || lettersOnly(lead.name),
        email: lead.email.trim(),
        phone: phone.length >= 10 ? phone.slice(-10) : '',
        institution_name: lettersOnly(lead.college)
    }
    const query = new URLSearchParams(Object.entries(fields).filter(([, value]) => value))
    return query.size ? `${symposium.payment}?${query}` : symposium.payment
}

const RegistrationForm = ({ chosen, onToggle, onReset }) => {
    const [ended] = useState(closed)
    const open = enabled && !ended
    const [values, setValues] = useState(blank)
    const [status, setStatus] = useState('idle') // idle · uploading · sending · done · failed
    const [error, setError] = useState('')
    const [missing, setMissing] = useState('')

    const set = (key, value) => setValues((v) => ({ ...v, [key]: value }))
    const bind = (key) => ({ name: key, value: values[key], onChange: (e) => set(key, e.target.value) })
    const setMember = (index, key, value) => setValues((v) => ({
        ...v,
        members: v.members.map((member, i) => (i === index ? { ...member, [key]: value } : member))
    }))
    const bindMember = (index, key) => ({ value: values.members[index][key], onChange: (e) => setMember(index, key, e.target.value) })

    const busy = status === 'uploading' || status === 'sending'
    const choiceCount = choiceEvents.filter((event) => chosen.includes(event.id)).length
    const toggle = (id) => { setMissing(''); onToggle(id) }
    // a team takes exactly one of the open events, so picking one drops the other
    const openChoice = openEvents.find((event) => chosen.includes(event.id))?.id
    const pickOpen = (id) => {
        if (id === openChoice) return
        if (openChoice) onToggle(openChoice)
        toggle(id)
    }

    // the server explains what went wrong in a sentence the visitor can act on
    const call = async (path, body) => {
        const response = await fetch(`/api/nmd/${path}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        const result = await response.json().catch(() => ({}))
        if (!response.ok) throw new Error(result.error ?? 'Your registration could not be sent. Please try again in a few minutes.')
        return result
    }

    // each file goes straight to storage with a signed form from the server
    const sendFiles = async (files) => {
        const { uploads: forms } = await call('upload-urls', { files: files.map(({ slot, file }) => ({ slot, type: file.type, size: file.size })) })
        await Promise.all(forms.map(async ({ slot, url, fields }) => {
            const form = new FormData()
            Object.entries(fields).forEach(([key, value]) => form.append(key, value))
            form.append('file', files.find((f) => f.slot === slot).file)
            const response = await fetch(url, { method: 'POST', body: form })
            if (!response.ok) throw new Error('A file could not be uploaded. Check that it is a JPG, PNG or PDF under 5 MB, then try again.')
        }))
        return Object.fromEntries(forms.map(({ slot, key }) => [slot, key]))
    }

    const submit = async (e) => {
        e.preventDefault()
        if (choiceCount !== CHOICE_LIMIT) return setMissing(`Pick ${CHOICE_LIMIT} of Integration Bee, the Ramanujan Problem Solving Competition and Connexions.`)
        if (!openChoice) return setMissing('Pick Treasure Hunt or the Digital Math Challenge.')
        if (!open) return
        const team = values.members.slice(0, values.size)
        setError('')
        try {
            setStatus('uploading')
            const files = await sendFiles([
                ...team.map((member, i) => ({ slot: `idCard${i + 1}`, file: member.idCard })),
                { slot: 'receipt', file: values.receipt }
            ])
            setStatus('sending')
            await call('register', {
                teamName: values.teamName,
                events: events.filter((event) => chosen.includes(event.id)).map((event) => event.id),
                paymentId: values.paymentId,
                members: team.map(({ idCard: _file, ...member }) => member),
                files,
                website: values.website
            })
            setStatus('done')
        } catch (failure) {
            setError(failure.message)
            setStatus('failed')
        }
    }

    if (status === 'done') {
        return (
            <div className="nmd-form nmd-done" role="status">
                <CheckCircle2 size={52} />
                <h3>You&rsquo;re registered!</h3>
                <p>&ldquo;{values.teamName}&rdquo; is in. Keep your payment receipt, and see you on {symposium.date}.</p>
                <button type="button" className="nmd-button nmd-button-line" onClick={() => { setValues(blank()); onReset(); setStatus('idle') }}>
                    Register another team
                </button>
            </div>
        )
    }

    return (
        <form className="nmd-form" onSubmit={submit}>
            {!open && <p className="nmd-notice" role="status">{ended ? 'Online registration has closed. Thank you for your interest!' : 'Online registration opens soon.'}</p>}

            <p className="nmd-req-note"><Required /> All fields are required.</p>

            {/* 1 · Team */}
            <section className="nmd-step">
                <h3><b>1</b> Your team</h3>
                <div className="nmd-fields">
                    <Field label="Team name" wide><input {...bind('teamName')} required maxLength={60} /></Field>
                </div>
                <fieldset className="nmd-size">
                    <legend>Team size <Required /></legend>
                    {Array.from({ length: MAX_TEAM - MIN_TEAM + 1 }, (_, i) => MIN_TEAM + i).map((n) => (
                        <label key={n} className={values.size === n ? 'nmd-size-on' : ''}>
                            <input type="radio" name="size" checked={values.size === n} onChange={() => set('size', n)} required />
                            {n} members
                        </label>
                    ))}
                </fieldset>
            </section>

            {/* 2 · Members */}
            <section className="nmd-step">
                <h3><b>2</b> Team members</h3>
                {values.members.slice(0, values.size).map((member, i) => (
                    <div key={i} className="nmd-member">
                        <h4>{i === 0 ? 'Member 1 · you' : `Member ${i + 1}`}</h4>
                        <div className="nmd-fields">
                            <Field label="Full name"><input {...bindMember(i, 'name')} required maxLength={80} autoComplete={i === 0 ? 'name' : 'off'} /></Field>
                            <Field label="Phone number"><input {...bindMember(i, 'phone')} type="tel" required pattern="[0-9+ \-]{10,15}" title="10 to 15 digits" autoComplete={i === 0 ? 'tel' : 'off'} /></Field>
                            <Field label="Email"><input {...bindMember(i, 'email')} type="email" required maxLength={120} autoComplete={i === 0 ? 'email' : 'off'} /></Field>
                            <Field label="College"><input {...bindMember(i, 'college')} required maxLength={150} autoComplete={i === 0 ? 'organization' : 'off'} /></Field>
                            <Field label="Degree and department"><input {...bindMember(i, 'department')} required maxLength={80} placeholder="e.g. B.Tech IT or B.Sc Mathematics" title="Write your degree with your department, e.g. B.Tech IT or B.Sc Mathematics" /></Field>
                            <Field label="Year of study">
                                <select {...bindMember(i, 'year')} required>
                                    <option value="" disabled>Select</option>
                                    {formYears.map((y) => <option key={y}>{y}</option>)}
                                </select>
                            </Field>
                            <FileField label="College ID card (photo)" file={member.idCard} onPick={(file) => setMember(i, 'idCard', file)} wide />
                        </div>
                    </div>
                ))}
            </section>

            {/* 3 · Events */}
            <section className="nmd-step">
                <h3><b>3</b> Events</h3>
                <fieldset className="nmd-picks">
                    <legend>Pick two <Required /> <small>(every team takes exactly two of these · {choiceCount} of {CHOICE_LIMIT} chosen)</small></legend>
                    {choiceEvents.map((event) => {
                        const on = chosen.includes(event.id)
                        const full = !on && choiceCount >= CHOICE_LIMIT
                        return (
                            <label key={event.id} className={`nmd-pick${on ? ' nmd-pick-on' : ''}${full ? ' nmd-pick-off' : ''}`}>
                                <input type="checkbox" checked={on} disabled={full} onChange={() => toggle(event.id)} />
                                <b aria-hidden="true">{event.symbol}</b>
                                {event.name}
                            </label>
                        )
                    })}
                </fieldset>
                <fieldset className="nmd-picks">
                    <legend>Pick one <Required /> <small>(every team takes exactly one of these)</small></legend>
                    {events.filter((event) => event.group === 'open').map((event) => {
                        const full = event.registrationFull
                        return <label key={event.id} className={`nmd-pick${openChoice === event.id ? ' nmd-pick-on' : ''}${full ? ' nmd-pick-off' : ''}`}>
                            <input type="radio" name="openEvent" checked={openChoice === event.id} disabled={full} onChange={() => pickOpen(event.id)} required={!full} />
                            <b aria-hidden="true">{event.symbol}</b>
                            {event.name}{full && <small> — {event.registrationLabel}</small>}
                        </label>
                    })}
                </fieldset>
                <p className="nmd-note"><strong>First-year SNU students:</strong> your exams clash with Integration Bee, the Ramanujan Problem Solving Competition and Connexions, so you won&rsquo;t be able to attend them. Still pick two above to register; on event day you can take part in either Treasure Hunt or the Digital Math Challenge. The registration fee is mainly for refreshments , which you will be provided the same as the other participants</p>
                {missing && <p className="nmd-error" role="alert">{missing}</p>}
            </section>

            {/* 4 · Payment */}
            <section className="nmd-step">
                <h3><b>4</b> Payment</h3>
                <div className="nmd-pay">
                    <div>
                        <strong>₹{symposium.fee}</strong>
                        <span>per team</span>
                    </div>
                    <p>Pay on the college payment page, then come back and add your payment ID and receipt below. Your team name and Member 1&rsquo;s email, phone and college are filled in there for you.</p>
                    <a href={paymentLink(values)} target="_blank" rel="noopener noreferrer" className="nmd-button nmd-button-gold">
                        Pay ₹{symposium.fee} <ExternalLink size={15} />
                    </a>
                </div>
                <p className="nmd-note">The fee covers the refreshments served to your team on the day.</p>
                <div className="nmd-fields">
                    <Field label="Razorpay payment ID"><input {...bind('paymentId')} required maxLength={40} pattern="[A-Za-z0-9_\-]{4,40}" title="Letters, digits, - and _ only, as shown on your receipt" placeholder="pay_XXXXXXXXXXXXXX" autoComplete="off" /></Field>
                    <FileField label="Payment receipt" file={values.receipt} onPick={(file) => set('receipt', file)} />
                </div>
            </section>

            {/* left empty by people; automated spam tends to fill it */}
            <input {...bind('website')} className="nmd-trap" tabIndex={-1} autoComplete="off" aria-hidden="true" />

            {status === 'failed' && <p className="nmd-error" role="alert">{error}</p>}

            <button type="submit" className="nmd-button nmd-button-gold" disabled={!open || busy}>
                {busy ? <><Loader2 size={17} className="nmd-spin" /> {status === 'uploading' ? 'Uploading files…' : 'Saving…'}</> : <><Send size={17} /> {open ? 'Register team' : ended ? 'Registration closed' : 'Registration opens soon'}</>}
            </button>
            <p className="nmd-privacy">Your details and uploads are used only to organise the symposium.</p>
        </form>
    )
}

export default RegistrationForm
