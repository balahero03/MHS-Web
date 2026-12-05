import React, { useRef, useState } from 'react'
import { motion as Motion } from 'framer-motion'
import { ArrowDown, CalendarDays, Check, ExternalLink, MapPin, Plus } from 'lucide-react'
import Countdown from '../components/nmd/Countdown'
import RegistrationForm from '../components/nmd/RegistrationForm'
import { events, symposium } from '../data/symposium'
import './NMD.css'

const rise = (delay = 0) => ({
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.55, delay, ease: 'easeOut' }
})

const floating = [
    ['π', '8%', '16%'], ['∫', '88%', '12%'], ['∑', '80%', '70%'], ['√2', '12%', '74%'], ['∞', '68%', '24%'], ['e^{iπ}', '26%', '10%']
]

const NMD = () => {
    const [chosen, setChosen] = useState([])
    const eventsRef = useRef(null)
    const formRef = useRef(null)

    const scrollTo = (ref) => ref.current.scrollIntoView({ behavior: 'smooth' })
    const toggle = (id) => setChosen((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))
    // the button on a card picks that event and takes the visitor to the form
    const register = (id) => {
        if (!chosen.includes(id)) toggle(id)
        scrollTo(formRef)
    }

    return (
        <div className="container nmd">
            <Motion.div className="nmd-hero" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                {floating.map(([symbol, left, top], i) => (
                    <span key={symbol} className="nmd-float" style={{ left, top, animationDelay: `${i * -1.7}s` }} aria-hidden="true">
                        {symbol === 'e^{iπ}' ? <>e<sup>iπ</sup></> : symbol}
                    </span>
                ))}
                <p className="nmd-kicker">Mathematics Honor Society presents</p>
                <h1>National Mathematics Day <em>2026</em></h1>
                <p className="nmd-sub">A one-day mathematics symposium with five events, held in honour of Srinivasa Ramanujan, whose birth anniversary on 22 December is celebrated as National Mathematics Day.</p>
                <ul className="nmd-meta">
                    <li><CalendarDays size={18} /> {symposium.weekday}, {symposium.date}</li>
                    <li><MapPin size={18} /> {symposium.venue}</li>
                </ul>
                <Countdown />
                <div className="nmd-actions">
                    <button type="button" className="nmd-button nmd-button-gold" onClick={() => scrollTo(formRef)}>Register now</button>
                    <button type="button" className="nmd-button nmd-button-line nmd-button-onDark" onClick={() => scrollTo(eventsRef)}>See the events <ArrowDown size={16} /></button>
                </div>
            </Motion.div>

            <section className="nmd-section" ref={eventsRef} aria-labelledby="nmd-events">
                <Motion.div className="nmd-title" {...rise()}>
                    <div className="society-eyebrow">The line-up</div>
                    <h2 id="nmd-events">Five events</h2>
                </Motion.div>

                <ol className="nmd-grid">
                    {events.map((event, i) => {
                        const picked = chosen.includes(event.id)
                        return (
                            <Motion.li key={event.id} className={`nmd-card${picked ? ' nmd-card-on' : ''}`} {...rise((i % 2) * 0.12)}>
                                <div className="nmd-card-top">
                                    <span className="nmd-symbol" aria-hidden="true">{event.symbol}</span>
                                    <span className="nmd-number">{String(i + 1).padStart(2, '0')}</span>
                                </div>
                                <h3>{event.name}</h3>
                                <span className="nmd-rule" aria-hidden="true" />
                                <p>{event.about}</p>
                                <ul className="nmd-tags">
                                    {event.tags.map((tag) => <li key={tag}>{tag}</li>)}
                                </ul>
                                {event.examples && (
                                    <div className="nmd-links">
                                        <span>For examples, see</span>
                                        {event.examples.map(([label, href]) => (
                                            <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label} <ExternalLink size={13} /></a>
                                        ))}
                                    </div>
                                )}
                                <button type="button" className={`nmd-button ${picked ? 'nmd-button-gold' : 'nmd-button-line'}`} onClick={() => register(event.id)}>
                                    {picked ? <><Check size={16} /> Selected</> : <><Plus size={16} /> Register for this</>}
                                </button>
                            </Motion.li>
                        )
                    })}
                </ol>
            </section>

            <section className="nmd-section" ref={formRef} aria-labelledby="nmd-register">
                <Motion.div className="nmd-title" {...rise()}>
                    <div className="society-eyebrow">Save your spot</div>
                    <h2 id="nmd-register">Registration</h2>
                </Motion.div>
                <Motion.div {...rise(0.1)}>
                    <RegistrationForm chosen={chosen} onToggle={toggle} onReset={() => setChosen([])} />
                </Motion.div>
            </section>
        </div>
    )
}

export default NMD
