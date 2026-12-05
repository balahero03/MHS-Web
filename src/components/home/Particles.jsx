import React, { useEffect, useRef } from 'react'

const SYMBOLS = ['π', '∑', '∫', '∞', '√', '∂', 'Δ', 'λ', 'θ', '∇']
const REACH = 150

// drifting points that link up around the pointer; a click throws out symbols
const Particles = () => {
    const ref = useRef(null)

    useEffect(() => {
        const canvas = ref.current
        const host = canvas.parentElement
        const ctx = canvas.getContext('2d')
        if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

        let width = 0
        let height = 0
        let frame = 0
        let visible = true
        let points = []
        let bursts = []
        const pointer = { x: -999, y: -999 }

        const resize = () => {
            const ratio = Math.min(window.devicePixelRatio || 1, 2)
            width = host.clientWidth
            height = host.clientHeight
            canvas.width = width * ratio
            canvas.height = height * ratio
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
            points = Array.from({ length: Math.round(Math.min(90, width / 18)) }, () => ({
                x: Math.random() * width,
                y: Math.random() * height,
                vx: (Math.random() - 0.5) * 0.25,
                vy: -0.08 - Math.random() * 0.25,
                r: 0.8 + Math.random() * 1.8
            }))
        }

        const draw = () => {
            ctx.clearRect(0, 0, width, height)
            const near = []
            for (const p of points) {
                p.x = (p.x + p.vx + width) % width
                p.y = (p.y + p.vy + height) % height
                ctx.fillStyle = 'rgba(66, 82, 230, 0.55)'
                ctx.beginPath()
                ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
                ctx.fill()
                const d = Math.hypot(p.x - pointer.x, p.y - pointer.y)
                if (d < REACH) near.push([p, d])
            }
            near.forEach(([p, d], i) => {
                const strength = 1 - d / REACH
                ctx.strokeStyle = `rgba(66, 82, 230, ${strength * 0.7})`
                ctx.beginPath()
                ctx.moveTo(pointer.x, pointer.y)
                ctx.lineTo(p.x, p.y)
                if (near[i + 1]) ctx.lineTo(near[i + 1][0].x, near[i + 1][0].y)
                ctx.stroke()
            })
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
            frame = visible ? requestAnimationFrame(draw) : 0
        }

        const locate = (e) => {
            const box = canvas.getBoundingClientRect()
            pointer.x = e.clientX - box.left
            pointer.y = e.clientY - box.top
        }
        const leave = () => { pointer.x = pointer.y = -999 }
        const burst = (e) => {
            if (e.target.closest('a, button')) return
            locate(e)
            for (let i = 0; i < 12; i++) {
                const angle = (i / 12) * Math.PI * 2
                const speed = 1.5 + Math.random() * 3
                bursts.push({ x: pointer.x, y: pointer.y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 2, life: 1, size: 16 + Math.random() * 18, symbol: SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)] })
            }
        }

        // stop drawing once the hero is scrolled away
        const watcher = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            if (visible && !frame) frame = requestAnimationFrame(draw)
        })
        const sizer = new ResizeObserver(resize)
        sizer.observe(host)
        watcher.observe(host)
        host.addEventListener('pointermove', locate)
        host.addEventListener('pointerleave', leave)
        host.addEventListener('pointerdown', burst)

        return () => {
            cancelAnimationFrame(frame)
            sizer.disconnect()
            watcher.disconnect()
            host.removeEventListener('pointermove', locate)
            host.removeEventListener('pointerleave', leave)
            host.removeEventListener('pointerdown', burst)
        }
    }, [])

    return <canvas ref={ref} className="mh-particles" aria-hidden="true" />
}

export default Particles
