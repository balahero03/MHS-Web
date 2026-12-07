import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion as Motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { Play } from 'lucide-react'
import { layout } from '../components/home/stage'
import Formulas from '../components/home/Formulas'
import HeroCountdown from '../components/home/HeroCountdown'
import Popover from '../components/home/Popover'
import ClickBursts from '../components/home/ClickBursts'
import InstitutionalEvents from '../components/InstitutionalEvents'
import { IntroLoader } from '../components/IntroLoader'
import { introSeen, useIntroLock } from '../components/intro'
import './Home.css'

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

    const [popover, setPopover] = useState(null)
    const closePopover = useCallback(() => setPopover(null), [])
    const select = (id) => {
        if (popover?.id === id) return closePopover()
        const hero = heroRef.current.getBoundingClientRect()
        const target = heroRef.current.querySelector(`.mh-formula-${id}`)
        const box = target.getBoundingClientRect()
        setPopover({ id, anchor: { x: box.left - hero.left + box.width / 2, top: box.top - hero.top, bottom: box.bottom - hero.top } })
    }

    const eventsRef = useRef(null)

    const finishIntro = useCallback(() => setLoading(false), [])
    useIntroLock(loading, finishIntro)

    const reveal = (delay) => ({
        initial: skipped ? false : { opacity: 0, y: 28 },
        animate: loading ? { opacity: 0, y: 28 } : { opacity: 1, y: 0 },
        transition: { delay: loading ? 0 : delay, duration: 0.7, ease: 'easeOut' }
    })

    return (
        <div className="home-page">
            <section className="mh-hero" ref={heroRef} onPointerMove={follow} style={{ '--u': `${stage?.unit ?? 1}px` }}>
                {stage && <Formulas loading={loading} settled={settled} stage={stage} active={popover?.id} onSelect={select} />}

                <div className="mh-copy">
                    <Motion.div className="mh-eyebrow" {...reveal(0.3)}>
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
                        <Link to="/society" className="mh-button mh-button-solid">
                            <Play /> Join the club
                        </Link>
                    </Motion.div>
                    <Motion.div className="mh-countdown" {...reveal(0.95)}>
                        <HeroCountdown />
                    </Motion.div>
                </div>

                <ClickBursts />

                {popover && stage && <Popover key={popover.id} {...popover} stage={stage} onClose={closePopover} />}

                <AnimatePresence>
                    {loading && <IntroLoader onSkip={finishIntro} />}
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
