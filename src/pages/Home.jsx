import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { ArrowDown, Play, Sparkle, Users } from 'lucide-react'
import Scene from '../components/home/Scene'
import { layout } from '../components/home/stage'
import Formulas from '../components/home/Formulas'
import Hotspots from '../components/home/Hotspots'
import Particles from '../components/home/Particles'
import Popover from '../components/home/Popover'
import InstitutionalEvents from '../components/InstitutionalEvents'
import { ART_W, spots } from '../components/home/stage'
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

    // pointer parallax: layers read --px and --py (−0.5 … 0.5)
    const follow = (e) => {
        if (reduced || e.pointerType !== 'mouse') return
        const box = e.currentTarget.getBoundingClientRect()
        e.currentTarget.style.setProperty('--px', ((e.clientX - box.left) / box.width - 0.5).toFixed(3))
        e.currentTarget.style.setProperty('--py', ((e.clientY - box.top) / box.height - 0.5).toFixed(3))
    }

    const navigate = useNavigate()
    const [entering, setEntering] = useState(false)
    useEffect(() => {
        if (!entering) return
        const timer = window.setTimeout(() => navigate('/about'), 900)
        return () => window.clearTimeout(timer)
    }, [entering, navigate])

    const enterPortal = (e) => {
        // leave "open in new tab" clicks to the browser
        if (e && (e.metaKey || e.ctrlKey || e.shiftKey)) return
        e?.preventDefault()
        if (reduced) navigate('/about')
        else setEntering(true)
    }

    const [popover, setPopover] = useState(null)
    const closePopover = useCallback(() => setPopover(null), [])
    const select = (id) => {
        if (id === 'portal') return enterPortal()
        if (popover?.id === id) return closePopover()
        const hero = heroRef.current.getBoundingClientRect()
        const target = heroRef.current.querySelector(id === 'pi' ? '.mh-spot-pi' : `.mh-formula-${id}`)
        const box = target.getBoundingClientRect()
        setPopover({ id, anchor: { x: box.left - hero.left + box.width / 2, top: box.top - hero.top, bottom: box.bottom - hero.top } })
    }

    const eventsRef = useRef(null)
    const explore = () => {
        closePopover()
        eventsRef.current.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' })
    }

    // the doorway, in pixels, so the zoom heads straight into it
    const door = stage && {
        transformOrigin: `${stage.art.left + (spots.portal.box[0] + 90) * stage.art.width / ART_W}px ${stage.art.top + 330 * stage.art.width / ART_W}px`
    }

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
            <section className={`mh-hero${entering ? ' mh-entering' : ''}`} ref={heroRef} onPointerMove={follow} style={{ '--u': `${stage?.unit ?? 1}px` }}>
                <div className="mh-world" style={door || undefined}>
                    <div className="mh-layer">
                        {stage && <Scene stage={stage} />}
                        <Particles />
                        {stage && !loading && <Hotspots stage={stage} active={popover?.id} onSelect={select} />}
                        {stage && <Formulas loading={loading} settled={settled} stage={stage} active={popover?.id} onSelect={select} />}
                    </div>
                </div>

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
                        <Link to="/about" onClick={enterPortal} className="mh-button mh-button-solid">
                            <Play /> Explore Our Club
                        </Link>
                        <button type="button" onClick={explore} className="mh-button mh-button-ghost">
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
                    <button type="button" onClick={explore}>
                        <span className="mh-mouse" aria-hidden="true" />
                        Scroll to explore
                        <span className="mh-trail" aria-hidden="true" />
                    </button>
                </Motion.div>

                {popover && stage && <Popover key={popover.id} {...popover} stage={stage} onClose={closePopover} />}
                <div className="mh-flash" aria-hidden="true" />

                <AnimatePresence>
                    {loading && (
                        <Motion.div className="mh-loader" exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4 }}>
                            <svg className="mh-loader-orbits" viewBox="-200 -200 400 400" aria-hidden="true">
                                {[[182, 66, -18], [150, 150, 0], [182, 66, 42]].map(([rx, ry, angle], k) => (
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
                            <button type="button" className="mh-skip" onClick={() => setLoading(false)}>Skip intro</button>
                        </Motion.div>
                    )}
                </AnimatePresence>
            </section>

            <div className="mh-events" ref={eventsRef}>
                <Motion.div
                    initial={reduced ? false : { opacity: 0, y: 60 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                >
                    <InstitutionalEvents />
                </Motion.div>
            </div>
        </div>
    )
}

export default Home
