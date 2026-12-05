import React, { useEffect, useState } from 'react'
import { symposium } from '../../data/symposium'

const Countdown = () => {
    const [now, setNow] = useState(() => Date.now())
    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 1000)
        return () => window.clearInterval(timer)
    }, [])

    const left = symposium.starts - now
    if (left <= 0) {
        return <p className="nmd-today">{now < symposium.ends ? 'The symposium is today!' : 'Thank you for joining us.'}</p>
    }

    const parts = [
        ['Days', Math.floor(left / 86400000)],
        ['Hours', Math.floor(left / 3600000) % 24],
        ['Minutes', Math.floor(left / 60000) % 60],
        ['Seconds', Math.floor(left / 1000) % 60]
    ]
    return (
        <div className="nmd-countdown" role="timer" aria-label={`${parts[0][1]} days to go`}>
            {parts.map(([label, value]) => (
                <div key={label} aria-hidden="true">
                    <strong>{String(value).padStart(2, '0')}</strong>
                    <span>{label}</span>
                </div>
            ))}
        </div>
    )
}

export default Countdown
