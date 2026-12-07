import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion as Motion } from 'framer-motion'
import { ArrowLeft, Phone } from 'lucide-react'
import RegistrationForm from '../components/nmd/RegistrationForm'
import { events, instructions, symposium } from '../data/symposium'
import './NMD.css'

const NMDRegister = () => {
    // /nmd26/register?event=integration-bee arrives with that event already picked
    const [params] = useSearchParams()
    const [chosen, setChosen] = useState(() => {
        const asked = params.get('event')
        return events.some((event) => event.id === asked) ? [asked] : []
    })
    const toggle = (id) => setChosen((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))

    return (
        <div className="container nmd nmd-register-page">
            <Motion.div className="nmd-register-head" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <Link to="/nmd26" className="nmd-back"><ArrowLeft size={16} /> Back to NMD&rsquo;26</Link>
                <p className="nmd-kicker">{symposium.weekday.slice(0, 3)}, {symposium.date} • {symposium.venue}</p>
                <h1>Register for <em>National Mathematics Day 2026</em></h1>
                <p className="nmd-sub">One registration per team of {symposium.teamSize.join(' or ')} members. Have each member&rsquo;s college ID card photo and your payment receipt ready.</p>
            </Motion.div>

            <div className="nmd-register-grid">
                <Motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} aria-label="Registration form">
                    <RegistrationForm chosen={chosen} onToggle={toggle} onReset={() => setChosen([])} />
                </Motion.section>

                <Motion.aside className="nmd-register-rules" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} aria-labelledby="nmd-rules">
                    <h2 id="nmd-rules">Instructions</h2>
                    <ol className="nmd-instructions">
                        {instructions.map((text) => <li key={text}>{text}</li>)}
                    </ol>
                    <h2 className="nmd-contacts-title">Questions?</h2>
                    <ul className="nmd-contacts">
                        {symposium.contacts.map(([name, phone]) => (
                            <li key={phone}><a href={`tel:${phone.replace(/\s/g, '')}`}><Phone size={15} /> {name} <span>{phone}</span></a></li>
                        ))}
                    </ul>
                    <p className="nmd-contacts-note">Please be kind to their phones: they&rsquo;re students too, juggling exams and event prep. Call only for questions the page doesn&rsquo;t answer, and no spam, pretty please :)</p>
                </Motion.aside>
            </div>
        </div>
    )
}

export default NMDRegister
