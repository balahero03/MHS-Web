import React, { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion as Motion } from 'framer-motion'
import { Globe, MapPin, ExternalLink } from 'lucide-react'
import './index.css'

import GlobalBackground from './components/GlobalBackground'
import Logo from './components/Logo'
import ScrollToTop from './components/ScrollToTop'
import CoordinateCursor from './components/CoordinateCursor'

import Home from './pages/Home'
import Society from './pages/Society'
import Blogs from './pages/Blogs'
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
  const currentLabel = location.pathname === '/'
    ? 'Archive'
    : (location.pathname === '/about' ? 'Society' : 'Library')

  return (
    <div className="app">
      <ScrollToTop />
      <GlobalBackground />
      <CoordinateCursor />

      {/* ── Header ──────────────────────────────────────────────── */}
      <header>
        <div className="container nav-container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <Link to="/" style={{ textDecoration: 'none' }} onClick={close}>
            <Logo minimized={true} />
          </Link>

          {/* Desktop navigation */}
          <nav className="desktop-nav">
            <ul className="nav-links">
              <NavLink to="/" label="Archive" />
              <NavLink to="/about" label="Society" />
              <NavLink to="/resources" label="Library" />
            </ul>
          </nav>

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
                { to: "/", label: "Archive", color: "var(--math-blue)", icon: <Globe size={14} /> },
                { to: "/about", label: "Society", color: "var(--math-green)", icon: <MapPin size={14} /> },
                { to: "/resources", label: "Library", color: "var(--math-purple)", icon: <ExternalLink size={14} /> }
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
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<Society />} />
            <Route path="/blogs" element={<Blogs />} />
            <Route path="/resources" element={<Resources />} />
          </Routes>
        </AnimatePresence>
      </main>

      {/* ── Footer ───────────────────────────────────────────────── */}
      {location.pathname !== '/about' && (
        <footer className="main-footer">
          <div className="container footer-content-container">
            <ul className="nav-links" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
              <li><Link to="/">Archive</Link></li>
              <li><Link to="/about">Society</Link></li>
              <li><Link to="/resources">Library</Link></li>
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
