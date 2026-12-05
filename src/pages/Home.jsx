import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowDown, ArrowRight, BookOpen, Mouse, Play, Sparkle, Users } from 'lucide-react'
import Scene from '../components/home/Scene'
import { layout } from '../components/home/stage'
import Formulas from '../components/home/Formulas'
import './Home.css'

const INTRO_MS = 3600
const SEEN_KEY = 'mhs-intro-seen'

const introSeen = () => {
    try {
        return sessionStorage.getItem(SEEN_KEY) === '1'
    } catch {
        return false
    }
}

const Home = () => {
    const reduced = useReducedMotion()
    // the loader plays once per browser session
    const [skipped] = useState(() => reduced || introSeen())
    const [loading, setLoading] = useState(!skipped)

    const heroRef = useRef(null)
    const [stage, setStage] = useState(null)
    useLayoutEffect(() => {
        const hero = heroRef.current
        const measure = () => setStage(layout(hero.clientWidth, hero.clientHeight))
        measure()
        const observer = new ResizeObserver(measure)
        observer.observe(hero)
        return () => observer.disconnect()
    }, [])

    // once the formulas have landed, resizing moves them without animation
    const [settled, setSettled] = useState(skipped)
    useEffect(() => {
        if (loading) return
        const timer = window.setTimeout(() => setSettled(true), 1300)
        return () => window.clearTimeout(timer)
    }, [loading])

    const goExplore = () => document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' })

    useEffect(() => {
        if (!loading) return
        document.body.classList.add('mh-loading')
        window.scrollTo(0, 0)
        const timer = window.setTimeout(() => setLoading(false), INTRO_MS)
        return () => {
            window.clearTimeout(timer)
            document.body.classList.remove('mh-loading')
        }
    }, [loading])

    useEffect(() => {
        if (loading) return
        try {
            sessionStorage.setItem(SEEN_KEY, '1')
        } catch {
            // storage unavailable: the intro simply plays again
        }
    }, [loading])

    const reveal = (delay) => ({
        initial: skipped ? false : { opacity: 0, y: 28 },
        animate: loading ? { opacity: 0, y: 28 } : { opacity: 1, y: 0 },
        transition: { delay: loading ? 0 : delay, duration: 0.7, ease: 'easeOut' }
    })

    return (
        <div className="home-page">
            <section className="mh-hero" ref={heroRef} style={{ '--u': `${stage?.unit ?? 1}px` }}>
                {stage && <Scene stage={stage} />}
                {stage && <Formulas loading={loading} settled={settled} stage={stage} />}

                <div className="mh-copy">
                    <Motion.div className="mh-eyebrow" {...reveal(0.3)}>
                        <Sparkle fill="currentColor" />
                        <span>Explore <b>•</b> Prove <b>•</b> Innovate</span>
                        <i />
                    </Motion.div>
                    <h1 className="mh-title">
                        <Motion.span {...reveal(0.45)}>Mathematics</Motion.span>
                        <span className="mh-line">
                            <Motion.em
                                initial={skipped ? false : { clipPath: 'inset(0% 100% 0% 0%)' }}
                                animate={{ clipPath: loading ? 'inset(0% 100% 0% 0%)' : 'inset(0% 0% 0% 0%)' }}
                                transition={{ delay: loading ? 0 : 0.8, duration: 1.1, ease: 'linear' }}
                            >
                                Beyond Numbers
                            </Motion.em>
                            <span className="mh-caret" />
                        </span>
                    </h1>
                    <Motion.p className="mh-lead" {...reveal(0.65)}>
                        A community for curious minds who see <em>beauty</em> in mathematics.
                    </Motion.p>
                    <Motion.div className="mh-actions" {...reveal(0.8)}>
                        <Link to="/about" className="mh-button mh-button-solid">
                            <Play /> Explore Our Club
                        </Link>
                        <button type="button" className="mh-button mh-button-ghost" onClick={goExplore}>
                            Learn More <ArrowDown />
                        </button>
                    </Motion.div>
                </div>

                <Motion.aside className="mh-card" {...reveal(1)}>
                    <div>
                        <Users />
                        <p>Join a community of problem solvers, dreamers and innovators.</p>
                    </div>
                    <strong>MHS</strong>
                    <small>Mathematics Honor Society</small>
                </Motion.aside>

                <Motion.div className="mh-scroll" {...reveal(1.2)}>
                    <button type="button" onClick={goExplore}>
                        <Mouse />
                        Scroll to explore
                        <i />
                    </button>
                </Motion.div>

                <AnimatePresence>
                    {loading && (
                        <Motion.div className="mh-loader" exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4 }}>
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
                            <button type="button" className="mh-skip" onClick={() => setLoading(false)}>Skip intro</button>
                        </Motion.div>
                    )}
                </AnimatePresence>
            </section>

            <section id="explore" className="container mh-explore">
                <Link to="/about" className="mh-tile">
                    <Users size={26} />
                    <h2>The Society</h2>
                    <p>Meet the people behind the Mathematics Honor Society.</p>
                    <span>About us <ArrowRight size={15} /></span>
                </Link>
                <Link to="/resources" className="mh-tile">
                    <BookOpen size={26} />
                    <h2>The Library</h2>
                    <p>Study material to strengthen your engineering mathematics.</p>
                    <span>Browse resources <ArrowRight size={15} /></span>
                </Link>
            </section>
        </div>
    )
}

export default Home
