import React, { useState } from 'react'

const W = 640
const H = 260
const path = (points) => 'M' + points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L')
const count = (n) => Array.from({ length: n }, (_, i) => i)

// partial sum of the Fourier series of a square wave
const wave = (terms, x) => count(terms).reduce((sum, k) => sum + Math.sin((2 * k + 1) * x) / (2 * k + 1), 0) * 4 / Math.PI

const Fourier = ({ n }) => {
    const toPoint = (y, i) => [(i / 400) * W, H / 2 - y * 85]
    const xs = count(401).map((i) => (i / 400) * Math.PI * 4)
    return (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Square wave approximated with ${n} sine terms`}>
            <path className="lab-axis" d={`M0 ${H / 2} H${W}`} />
            <path className="lab-target" d={path(xs.map((x, i) => toPoint(Math.sign(Math.sin(x)) || 0, i)))} />
            <path className="lab-line" d={path(xs.map((x, i) => toPoint(wave(n, x), i)))} />
        </svg>
    )
}

const LIMIT = Math.PI ** 2 / 6
const partial = (n) => count(n).reduce((sum, k) => sum + 1 / (k + 1) ** 2, 0)

const Basel = ({ n }) => {
    const toPoint = (value, i) => [20 + (i / Math.max(n - 1, 1)) * (W - 40), H - 20 - ((value - 0.9) / 0.85) * (H - 40)]
    const sums = count(n).reduce((list, k) => [...list, (list[k - 1] ?? 0) + 1 / (k + 1) ** 2], [])
    const points = sums.map(toPoint)
    const limitY = toPoint(LIMIT, 0)[1]
    return (
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`The first ${n} partial sums approaching pi squared over six`}>
            <path className="lab-target" d={`M0 ${limitY} H${W}`} />
            <text className="lab-label" x={W - 8} y={limitY - 8} textAnchor="end">π²/6</text>
            <path className="lab-line" d={path(points)} />
            {points.map(([x, y], i) => <circle key={i} className="lab-dot" cx={x} cy={y} r={n > 40 ? 2 : 4} />)}
        </svg>
    )
}

const experiments = {
    fourier: {
        label: 'Fourier series', max: 40, start: 3, unit: 'sine terms', Chart: Fourier,
        text: 'Add sine waves one at a time and watch them build a square wave.',
        readout: (n) => `Highest frequency: ${2 * n - 1}×`
    },
    basel: {
        label: 'Basel problem', max: 100, start: 8, unit: 'terms', Chart: Basel,
        text: 'Add up 1 + 1/4 + 1/9 + … and see the total close in on π²/6.',
        readout: (n) => `Sum ${partial(n).toFixed(5)} · gap ${(LIMIT - partial(n)).toFixed(5)}`
    }
}

const Lab = () => {
    const [active, setActive] = useState('fourier')
    const [values, setValues] = useState({ fourier: experiments.fourier.start, basel: experiments.basel.start })
    const [playing, setPlaying] = useState(false)
    const { max, unit, Chart, text, readout } = experiments[active]
    const n = values[active]

    const set = (value) => setValues((v) => ({ ...v, [active]: value }))

    React.useEffect(() => {
        if (!playing) return
        const timer = window.setInterval(() => {
            setValues((v) => ({ ...v, [active]: v[active] >= max ? 1 : v[active] + 1 }))
        }, 220)
        return () => window.clearInterval(timer)
    }, [playing, active, max])

    return (
        <div className="lab">
            <div className="lab-tabs" role="group" aria-label="Choose an experiment">
                {Object.entries(experiments).map(([id, e]) => (
                    <button key={id} type="button" aria-pressed={active === id} onClick={() => setActive(id)}>{e.label}</button>
                ))}
            </div>
            <p className="lab-text">{text}</p>
            <Chart n={n} />
            <div className="lab-controls">
                <button type="button" className="lab-play" onClick={() => setPlaying((p) => !p)}>{playing ? 'Pause' : 'Play'}</button>
                <input type="range" min="1" max={max} value={n} onChange={(e) => { setPlaying(false); set(Number(e.target.value)) }} aria-label={`Number of ${unit}`} />
                <output><b>{n}</b> {unit}</output>
            </div>
            <p className="lab-readout">{readout(n)}</p>
        </div>
    )
}

export default Lab
