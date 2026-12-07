import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { symposium } from '../../data/symposium'

const R = 30
const LOOP = 2 * Math.PI * R

// one unit: a ring that empties as the unit runs down, with the number rolling in the middle
const Unit = ({ value, of, label }) => (
    <div className="mh-cd-unit">
        <svg viewBox="0 0 72 72" aria-hidden="true">
            <circle className="mh-cd-track" cx="36" cy="36" r={R} />
            <circle
                className="mh-cd-arc" cx="36" cy="36" r={R}
                strokeDasharray={LOOP} strokeDashoffset={LOOP * (1 - Math.min(value / of, 1))}
            />
        </svg>
        <div className="mh-cd-value">
            <AnimatePresence initial={false} mode="popLayout">
                <Motion.span
                    key={value}
                    initial={{ y: '-70%', opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: '70%', opacity: 0 }}
                    transition={{ duration: 0.35, ease: 'easeOut' }}
                >
                    {String(value).padStart(2, '0')}
                </Motion.span>
            </AnimatePresence>
        </div>
        <div className="mh-cd-label">{label}</div>
    </div>
)

const HeroCountdown = ({ label = 'NMD’26 celebration · 23 December', more = true }) => {
    const [now, setNow] = useState(() => Date.now())
    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(timer)
    }, [])

    const left = symposium.starts - now
    if (left <= 0) {
        return (
            <div className="mh-cd">
                <p className="mh-cd-today">{now < symposium.ends ? 'The NMD’26 celebration is today!' : 'Thank you for celebrating with us.'}</p>
                {more && <Link to="/nmd26" className="mh-cd-more">Know more <ArrowRight /></Link>}
            </div>
        )
    }

    const days = Math.floor(left / 86400000)
    const hours = Math.floor(left / 3600000) % 24
    const minutes = Math.floor(left / 60000) % 60
    const seconds = Math.floor(left / 1000) % 60

    return (
        <div className="mh-cd">
            <div role="timer" aria-label={`${days} days, ${hours} hours and ${minutes} minutes to the NMD’26 celebration on 23 December`}>
                <div className="mh-cd-head" aria-hidden="true">
                    <span className="mh-cd-math">lim<sub>t → 23.12.26</sub></span>
                    <span>{label}</span>
                </div>
                <div className="mh-cd-row" aria-hidden="true">
                    <Unit value={days} of={31} label="days" />
                    <b className="mh-cd-op">+</b>
                    <Unit value={hours} of={24} label="hours" />
                    <b className="mh-cd-op">+</b>
                    <Unit value={minutes} of={60} label="minutes" />
                    <b className="mh-cd-op">+</b>
                    <Unit value={seconds} of={60} label="seconds" />
                </div>
            </div>
            {more && (
                <Link to="/nmd26" className="mh-cd-more">
                    Know more <ArrowRight />
                </Link>
            )}
        </div>
    )
}

export default HeroCountdown
