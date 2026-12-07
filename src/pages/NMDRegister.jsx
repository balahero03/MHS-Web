import React, { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion as Motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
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
                <p className="nmd-kicker">{symposium.weekday.slice(0, 3)} 23 December • SSN College</p>
                <h1>Register for <em>NMD&rsquo;26</em></h1>
                <p className="nmd-sub">Read the instructions, pick your events and fill in your team&rsquo;s details.</p>
            </Motion.div>

            <div className="nmd-register-grid">
                <Motion.aside className="nmd-register-rules" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} aria-labelledby="nmd-rules">
                    <h2 id="nmd-rules">Instructions</h2>
                    <ol className="nmd-instructions">
                        {instructions.map((text) => <li key={text}>{text}</li>)}
                    </ol>
                </Motion.aside>

                <Motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} aria-label="Registration form">
                    <RegistrationForm chosen={chosen} onToggle={toggle} onReset={() => setChosen([])} />
                </Motion.section>
            </div>
        </div>
    )
}

export default NMDRegister
