import { useEffect, useRef } from 'react'
import { ART_W } from './stage'

export const W = ART_W * 2 // scene coordinates: the design at double size
export const H = 1430

// A sharp, animated canvas. `create(canvas)` sets up a painter, which is then called every frame with
// the time, a smoothed pointer (scene coordinates) and the part of the scene the canvas covers.
export const useCanvas = (create) => {
    const ref = useRef(null)

    useEffect(() => {
        const canvas = ref.current
        let painter = create(canvas)
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const target = { x: 0, y: 0, inside: false }
        const pointer = { x: -9999, y: -9999, strength: 0 }
        const view = { x: 0, y: 0, w: W, h: H, ratio: 1 }
        let frame = 0
        let visible = true
        let time = 0
        let last = 0

        const paint = () => painter?.paint(time, pointer, view)

        const loop = (now) => {
            // a long gap (hidden tab) must not make the scene jump
            const dt = last ? Math.min((now - last) / 1000, 0.05) : 0
            last = now
            time += dt
            // the scene trails gently behind the pointer instead of snapping to it
            const follow = 1 - Math.exp(-dt * 2.2)
            pointer.x += (target.x - pointer.x) * follow
            pointer.y += (target.y - pointer.y) * follow
            pointer.strength += ((target.inside ? 1 : 0) - pointer.strength) * (1 - Math.exp(-dt * 1.4))
            paint()
            frame = visible && !still ? requestAnimationFrame(loop) : 0
        }

        const resize = () => {
            const parent = canvas.parentElement
            const unitX = W / parent.clientWidth
            const unitY = H / parent.clientHeight
            view.ratio = Math.min(window.devicePixelRatio || 1, 2)
            view.x = canvas.offsetLeft * unitX || 0
            view.y = canvas.offsetTop * unitY || 0
            view.w = canvas.clientWidth * unitX
            view.h = canvas.clientHeight * unitY
            canvas.width = Math.round(canvas.clientWidth * view.ratio)
            canvas.height = Math.round(canvas.clientHeight * view.ratio)
            paint()
        }
        const move = (e) => {
            const box = canvas.getBoundingClientRect()
            target.x = view.x + ((e.clientX - box.left) / box.width) * view.w
            target.y = view.y + ((e.clientY - box.top) / box.height) * view.h
            // arriving from outside: start the swell where the pointer is
            if (pointer.strength < 0.02) Object.assign(pointer, { x: target.x, y: target.y })
            target.inside = true
        }
        const leave = (e) => { if (!e.relatedTarget) target.inside = false }
        const restore = () => {
            painter = create(canvas)
            paint()
        }
        const lose = (e) => e.preventDefault()

        const sizer = new ResizeObserver(resize)
        const watcher = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting
            if (visible && !frame) {
                last = 0
                frame = requestAnimationFrame(loop)
            }
        })
        sizer.observe(canvas)
        watcher.observe(canvas)
        window.addEventListener('pointermove', move)
        window.addEventListener('pointerout', leave)
        canvas.addEventListener('webglcontextlost', lose)
        canvas.addEventListener('webglcontextrestored', restore)

        return () => {
            cancelAnimationFrame(frame)
            sizer.disconnect()
            watcher.disconnect()
            window.removeEventListener('pointermove', move)
            window.removeEventListener('pointerout', leave)
            canvas.removeEventListener('webglcontextlost', lose)
            canvas.removeEventListener('webglcontextrestored', restore)
            painter?.dispose?.()
        }
    }, [create])

    return ref
}
