import React, { useEffect, useRef } from 'react'

const SYMBOLS = ['π', '∑', '∫', '∞', '√', '∂', 'Δ', 'λ', 'θ', '∇']

// a click on empty space throws out a ring of maths symbols that arc through the air and fade
const ClickBursts = () => {
    const ref = useRef(null)

    useEffect(() => {
        const canvas = ref.current
        const host = canvas.parentElement
        const ctx = canvas.getContext('2d')
        if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

        let width = 0
        let height = 0
        let frame = 0
        let bursts = []

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2)
            width = host.clientWidth
            height = host.clientHeight
            canvas.width = width * ratio
            canvas.height = height * ratio
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
        }

        const draw = () => {
            ctx.clearRect(0, 0, width, height)
            bursts = bursts.filter((b) => b.life > 0)
            for (const b of bursts) {
                b.x += b.vx
                b.y += b.vy
                b.vy += 0.07
                b.life -= 0.016
                ctx.fillStyle = `rgba(52, 40, 214, ${Math.max(b.life, 0)})`
                ctx.font = `italic ${b.size}px 'Times New Roman', serif`
                ctx.fillText(b.symbol, b.x, b.y)
            }
            frame = bursts.length ? requestAnimationFrame(draw) : 0
        }

        const burst = (e) => {
            if (e.target.closest('a, button')) return
            const box = canvas.getBoundingClientRect()
            for (let i = 0; i < 12; i++) {
                const angle = (i / 12) * Math.PI * 2
                const speed = 1.5 + Math.random() * 3
                bursts.push({ x: e.clientX - box.left, y: e.clientY - box.top, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2, life: 1, size: 16 + Math.random() * 18, symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)] })
            }
            if (!frame) frame = requestAnimationFrame(draw)
        }

        const sizer = new ResizeObserver(resize)
        sizer.observe(host)
        host.addEventListener('pointerdown', burst)
        return () => {
            cancelAnimationFrame(frame)
            sizer.disconnect()
            host.removeEventListener('pointerdown', burst)
        }
    }, [])

    return <canvas ref={ref} className="mh-bursts" aria-hidden="true" />
}

export default ClickBursts
