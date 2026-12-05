import React from 'react'
import { Link } from 'react-router-dom'
import { motion as Motion } from 'framer-motion'
import { ArrowRight, BookOpen, Calendar, Compass, Lightbulb, PenTool, Users } from 'lucide-react'
import Lab from './Lab'
import './Sections.css'

const equations = ['e^{iπ} + 1 = 0', '∇ × E = −∂B/∂t', 'a² + b² = c²', 'F(ω) = ∫ f(t) e^{−iωt} dt', 'V − E + F = 2', 'Av = λv', 'P(A|B) = P(B|A)P(A) / P(B)', 'φ = (1 + √5) / 2']
    .map((e) => e.replace(/\^\{(.+?)\}/g, '^($1)'))

const pillars = [
    { icon: Compass, title: 'Explore', text: 'Follow your curiosity beyond the syllabus, from number theory to signals.' },
    { icon: PenTool, title: 'Prove', text: 'Build arguments that hold up, and learn why a result is true.' },
    { icon: Lightbulb, title: 'Innovate', text: 'Put mathematics to work on problems in engineering and science.' }
]

const links = [
    { to: '/about', icon: Users, title: 'The Society', text: 'Meet the people behind the Mathematics Honor Society.', action: 'About us' },
    { to: '/events', icon: Calendar, title: 'Events', text: 'Workshops, guest lectures and classes.', action: 'See events' },
    { to: '/resources', icon: BookOpen, title: 'The Library', text: 'Study material to strengthen your engineering mathematics.', action: 'Browse resources' }
]

const rise = (delay = 0) => ({
    initial: { opacity: 0, y: 50 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.2 },
    transition: { duration: 0.7, delay, ease: [0.2, 0.7, 0.2, 1] }
})

// cards lean towards the pointer and catch a highlight where it is
const tilt = {
    onPointerMove: (e) => {
        if (e.pointerType !== 'mouse') return
        const el = e.currentTarget
        const box = el.getBoundingClientRect()
        const x = (e.clientX - box.left) / box.width
        const y = (e.clientY - box.top) / box.height
        el.style.setProperty('--rx', `${(0.5 - y) * 10}deg`)
        el.style.setProperty('--ry', `${(x - 0.5) * 10}deg`)
        el.style.setProperty('--mx', `${x * 100}%`)
        el.style.setProperty('--my', `${y * 100}%`)
    },
    onPointerLeave: (e) => {
        e.currentTarget.style.setProperty('--rx', '0deg')
        e.currentTarget.style.setProperty('--ry', '0deg')
    }
}

const Heading = ({ eyebrow, children }) => (
    <Motion.div className="sec-heading" {...rise()}>
        <span>{eyebrow}</span>
        <h2>{children}</h2>
    </Motion.div>
)

const Sections = () => (
    <>
        <div className="marquee" aria-hidden="true">
            <div>
                {[...equations, ...equations].map((e, i) => <span key={i}>{e}</span>)}
            </div>
        </div>

        <section id="explore" className="sec container">
            <Heading eyebrow="What we are about">Explore. Prove. <em>Innovate.</em></Heading>
            <div className="sec-grid">
                {pillars.map(({ icon: Icon, title, text }, i) => (
                    <Motion.div key={title} {...rise(i * 0.15)}>
                        <div className="tilt-card" {...tilt}>
                            <div className="tilt-icon"><Icon size={26} /></div>
                            <h3>{title}</h3>
                            <p>{text}</p>
                        </div>
                    </Motion.div>
                ))}
            </div>
        </section>

        <section className="sec sec-lab">
            <div className="container">
                <Heading eyebrow="Interactive lab">See the mathematics <em>move.</em></Heading>
                <Motion.div {...rise(0.1)}>
                    <Lab />
                </Motion.div>
            </div>
        </section>

        <section className="sec container">
            <Heading eyebrow="Keep going">Where to <em>next?</em></Heading>
            <div className="sec-grid">
                {links.map(({ to, icon: Icon, title, text, action }, i) => (
                    <Motion.div key={to} {...rise(i * 0.15)}>
                        <Link to={to} className="tilt-card" {...tilt}>
                            <div className="tilt-icon"><Icon size={26} /></div>
                            <h3>{title}</h3>
                            <p>{text}</p>
                            <span className="tilt-action">{action} <ArrowRight size={16} /></span>
                        </Link>
                    </Motion.div>
                ))}
            </div>
        </section>

        <section className="sec container">
            <Motion.div className="cta" {...rise()}>
                <h2>Curious? Come and join us.</h2>
                <p>A community for curious minds who see beauty in mathematics.</p>
                <a href="mailto:mhs@ssn.edu.in">Join the Club <ArrowRight size={17} /></a>
            </Motion.div>
        </section>
    </>
)

export default Sections
