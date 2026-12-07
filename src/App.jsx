import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion as Motion } from 'framer-motion'
import { Mail, Globe, MapPin, ExternalLink, ArrowRight, Sparkles } from 'lucide-react'
import './index.css'

import GlobalBackground from './components/GlobalBackground'
import Logo from './components/Logo'
import ScrollToTop from './components/ScrollToTop'
import CoordinateCursor from './components/CoordinateCursor'

import Home from './pages/Home'
import Society from './pages/Society'
import Resources from './pages/Resources'
import NMD from './pages/NMD'
import NMDRegister from './pages/NMDRegister'
import NMDAdmin from './pages/NMDAdmin'
import NMDEventAdmin from './pages/NMDEventAdmin'
import NotFound from './pages/NotFound'
import ErrorBoundary from './components/ErrorBoundary'
import { IntroGate } from './components/IntroLoader'

const NavLink = ({ to, label, onClick }) => {
  const location = useLocation()
  return (
    <li>
      <Link to={to} onClick={onClick} className={location.pathname === to || (to !== '/' && location.pathname.startsWith(`${to}/`)) ? 'active' : ''}>{label}</Link>
    </li>
  )
}

// Inner app — must be inside Router to use useLocation
function AppInner() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  // Close mobile nav on route change
  useEffect(() => {
    const resetTimer = window.setTimeout(() => {
      setMenuOpen(false)
    }, 0)

    return () => window.clearTimeout(resetTimer)
  }, [location])
  // Prevent body scroll when menu open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const close = () => setMenuOpen(false)
  const isHome = location.pathname === '/'
  const currentLabel = isHome
    ? 'Home'
    : ({ '/society': 'Society', '/resources': 'Resources', '/nmd26': "NMD'26", '/nmd26/register': "NMD'26" }[location.pathname] ?? 'Menu')

  return (
    <div className="app">
      <ScrollToTop />
      <GlobalBackground />
      <CoordinateCursor />

      {/* ── Header ──────────────────────────────────────────────── */}
      <header className={isHome ? 'header-home' : ''}>
        <div className="container nav-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <Link to="/" style={{ textDecoration: 'none' }} onClick={close}>
            <span className="brand">
              <Logo />
              <span className="brand-name">Mathematics<br />Honor Society</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav className="desktop-nav">
            <ul className="nav-links">
              <NavLink to="/" label="Home" />
              <NavLink to="/society" label="Society" />
              <NavLink to="/resources" label="Resources" />
              <NavLink to="/nmd26" label="NMD’26" />
            </ul>
          </nav>

          <Link to="/society" className="join-button" onClick={close}>
            Contact us <Mail size={15} />
          </Link>

          {/* Unified Mobile Menu Button (Pill Layout) */}
          <button
            className="mobile-unified-nav-btn mobile-only"
            onClick={() => setMenuOpen(o => !o)}
            style={{ 
              background: 'var(--primary)', 
              color: '#ffffff',
              padding: '0 18px',
              height: '42px', /* Fixed medium height */
              borderRadius: '100px',
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: '12px',
              border: 'none',
              cursor: 'pointer',
              boxShadow: '0 8px 16px rgba(17, 85, 204, 0.2)',
              transition: 'all 0.3s ease'
            }}
          >
            {/* Left side: Current Page Label */}
            <span style={{ 
              fontSize: '0.75rem', 
              fontWeight: '800', 
              textTransform: 'uppercase', 
              letterSpacing: '1px',
              borderRight: '1px solid rgba(255, 255, 255, 0.3)',
              paddingRight: '12px',
              display: 'flex',
              alignItems: 'center',
              height: '100%'
            }}>
              {currentLabel}
            </span>

            {/* Right side: 3-Bar Menu */}
            <div className={`hamburger-btn${menuOpen ? ' open' : ''}`} style={{ 
              display: 'flex', 
              flexDirection: 'column',
              justifyContent: 'center',
              width: '18px', 
              height: '18px', /* Scaled to fit */
              margin: 0,
              padding: 0
            }}>
              <span className="hamburger-bar" style={{ background: '#ffffff', width: '100%', height: '2px', margin: '2px 0', transition: 'all 0.3s ease' }} />
              <span className="hamburger-bar" style={{ background: '#ffffff', width: '100%', height: '2px', margin: '2px 0', transition: 'all 0.3s ease' }} />
              <span className="hamburger-bar" style={{ background: '#ffffff', width: '100%', height: '2px', margin: '2px 0', transition: 'all 0.3s ease' }} />
            </div>
          </button>
        </div>
      </header>

      {/* Mobile nav dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <Motion.div
            className="mobile-nav-dropdown"
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <ul className="dropdown-list">
              {[
                { to: "/", label: "Home", color: "var(--math-blue)", icon: <Globe size={14} /> },
                { to: "/society", label: "Society", color: "var(--math-green)", icon: <MapPin size={14} /> },
                { to: "/resources", label: "Resources", color: "var(--math-purple)", icon: <ExternalLink size={14} /> },
                { to: "/nmd26", label: "NMD'26", color: "#d99a06", icon: <Sparkles size={14} /> }
              ].map((item) => (
                <li key={item.to}>
                  <Link to={item.to} onClick={close} className={`dropdown-item ${location.pathname === item.to ? 'active' : ''}`}>
                    <div className="dropdown-circle" style={{ background: item.color }}>
                      {item.icon}
                    </div>
                    <span className="dropdown-label">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Motion.div>
        )}
      </AnimatePresence>

      {/* ── Main Content ─────────────────────────────────────────── */}
      <main>
        <Motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
          <ErrorBoundary key={location.pathname}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/society" element={<Society />} />
              {/* the page used to live at /about */}
              <Route path="/about" element={<Navigate to="/society" replace />} />
              {/* the events now live on the home page */}
              <Route path="/events" element={<Navigate to="/" replace />} />
              <Route path="/resources" element={<Resources />} />
              <Route path="/nmd26" element={<IntroGate><NMD /></IntroGate>} />
              <Route path="/nmd26/register" element={<IntroGate><NMDRegister /></IntroGate>} />
              <Route path="/nmd26/admin" element={<NMDAdmin />} />
              <Route path="/nmd26/admin/:event" element={<NMDEventAdmin />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ErrorBoundary>
        </Motion.div>
      </main>

      {/* ── Footer ───────────────────────────────────────────────── */}
      {(
        <footer className="main-footer">
          <div className="container footer-content-container">
            <ul className="nav-links" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/society">Society</Link></li>
              <li><Link to="/resources">Resources</Link></li>
              <li><Link to="/nmd26">NMD&rsquo;26</Link></li>
            </ul>
          </div>

          <div className="footer-copyright-bar">
            <div className="container footer-bottom" style={{ justifyContent: 'center' }}>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem', letterSpacing: '2px', fontWeight: '700' }}>
                © 2026 MATHEMATICS HONOR SOCIETY · SSNCE
              </p>
            </div>
          </div>
        </footer>
      )}
    </div>
  )
}

function App() {
  return (
    <Router>
      <MotionConfig reducedMotion="user">
      <AppInner />
    </MotionConfig>
    </Router>
  )
}

export default App
