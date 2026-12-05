import React from 'react'
import { motion as Motion } from 'framer-motion'
import { ART_W } from './stage'

// box = [x, y, w, h] on the design · intro = centre while loading, as a fraction of the screen
const formulas = [
    { id: 'gauss', box: [639, 107, 180, 80], intro: [0.5, 0.17], label: 'Integral of e to the minus x squared equals root pi' },
    { id: 'basel', box: [1082, 325, 135, 81], intro: [0.77, 0.68], label: 'Sum of one over n squared equals pi squared over six' },
    { id: 'derivative', box: [581, 348, 124, 49], intro: [0.23, 0.68], label: 'Derivative of sine x equals cosine x' },
    { id: 'laplace', box: [1121, 162, 90, 41], intro: [0.78, 0.31], label: 'Laplacian of phi equals zero' },
    { id: 'infinity', box: [581, 193, 84, 56], intro: [0.23, 0.31], label: 'Infinity' }
]

const Formulas = ({ loading, settled, stage, active, onSelect }) => formulas.map((f, k) => {
    const [x, y, w, h] = f.box
    const scale = stage.art.width / ART_W

    const home = { left: stage.art.left + x * scale, top: stage.art.top + y * scale, width: w * scale }
    // on squarer screens the infinity sign would otherwise slide under the headline
    if (f.id === 'infinity' && !stage.narrow) home.left = Math.max(home.left, stage.width * 0.044 + 540 * stage.unit)

    const introScale = stage.narrow ? 0.85 : stage.unit * 1.5
    const intro = {
        left: stage.width * f.intro[0] - (w * introScale) / 2,
        top: stage.height * f.intro[1] - (h * introScale) / 2,
        width: w * introScale
    }
    const delay = 0.2 + k * 0.35

    return (
        <Motion.div
            key={f.id}
            className={`mh-formula mh-formula-${f.id}`}
            initial={settled ? false : { ...intro, opacity: 0 }}
            animate={{ ...(loading ? intro : home), opacity: 1 }}
            transition={settled ? { duration: 0 } : {
                default: { duration: 1.2, ease: [0.65, 0, 0.35, 1] },
                opacity: { delay: loading ? delay : 0, duration: 0.3 }
            }}
        >
            {/* wipes in left to right, as if being written */}
            <Motion.div
                // the generous negative insets leave room for the hover glow
                initial={settled ? false : { clipPath: 'inset(-60% 100% -60% -40%)' }}
                animate={{ clipPath: 'inset(-60% -40% -60% -40%)' }}
                transition={{ delay, duration: 0.9, ease: 'easeInOut' }}
            >
                <button type="button" onClick={() => onSelect(f.id)} aria-label={`${f.label}: show explanation`} aria-expanded={active === f.id}>
                    <img className="mh-float" src={`/images/home/${f.id}.webp`} alt="" style={{ animationDelay: `${k * -1.3}s` }} />
                </button>
            </Motion.div>
        </Motion.div>
    )
})

export default Formulas
