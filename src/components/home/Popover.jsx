import React, { useEffect } from 'react'
import { motion as Motion } from 'framer-motion'
import { X } from 'lucide-react'
import { details } from './details'

const WIDTH = 290

const Popover = ({ id, anchor, stage, onClose }) => {
    useEffect(() => {
        const key = (e) => e.key === 'Escape' && onClose()
        const outside = (e) => !e.target.closest('.mh-popover, .mh-formula, .mh-spot') && onClose()
        window.addEventListener('keydown', key)
        window.addEventListener('pointerdown', outside)
        return () => {
            window.removeEventListener('keydown', key)
            window.removeEventListener('pointerdown', outside)
        }
    }, [onClose])

    const width = Math.min(WIDTH, stage.width - 24)
    const left = Math.min(Math.max(anchor.x - width / 2, 12), stage.width - width - 12)
    const below = anchor.bottom + 220 < stage.height

    return (
        <div className="mh-popover" role="dialog" aria-label={details[id].title} style={{ left, width, ...(below ? { top: anchor.bottom + 12 } : { bottom: stage.height - anchor.top + 12 }) }}>
            <Motion.div initial={{ opacity: 0, y: 12, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }}>
                <button type="button" onClick={onClose} aria-label="Close"><X size={16} /></button>
                <strong>{details[id].title}</strong>
                <p>{details[id].text}</p>
            </Motion.div>
        </div>
    )
}

export default Popover
