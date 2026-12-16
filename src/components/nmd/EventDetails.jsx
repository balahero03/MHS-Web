import React, { useEffect, useRef, useState } from 'react'
import { ExternalLink, Lock, X } from 'lucide-react'
import { symposium } from '../../data/symposium'

// One event's brief, in a modal set out like a theorem: a figure that draws itself, a definition,
// what is given, the steps, then Q.E.D. The mystery event's brief arrives as a classified file that decodes.
// A native <dialog> keeps focus inside, closes on Escape and hides the page from screen readers while open.

const GLYPHS = '∑∫∂πλφ∞√∆θ≈≠±×÷ΩΣ01'
const still = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// text that settles from random maths symbols into the real words, left to right
const useDecode = (text, duration) => {
    const [shown, setShown] = useState(() => (still() ? text : ''))
    useEffect(() => {
        if (still()) return // the full text is already shown
        const start = performance.now()
        let frame
        const tick = (now) => {
            const done = Math.min(1, (now - start) / duration)
            const fixed = Math.floor(done * text.length)
            setShown(text.slice(0, fixed) + [...text.slice(fixed, fixed + 12)]
                .map((ch) => (ch === ' ' ? ' ' : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(''))
            if (done < 1) frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [text, duration])
    return shown
}

// each event's figure, drawn line by line when the popup opens (every path has pathLength 1)
const line = (d, i, extra = {}) => <path key={i} d={d} pathLength="1" className="nmd-fig-line" style={{ '--i': i }} {...extra} />
const FIGURES = {
    // the area under a curve between a and b
    'integration-bee': (
        <>
            {line('M14 104 H206 M20 110 V12', 0, { className: 'nmd-fig-line nmd-fig-axis' })}
            <path d="M62 104 V62 C86 40 108 30 130 34 C146 37 152 46 160 56 V104 Z" className="nmd-fig-fill" />
            {line('M20 88 C44 84 54 72 62 62 C86 40 108 30 130 34 C152 38 170 70 200 78', 1)}
            {line('M62 104 V62 M160 104 V56', 2, { className: 'nmd-fig-line nmd-fig-dash' })}
            <text x="58" y="117" className="nmd-fig-text">a</text>
            <text x="156" y="117" className="nmd-fig-text">b</text>
            <text x="98" y="86" className="nmd-fig-text nmd-fig-big">∫</text>
        </>
    ),
    // partial sums of 1/n² climbing towards π²/6
    ramanujan: (
        <>
            {line('M14 104 H206 M20 110 V12', 0, { className: 'nmd-fig-line nmd-fig-axis' })}
            {line('M20 34 H206', 1, { className: 'nmd-fig-line nmd-fig-dash' })}
            {line('M20 104 V60 H50 V48 H80 V43 H110 V40 H140 V38.5 H170 V37.5 H200 V37', 2)}
            {[[50, 60], [80, 48], [110, 43], [140, 40], [170, 38.5], [200, 37.5]].map(([x, y], i) => (
                <circle key={x} cx={x} cy={y} r="3" className="nmd-fig-dot" style={{ '--i': 2 + i * 0.25 }} />
            ))}
            <text x="150" y="26" className="nmd-fig-text">π²/6</text>
        </>
    ),
    // a dotted route through the five stations, ending at the vault
    'treasure-hunt': (
        <>
            {line('M24 96 L64 70 L46 40 L104 28 L132 70 L176 52', 0, { className: 'nmd-fig-line nmd-fig-route' })}
            {[[24, 96], [64, 70], [46, 40], [104, 28], [132, 70]].map(([x, y], i) => (
                <circle key={x} cx={x} cy={y} r="4.5" className="nmd-fig-dot" style={{ '--i': i * 0.4 }} />
            ))}
            {line('M168 44 L184 60 M184 44 L168 60', 2, { className: 'nmd-fig-line nmd-fig-x' })}
            <text x="196" y="104" className="nmd-fig-text nmd-fig-big">φ</text>
        </>
    ),
    // clues joined into one idea: a small graph
    connexions: (
        <>
            {line('M40 30 L110 62 M40 96 L110 62 M110 62 L180 26 M110 62 L180 98 M40 30 L40 96 M180 26 L180 98', 0)}
            {[[40, 30], [40, 96], [180, 26], [180, 98]].map(([x, y], i) => (
                <circle key={`${x}-${y}`} cx={x} cy={y} r="7" className="nmd-fig-dot" style={{ '--i': 1 + i * 0.3 }} />
            ))}
            <circle cx="110" cy="62" r="15" className="nmd-fig-hub" />
            <text x="110" y="68" textAnchor="middle" className="nmd-fig-text nmd-fig-hub-text">?</text>
        </>
    ),
    // a digital signal, and a question still unanswered
    digital: (
        <>
            {line('M10 84 H34 V40 H58 V84 H70 V40 H106 V84 H118 V40 H130 V84 H210', 0)}
            {line('M10 104 H210', 1, { className: 'nmd-fig-line nmd-fig-axis' })}
            <text x="160" y="64" className="nmd-fig-text nmd-fig-big nmd-fig-blink">?</text>
            <text x="16" y="28" className="nmd-fig-text nmd-fig-code">01001110 01001101 01000100</text>
        </>
    )
}

const Mystery = ({ text }) => {
    const shown = useDecode(text, 2600)
    return (
        <div className="nmd-secret">
            <p className="nmd-secret-head"><Lock size={13} /> File NMD-26/λ <span className="nmd-secret-stamp">Classified</span></p>
            {/* the full text, unseen, holds the box at its final height while the decoded copy types over it */}
            <p className="nmd-secret-text" aria-hidden="true">
                <span className="nmd-secret-ghost">{text}</span>
                <span>{shown}<span className="nmd-secret-caret" /></span>
            </p>
            <p className="nmd-visually-hidden">{text}</p>
            <p className="nmd-secret-redacted" aria-label="Format: revealed on the day">Format <span /> <span /> <span /></p>
        </div>
    )
}

const EventDetails = ({ event, number, onClose }) => {
    const ref = useRef(null)
    const title = useDecode(event.name, 700)

    useEffect(() => {
        const dialog = ref.current
        if (!dialog.open) dialog.showModal()
        const scroll = document.body.style.overflow
        document.body.style.overflow = 'hidden'
        // no dialog.close() here: its close event would call onClose (React runs effects twice in development),
        // and the dialog leaves the page when this component unmounts anyway
        return () => { document.body.style.overflow = scroll }
    }, [])

    const { brief, rounds, difficulty, mystery, given = [], stepsLabel = 'How it runs' } = event.details
    // the team size is shown on its own line, so its tag is left out of the chips
    const tags = event.tags.filter((tag) => !tag.startsWith('Team of'))
    const label = String(number).padStart(2, '0')

    return (
        <dialog
            ref={ref}
            className={`nmd-dialog${mystery ? ' nmd-dialog-mystery' : ''}`}
            aria-labelledby="nmd-dialog-title"
            onClose={onClose}
            onCancel={(e) => { e.preventDefault(); onClose() }}
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <div className="nmd-dialog-sheet">
                <div className="nmd-dialog-head">
                    <div className="nmd-dialog-title">
                        <span className="nmd-symbol" aria-hidden="true">{event.symbol}</span>
                        <div>
                            <p className="nmd-dialog-kicker">Event {label} · NMD&rsquo;26</p>
                            <h2 id="nmd-dialog-title" aria-label={event.name}><span aria-hidden="true">{title}</span></h2>
                        </div>
                    </div>
                    <figure className="nmd-fig" aria-hidden="true">
                        <svg viewBox="0 0 220 120">{FIGURES[event.id]}</svg>
                        <figcaption>Fig. {number}</figcaption>
                    </figure>
                    <button type="button" className="nmd-dialog-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
                </div>

                <div className="nmd-dialog-body">
                    {mystery
                        ? <Mystery text={brief} />
                        : <p className="nmd-dialog-def"><b>Definition {label}.</b> {brief}</p>}

                    <dl className="nmd-dialog-given">
                        <p className="nmd-dialog-given-label">Given</p>
                        <div><dt>Team size</dt><dd>{symposium.teamSize.join('–')} members</dd></div>
                        {given.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}
                        {difficulty && <div><dt>Difficulty</dt><dd>{difficulty}</dd></div>}
                    </dl>
                    {tags.length > 0 && (
                        <ul className="nmd-tags">
                            {tags.map((tag) => <li key={tag}>{tag}</li>)}
                        </ul>
                    )}

                    <h3 className="nmd-dialog-label">{stepsLabel}</h3>
                    <ol className="nmd-dialog-steps">
                        {rounds.map(([name, text], i) => (
                            <li key={name} style={{ '--i': i }}>
                                <span className="nmd-dialog-step" aria-hidden="true">{i + 1}</span>
                                <div><strong>{name}</strong><p>{text}</p></div>
                            </li>
                        ))}
                    </ol>

                    {event.examples && (
                        <div className="nmd-links">
                            <span>For examples, see</span>
                            {event.examples.map(([name, href]) => (
                                <a key={href} href={href} target="_blank" rel="noopener noreferrer">{name} <ExternalLink size={13} /></a>
                            ))}
                        </div>
                    )}
                </div>

                <div className="nmd-dialog-foot">
                    <span className="nmd-dialog-qed" aria-hidden="true"><i /> Q.E.D.</span>
                    <button type="button" className="nmd-button nmd-button-gold" onClick={onClose}>Close</button>
                </div>
            </div>
        </dialog>
    )
}

export default EventDetails
