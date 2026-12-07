import React, { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion as Motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import './NotFound.css'

// any address the site does not know
const NotFound = () => {
    const { pathname } = useLocation()

    useEffect(() => {
        const title = document.title
        document.title = 'Page not found · MHS'
        const tag = document.createElement('meta')
        tag.name = 'robots'
        tag.content = 'noindex'
        document.head.append(tag)
        return () => {
            document.title = title
            tag.remove()
        }
    }, [])

    return (
        <div className="container nf">
            <Motion.div className="nf-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                <p className="nf-code">404</p>
                <p className="nf-math"><i>f</i>(<span>{pathname}</span>) is undefined</p>
                <h1>This page is outside our domain.</h1>
                <p className="nf-lead">The address may be mistyped, or the page has moved.</p>
                <div className="nf-actions">
                    <Link to="/" className="nf-btn nf-btn-solid"><ArrowLeft size={16} /> Back to home</Link>
                    <Link to="/nmd26" className="nf-btn">National Mathematics Day 2026</Link>
                </div>
            </Motion.div>
        </div>
    )
}

export default NotFound
