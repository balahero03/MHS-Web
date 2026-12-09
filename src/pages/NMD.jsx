import React, { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion as Motion } from 'framer-motion'
import { ArrowRight, BookOpen, CalendarDays, ExternalLink, MapPin, Phone, Trophy } from 'lucide-react'
import HeroCountdown from '../components/home/HeroCountdown'
import Committee from '../components/nmd/Committee'
import EventDetails from '../components/nmd/EventDetails'
import Speaker from '../components/nmd/Speaker'
import { events, symposium } from '../data/symposium'
import './NMD.css'

const rise = (delay = 0) => ({
    initial: { opacity: 0, y: 28 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.55, delay, ease: 'easeOut' }
})

const floating = [['π', '4%', '10%'], ['∫', '46%', '6%'], ['√2', '3%', '82%'], ['∞', '52%', '88%'], ['∑', '95%', '50%']]

// a magic square on the event date, after Ramanujan's birth-date square (which adds to 139):
// every row, column and diagonal adds to 81, so do the corners and the centre four, and all sixteen numbers differ
const square = [
    [23, 12, 20, 26],
    [5, 16, 24, 36],
    [32, 10, 31, 8],
    [21, 43, 6, 11]
]

const NMD = () => {
    const [cell, setCell] = useState(null)
    const [openEvent, setOpenEvent] = useState(null) // index of the event whose details are open
    const eventsRef = useRef(null)

    const scrollTo = (ref) => ref.current.scrollIntoView({ behavior: 'smooth' })

    return (
        <div className="container nmd">
            <div className="nmd-screen">
                <div className="nmd-poster">
                    {floating.map(([symbol, left, top], i) => (
                        <span key={symbol} className="nmd-float" style={{ left, top, animationDelay: `${i * -1.7}s` }} aria-hidden="true">{symbol}</span>
                    ))}
                    <section className="nmd-landing">
                        <Motion.div className="nmd-intro" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                            <p className="nmd-kicker">{symposium.presenter} presents</p>
                            <h1>National Mathematics <em>Day 2026</em></h1>
                            <p className="nmd-sub">Five events in honour of <em>Srinivasa Ramanujan</em>.</p>
                            <ul className="nmd-meta">
                                <li><CalendarDays size={15} /> {symposium.weekday.slice(0, 3)}, {symposium.date}</li>
                                <li><MapPin size={16} /> {symposium.venue}</li>
                                <li><Trophy size={16} /> Prizes worth {symposium.prizes}</li>
                            </ul>
                            <div className="nmd-actions">
                                <Link to="/nmd26/register" className="nmd-button nmd-button-solid">Register now</Link>
                                <button type="button" className="nmd-button nmd-button-soft" onClick={() => scrollTo(eventsRef)}>See the events <ArrowRight size={16} /></button>
                            </div>
                            <div className="mh-countdown">
                                <HeroCountdown label="Registration closes 23 December" more={false} />
                            </div>
                        </Motion.div>

                        <Motion.figure className="nmd-magic" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }}>
                            <div className="nmd-square" onPointerLeave={() => setCell(null)}>
                                {square.flatMap((row, r) => row.map((n, c) => {
                                    const lit = cell && (cell[0] === r || cell[1] === c)
                                    return (
                                        <span
                                            key={`${r}-${c}`}
                                            className={`nmd-cell${r === 0 ? ' nmd-cell-top' : ''}${lit ? ' nmd-cell-lit' : ''}`}
                                           
                                            onPointerEnter={() => setCell([r, c])}
                                        >
                                            {n}
                                        </span>
                                    )
                                }))}
                            </div>
                            <figcaption>
                                The top row is our event date, 23-12-2026, and every row, column and diagonal adds to 81. Ramanujan built the same kind of square on his birth date, 22-12-1887, where every line adds to 139, and 2026 is his 139th birth anniversary.
                            </figcaption>
                        </Motion.figure>
                    </section>

                    <ol className="nmd-strip">
                        {events.map((event, i) => (
                            <Motion.li key={event.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 + i * 0.06 }}>
                                <button type="button" onClick={() => scrollTo(eventsRef)}>
                                    <span className="nmd-strip-symbol" aria-hidden="true">{event.symbol}</span>
                                    <strong>{event.name}</strong>
                                    <span className="nmd-strip-meta">{event.tags[1]}</span>
                                </button>
                            </Motion.li>
                        ))}
                    </ol>
                </div>
            </div>

            <Speaker />

            <section className="nmd-section" ref={eventsRef} aria-labelledby="nmd-events">
                <Motion.div className="nmd-title" {...rise()}>
                    <div className="society-eyebrow">The line-up</div>
                    <h2 id="nmd-events">Five events</h2>
                </Motion.div>

                <ol className="nmd-grid">
                    {events.map((event, i) => (
                            <Motion.li key={event.id} className="nmd-card" {...rise((i % 2) * 0.12)}>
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
                                <button type="button" className="nmd-button nmd-button-line" onClick={() => setOpenEvent(i)} aria-haspopup="dialog">
                                    <BookOpen size={16} /> Know more about the event
                                </button>
                            </Motion.li>
                    ))}
                </ol>
            </section>

            {openEvent !== null && <EventDetails event={events[openEvent]} number={openEvent + 1} onClose={() => setOpenEvent(null)} />}

            <Committee />

            <div className="nmd-cta">
                <h2>Ready to take part?</h2>
                <p className="nmd-cta-note">₹{symposium.fee} per team · {symposium.teamSize.join('–')} members · Prizes worth {symposium.prizes}</p>
                <Link to="/nmd26/register" className="nmd-button nmd-button-solid">Register now <ArrowRight size={16} /></Link>
                <h3 className="nmd-cta-contact">Questions? Call us</h3>
                <ul className="nmd-contacts">
                    {symposium.contacts.map(([name, phone]) => (
                        <li key={phone}><a href={`tel:${phone.replace(/\s/g, '')}`}><Phone size={15} /> {name} <span>{phone}</span></a></li>
                    ))}
                </ul>
                <p className="nmd-contacts-note">Please be kind to their phones: they&rsquo;re students too, juggling exams and event prep. Call only for questions the page doesn&rsquo;t answer, and no spam, pretty please :)</p>
            </div>
        </div>
    )
}

export default NMD
