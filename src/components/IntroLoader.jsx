import React, { useCallback, useState } from 'react'
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { INTRO_MS, introSeen, useIntroLock } from './intro'
import './IntroLoader.css'

export const IntroLoader = ({ onSkip, className = '' }) => (
    <Motion.div className={`mh-loader ${className}`} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4 }}>
        <svg className="mh-loader-orbits" viewBox="-200 -200 400 400" aria-hidden="true">
            {[[182, 66, -18], [150, 150, 0], [182, 66, 42], [66, 182, 0]].map(([rx, ry, angle], k) => (
                <g key={k} transform={`rotate(${angle})`} fill="none">
                    <Motion.ellipse
                        rx={rx} ry={ry} stroke="#5b6bf0" strokeOpacity="0.35" strokeWidth="1"
                        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                        transition={{ delay: 0.3 + k * 0.4, duration: 1.8, ease: 'easeInOut' }}
                    />
                    <circle r="3.5" fill="#3b35e0">
                        <animateMotion dur={`${5 + k * 2}s`} repeatCount="indefinite" path={`M${-rx} 0 a${rx} ${ry} 0 1 0 ${rx * 2} 0 a${rx} ${ry} 0 1 0 ${-rx * 2} 0`} />
                    </circle>
                </g>
            ))}
        </svg>
        <svg viewBox="140 150 490 520" width="84" height="90" aria-hidden="true">
            <Motion.path
                d="M153.7 505.6 L503.3 170.4 L513.4 494.6 Z M154.3 506.2 L611.1 654.9 L513.7 494.8 M504.2 170.5 L611.3 654.6"
                fill="none" stroke="#1d3fe0" strokeWidth="18" strokeLinejoin="round"
                initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                transition={{ duration: 1.8, ease: 'easeInOut' }}
            />
        </svg>
        <div className="mh-loader-name">MHS</div>
        <div className="mh-loader-bar" role="progressbar" aria-label="Loading">
            <Motion.div initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: INTRO_MS / 1000, ease: 'easeInOut' }} />
        </div>
        <button type="button" className="mh-skip" onClick={onSkip}>Skip intro</button>
    </Motion.div>
)

// wraps a page: on the first landing of the session the intro plays, then the page mounts and runs its own entrance
export const IntroGate = ({ children }) => {
    const reduced = useReducedMotion()
    const [loading, setLoading] = useState(() => !reduced && !introSeen())
    const [finished, setFinished] = useState(() => !loading)
    const done = useCallback(() => setLoading(false), [])
    useIntroLock(loading, done)

    return (
        <>
            <AnimatePresence onExitComplete={() => setFinished(true)}>
                {loading && <IntroLoader className="mh-loader-page" onSkip={done} />}
            </AnimatePresence>
            {finished && children}
        </>
    )
}
