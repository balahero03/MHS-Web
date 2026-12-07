import React from 'react'
import { motion as Motion } from 'framer-motion'
import 'katex/dist/katex.min.css'
import { ART_W } from './stage'
import * as markup from './mathMarkup'

const typeset = (html) => <span dangerouslySetInnerHTML={{ __html: html }} />

// drawn as vectors so it stays sharp at any size
const infinity = (
    <svg viewBox="0 0 100 52" width="1em" height="0.52em" aria-hidden="true">
        <defs>
            <linearGradient id="mh-loop" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#a9b8ff" />
                <stop offset="0.5" stopColor="#4c63e8" />
                <stop offset="1" stopColor="#2a2fb4" />
            </linearGradient>
        </defs>
        <path
            d="M50 26 C40 12 32 8 23 8 C13 8 7 16 7 26 C7 36 13 44 23 44 C32 44 40 40 50 26 C60 12 68 8 77 8 C87 8 93 16 93 26 C93 36 87 44 77 44 C68 44 60 40 50 26 Z"
            fill="none" stroke="url(#mh-loop)" strokeWidth="11" strokeLinejoin="round"
        />
    </svg>
)

// at = centre on the design · size = font size on the design · narrow = centre as a fraction of the hero and font size in px on phones
// (the phone hero is a fixed 920px tall and its text ends about 65% down, so the equations sit in the space below it)
// intro = centre while loading, as a fraction of the screen · introSize = font size while loading
// tone = how strongly it shows once on the page (the equations are background, not content)
// introOnly = shown on the loading screen, then fades away
const formulas = [
    { id: 'gauss', at: [905, 190], size: 31, tone: 0.72, narrow: [0.56, 0.72, 21], intro: [0.5, 0.17], introSize: 19.5, body: typeset(markup.gauss), label: 'Integral of e to the minus x squared equals root pi' },
    { id: 'basel', at: [990, 520], size: 30, tone: 0.66, narrow: [0.55, 0.93, 21], intro: [0.77, 0.69], introSize: 18.5, body: typeset(markup.basel), label: 'Sum of one over n squared equals pi squared over six' },
    { id: 'derivative', at: [790, 395], size: 19, tone: 0.5, narrow: [0.28, 0.83, 16], intro: [0.23, 0.69], introSize: 13.5, body: typeset(markup.derivative), label: 'Derivative of sine x equals cosine x' },
    { id: 'laplace', at: [1130, 330], size: 21, tone: 0.45, narrow: [0.75, 0.83, 17], intro: [0.78, 0.31], introSize: 17, body: typeset(markup.laplace), label: 'Laplacian of phi equals zero' },
    { id: 'infinity', at: [1120, 110], size: 74, tone: 0.7, narrow: [0.16, 0.72, 46], intro: [0.23, 0.31], introSize: 68, body: infinity, label: 'Infinity' },
    { id: 'euler', at: [850, 300], size: 6, tone: 1, narrow: [0.5, 0.9, 6], introSize: 21, intro: [0.5, 0.83], body: typeset(markup.euler), label: 'Euler identity', introOnly: true }
]

const Formulas = ({ loading, settled, stage, active, onSelect }) => formulas.map((f, k) => {
    if (f.introOnly && settled) return null
    const gone = f.introOnly && !loading

    const scale = stage.art.width / ART_W

    const home = stage.narrow
        ? { left: stage.width * f.narrow[0], top: stage.height * f.narrow[1], fontSize: f.narrow[2] }
        : { left: stage.art.left + f.at[0] * scale, top: stage.art.top + f.at[1] * scale, fontSize: f.size * scale }

    const intro = {
        left: stage.width * f.intro[0],
        top: stage.height * f.intro[1],
        fontSize: f.introSize * (stage.narrow ? 0.9 : stage.unit * 1.6)
    }
    const delay = 0.2 + k * 0.35

    return (
        <Motion.div
            key={f.id}
            className={`mh-formula mh-formula-${f.id}`}
            initial={settled ? false : { ...intro, x: '-50%', y: '-50%', opacity: 0 }}
            animate={{ ...(loading ? intro : home), x: '-50%', y: '-50%', opacity: gone ? 0 : 1 }}
            transition={settled ? { duration: 0 } : {
                default: { duration: 1.2, ease: [0.65, 0, 0.35, 1] },
                opacity: { delay: loading ? delay : 0, duration: gone ? 1.1 : 0.3 }
            }}
        >
            {/* wipes in left to right, as if being written; the negative insets leave room for the hover glow */}
            <Motion.div
                initial={settled ? false : { clipPath: 'inset(-60% 100% -60% -40%)' }}
                animate={{ clipPath: 'inset(-60% -40% -60% -40%)' }}
                transition={{ delay, duration: 0.9, ease: 'easeInOut' }}
            >
                <button type="button" disabled={f.introOnly} onClick={() => onSelect(f.id)} aria-label={f.introOnly ? f.label : `${f.label}: show explanation`} aria-expanded={active === f.id}>
                    <span className="mh-float" style={{ animationDelay: `${k * -2.1}s`, animationDuration: `${13 + k * 2.7}s`, '--tone': f.tone }} aria-hidden="true">{f.body}</span>
                </button>
            </Motion.div>
        </Motion.div>
    )
})

export default Formulas
