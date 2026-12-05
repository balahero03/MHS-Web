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

// at = centre on the design · size = font size on the design · intro = centre while loading, as a fraction of the screen
// introOnly = shown on the loading screen, then drawn into the portal
const formulas = [
    { id: 'gauss', at: [729, 147], size: 19.5, intro: [0.5, 0.17], body: typeset(markup.gauss), label: 'Integral of e to the minus x squared equals root pi' },
    { id: 'basel', at: [1149, 366], size: 18.5, intro: [0.77, 0.69], body: typeset(markup.basel), label: 'Sum of one over n squared equals pi squared over six' },
    { id: 'derivative', at: [643, 373], size: 13.5, intro: [0.23, 0.69], body: typeset(markup.derivative), label: 'Derivative of sine x equals cosine x' },
    { id: 'laplace', at: [1166, 182], size: 17, intro: [0.78, 0.31], body: typeset(markup.laplace), label: 'Laplacian of phi equals zero' },
    { id: 'infinity', at: [622, 222], size: 68, intro: [0.23, 0.31], body: infinity, label: 'Infinity' },
    { id: 'euler', at: [858, 300], size: 6, introSize: 21, intro: [0.5, 0.83], body: typeset(markup.euler), label: 'Euler identity', introOnly: true }
]

const Formulas = ({ loading, settled, stage, active, onSelect }) => formulas.map((f, k) => {
    if (f.introOnly && settled) return null
    const gone = f.introOnly && !loading

    const scale = stage.art.width / ART_W

    const home = {
        left: stage.art.left + f.at[0] * scale,
        top: stage.art.top + f.at[1] * scale,
        fontSize: f.size * scale
    }
    // on squarer screens the infinity sign would otherwise slide under the headline
    if (f.id === 'infinity' && !stage.narrow) home.left = Math.max(home.left, stage.width * 0.044 + 580 * stage.unit)

    const intro = {
        left: stage.width * f.intro[0],
        top: stage.height * f.intro[1],
        fontSize: (f.introSize ?? f.size) * (stage.narrow ? 0.9 : stage.unit * 1.6)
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
                    <span className="mh-float" style={{ animationDelay: `${k * -2.1}s` }} aria-hidden="true">{f.body}</span>
                </button>
            </Motion.div>
        </Motion.div>
    )
})

export default Formulas
