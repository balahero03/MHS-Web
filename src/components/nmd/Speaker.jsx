import React from 'react'
import { motion as Motion } from 'framer-motion'
import { ExternalLink } from 'lucide-react'
import { speaker } from '../../data/symposium'

// The keynote speaker, on a lecture blackboard: a taped-on polaroid, chalk writing, and chalk doodles
// from his own field that draw themselves as the board comes into view. The doodles are decoration only.

// A Halin graph (a tree whose leaves are joined in a cycle): he has counted the spanning trees of these.
const CENTRE = [80, 80]
const HUBS = [[80, 44], [113, 98], [47, 98]]
const LEAVES = Array.from({ length: 9 }, (_, i) => {
    const angle = (-90 - 40 + i * 40) * (Math.PI / 180)
    return [80 + 66 * Math.cos(angle), 80 + 66 * Math.sin(angle)]
})
const pt = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`
const halin = [
    ...HUBS.map((hub) => `M${pt(CENTRE)} L${pt(hub)}`),
    ...LEAVES.map((leaf, i) => `M${pt(HUBS[Math.floor(i / 3)])} L${pt(leaf)}`),
    `M${LEAVES.map(pt).join(' L')} Z`
]

const chalk = (delay) => ({
    initial: { pathLength: 0, opacity: 0 },
    whileInView: { pathLength: 1, opacity: 1 },
    viewport: { once: true, amount: 0.4 },
    transition: { duration: 1.1, delay, ease: 'easeInOut' }
})

const Speaker = React.forwardRef((props, ref) => (
    <section className="nmd-section" ref={ref} aria-labelledby="nmd-speaker">
        <Motion.div className="nmd-board" initial={{ opacity: 0, y: 28 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.6 }}>
            <svg className="nmd-board-halin" viewBox="0 0 160 160" aria-hidden="true">
                {halin.map((d, i) => <Motion.path key={d} d={d} {...chalk(0.4 + i * 0.08)} />)}
                {[CENTRE, ...HUBS, ...LEAVES].map(([x, y], i) => (
                    <Motion.circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.3 + i * 0.05 }} />
                ))}
            </svg>
            <p className="nmd-board-note nmd-board-note-a" aria-hidden="true">&sum; deg(v) = 2|E|</p>
            <p className="nmd-board-note nmd-board-note-b" aria-hidden="true">G = (V, E)</p>
            <p className="nmd-board-note nmd-board-note-c" aria-hidden="true">&chi;(G) &le; &Delta;(G) + 1</p>

            <figure className="nmd-polaroid">
                <span className="nmd-polaroid-tape" aria-hidden="true" />
                <img src={speaker.photo} alt={speaker.name} width="268" height="268" loading="lazy" decoding="async" />
                <figcaption>{speaker.name}</figcaption>
            </figure>

            <div className="nmd-board-text">
                <p className="nmd-board-kicker">Keynote address</p>
                <h2 id="nmd-speaker">{speaker.name}</h2>
                <svg className="nmd-board-underline" viewBox="0 0 300 14" preserveAspectRatio="none" aria-hidden="true">
                    <Motion.path d="M3 9 C60 3 120 12 180 6 S270 4 297 8" {...chalk(0.5)} />
                </svg>
                <p className="nmd-board-role">{speaker.role}, {speaker.place}</p>
                <p className="nmd-board-about">{speaker.about}</p>
                <p className="nmd-board-topics">
                    <span>Topics:</span> {speaker.interests.map((topic, i) => (
                        <React.Fragment key={topic}>{i > 0 && <i aria-hidden="true"> · </i>}<b>{topic}</b></React.Fragment>
                    ))}
                </p>
                <a href={speaker.profile} target="_blank" rel="noopener noreferrer" className="nmd-board-link">Faculty profile <ExternalLink size={13} /></a>
            </div>

            <div className="nmd-board-tray" aria-hidden="true"><span className="nmd-board-chalk" /><span className="nmd-board-chalk nmd-board-chalk-gold" /><span className="nmd-board-duster" /></div>
        </Motion.div>
    </section>
))

Speaker.displayName = 'Speaker'

export default Speaker
