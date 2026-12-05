import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { Globe, MapPin, ExternalLink, ArrowRight, Calendar } from 'lucide-react'
import './index.css'

import GlobalBackground from './components/GlobalBackground'
import Logo from './components/Logo'
import ScrollToTop from './components/ScrollToTop'
import CoordinateCursor from './components/CoordinateCursor'

import Home from './pages/Home'
import Society from './pages/Society'
import Blogs from './pages/Blogs'
import Events from './pages/Events'
import Resources from './pages/Resources'

const NavLink = ({ to, label, onClick }) => {
  const location = useLocation()
  return (
    <li>
      <Link to={to} onClick={onClick} className={location.pathname === to ? 'active' : ''}>{label}</Link>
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
    : ({ '/about': 'About', '/events': 'Events' }[location.pathname] ?? 'Resources')

  return (
    <div className="app">
      <ScrollToTop />
      {!isHome && <GlobalBackground />}
      {!isHome && <CoordinateCursor />}

      {/* ── Header ──────────────────────────────────────────────── */}
      <header className={isHome ? 'header-home' : ''}>
        <div className="container nav-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <Link to="/" style={{ textDecoration: 'none' }} onClick={close}>
            <span className="brand">
              <Logo minimized={true} />
              <span className="brand-name">Mathematics<br />Honor Society</span>
            </span>
          </Link>

          {/* Desktop navigation */}
          <nav className="desktop-nav">
            <ul className="nav-links">
              <NavLink to="/" label="Home" />
              <NavLink to="/about" label="About" />
              <NavLink to="/events" label="Events" />
              <NavLink to="/resources" label="Resources" />
              <li><a href="mailto:mhs@ssn.edu.in">Join</a></li>
            </ul>
          </nav>

          <a href="mailto:mhs@ssn.edu.in" className="join-button">
            Join the Club <ArrowRight size={15} />
          </a>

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
                { to: "/about", label: "About", color: "var(--math-green)", icon: <MapPin size={14} /> },
                { to: "/events", label: "Events", color: "var(--math-orange)", icon: <Calendar size={14} /> },
                { to: "/resources", label: "Resources", color: "var(--math-purple)", icon: <ExternalLink size={14} /> }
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
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<Society />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/events" element={<Events />} />
            <Route path="/resources" element={<Resources />} />
          </Routes>
        </Motion.div>
      </main>

      {/* ── Footer ───────────────────────────────────────────────── */}
      {!isHome && location.pathname !== '/about' && (
        <footer className="main-footer">
          <div className="container footer-content-container">
            <ul className="nav-links" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/events">Events</Link></li>
              <li><Link to="/resources">Resources</Link></li>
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
      <AppInner />
    </Router>
  )
}

export default App
