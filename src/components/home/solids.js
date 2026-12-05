// real 3D shapes, projected onto the canvas: the glass cube and the drifting rocks
const rotate = ([x, y, z], ax, ay, az) => {
    let c = Math.cos(ax), s = Math.sin(ax);
    [y, z] = [y * c - z * s, y * s + z * c]
    c = Math.cos(ay); s = Math.sin(ay);
    [x, z] = [x * c + z * s, -x * s + z * c]
    c = Math.cos(az); s = Math.sin(az)
    return [x * c - y * s, x * s + y * c, z]
}

const project = (p, [cx, cy], size) => {
    const k = 4.5 / (4.5 - p[2])
    return [cx + p[0] * size * k, cy + p[1] * size * k]
}

const path = (ctx, points) => {
    ctx.beginPath()
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
    ctx.closePath()
}

const corners = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z])))
const faces = [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]

const phi = (1 + Math.sqrt(5)) / 2
const gems = [[-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0], [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi], [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]]
    .map((v) => v.map((n) => n / Math.hypot(1, phi)))
const gemFaces = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]]

const rocks = [[498, 1020, 23], [1428, 625, 15], [1988, 207, 15], [2495, 665, 22], [965, 1000, 7]]
const CUBE = [1793, 235]

export const createSolids = (canvas) => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    let spin = 0
    let last = 0
    const paint = (t, pointer, view) => {
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        const scale = canvas.width / view.w
        ctx.setTransform(scale, 0, 0, scale, -view.x * scale, -view.y * scale)
        // the cube turns a little faster when the pointer comes close
        const close = pointer.strength * Math.max(0, 1 - Math.hypot(pointer.x - CUBE[0], pointer.y - CUBE[1]) / 330)
        spin += Math.min(t - last, 0.1) * (0.14 + close * 0.6)
        last = t

        const centre = [CUBE[0], CUBE[1] + Math.sin(t * 0.45) * 11]
        const turned = corners.map((v) => rotate(v, 0.55 + Math.sin(spin * 0.6) * 0.25, 0.7 + spin, 0.28))
        const flat = turned.map((v) => project(v, centre, 62))
        faces
            .map((f) => ({ f, depth: f.reduce((sum, i) => sum + turned[i][2], 0) / 4 }))
            .sort((a, b) => a.depth - b.depth)
            .forEach(({ f, depth }) => {
                const points = f.map((i) => flat[i])
                const glass = ctx.createLinearGradient(...points[0], ...points[2])
                glass.addColorStop(0, `rgba(255,255,255,${0.38 + depth * 0.14})`)
                glass.addColorStop(1, 'rgba(140,156,250,0.10)')
                path(ctx, points)
                ctx.fillStyle = glass
                ctx.fill()
                ctx.setLineDash(depth < 0 ? [10, 7] : [])
                ctx.lineWidth = depth < 0 ? 1.6 : 2.6
                ctx.strokeStyle = depth < 0 ? 'rgba(86,104,224,0.65)' : 'rgba(74,92,226,0.95)'
                ctx.stroke()
            })
        ctx.setLineDash([])
        ctx.fillStyle = '#ffffff'
        flat.forEach(([x, y]) => {
            ctx.beginPath()
            ctx.arc(x, y, 3.5, 0, Math.PI * 2)
            ctx.fill()
        })

        rocks.forEach(([x, y, r], k) => {
            const verts = gems.map((v) => rotate(v, t * 0.13 + k, t * 0.2 + k * 2, k))
            const place = [x, y + Math.sin(t * 0.38 + k * 1.7) * 13]
            gemFaces
                .map((f) => ({ f, n: [0, 1, 2].map((a) => f.reduce((sum, i) => sum + verts[i][a], 0) / 3) }))
                .sort((a, b) => a.n[2] - b.n[2])
                .forEach(({ f, n }) => {
                    const light = Math.max(0, -n[0] * 0.5 - n[1] * 0.75 + n[2] * 0.45)
                    path(ctx, f.map((i) => project(verts[i], place, r * 1.15)))
                    ctx.fillStyle = `rgb(${48 + light * 150},${62 + light * 158},${148 + light * 105})`
                    ctx.fill()
                    ctx.lineWidth = 0.8
                    ctx.strokeStyle = ctx.fillStyle
                    ctx.stroke()
                })
        })
    }
    return { paint }
}
