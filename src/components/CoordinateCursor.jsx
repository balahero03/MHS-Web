import React, { useState, useEffect } from 'react'
import { motion as Motion } from 'framer-motion'

const CoordinateCursor = () => {
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 })
    const [isHovering, setIsHovering] = useState(false)
    const [isTouch] = useState(() => (typeof window !== 'undefined' ? window.matchMedia('(pointer: coarse)').matches : true))

    useEffect(() => {
        const handleMouseMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY })
        }

        const handleMouseEnter = (e) => {
            if (e.target.tagName === 'A' || e.target.tagName === 'BUTTON') {
                setIsHovering(true)
            } else {
                setIsHovering(false)
            }
        }

        window.addEventListener('mousemove', handleMouseMove)
        document.addEventListener('mouseover', handleMouseEnter)

        return () => {
            window.removeEventListener('mousemove', handleMouseMove)
            document.removeEventListener('mouseover', handleMouseEnter)
        }
    }, [])

    // nothing to show until the pointer has actually moved
    if (isTouch || (mousePos.x === 0 && mousePos.y === 0)) return null


    return (
        <div className="coordinate-cursor-container" style={{ pointerEvents: 'none', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 9999 }}>
            {/* Crosshair Vertical */}
            <Motion.div
                className="cursor-crosshair cursor-v"
                animate={{ x: mousePos.x }}
                style={{ position: 'fixed', top: 0, width: '1px', height: '100%', background: 'var(--secondary)', opacity: 0.1 }}
            />
            {/* Crosshair Horizontal */}
            <Motion.div
                className="cursor-crosshair cursor-h"
                animate={{ y: mousePos.y }}
                style={{ position: 'fixed', left: 0, height: '1px', width: '100%', background: 'var(--secondary)', opacity: 0.1 }}
            />

            {/* Cursor Point */}
            <Motion.div
                className="cursor-point"
                animate={{ x: mousePos.x - 4, y: mousePos.y - 4, scale: isHovering ? 2 : 1 }}
                style={{ position: 'fixed', width: '8px', height: '8px', borderRadius: '50%', background: 'var(--secondary)', boxShadow: '0 0 15px var(--secondary)' }}
            />

            {/* Coordinates Display */}
            <Motion.div
                className="cursor-coords"
                animate={{ x: mousePos.x + 18, y: mousePos.y + 18 }}
                transition={{ type: 'spring', stiffness: 700, damping: 45 }}
                style={{ position: 'fixed', fontFamily: 'var(--font-mono)', fontSize: '0.72rem', fontWeight: 600, letterSpacing: '0.02em', color: '#0b1a52', background: '#ffffff', padding: '5px 10px', borderRadius: '8px', border: '1px solid #c9d2f0', boxShadow: '0 6px 18px rgba(11, 26, 82, 0.14)' }}
            >
                x {mousePos.x} · y {mousePos.y}
            </Motion.div>
        </div>
    )
}

export default CoordinateCursor
