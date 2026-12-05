import React from 'react'
import { BackWaves, FrontWaves, Solids, SkyGrid, OrbitsBack, OrbitsFront, Spheres } from './Layers'
import { W, H } from './useCanvas'

// the pieces that are still pictures: [x, y, width, height] in scene coordinates
const pictures = {
    portal: [992, 353, 1013, 893],
    pi: [1921, 205, 315, 331],
    'column-right': [2294, 803, 211, 348],
    'column-left': [0, 969, 323, 461]
}

const Picture = ({ name, className = '', shift = 0 }) => {
    const [x, y, w, h] = pictures[name]
    return (
        <img
            className={`mh-picture ${className}`}
            src={`/images/home/${name}.webp`}
            alt=""
            style={{ left: `${((x + shift) / W) * 100}%`, top: `${(y / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%` }}
        />
    )
}

// stars inside the doorway, spread deterministically
const stars = Array.from({ length: 34 }, (_, k) => [
    1580 + ((k * 122) % 268),
    480 + ((k * 194) % 450),
    1 + (k % 3) * 0.9
])

const Light = () => (
    <svg className="mh-fill mh-light" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
        <defs>
            <radialGradient id="mh-glow">
                <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
                <stop offset="0.35" stopColor="#cfd4ff" stopOpacity="0.45" />
                <stop offset="1" stopColor="#8f9bff" stopOpacity="0" />
            </radialGradient>
        </defs>
        <ellipse className="mh-pulse" cx="1746" cy="654" rx="124" ry="80" fill="url(#mh-glow)" />
        {stars.map(([x, y, r], k) => (
            <circle key={k} className="mh-twinkle" cx={x} cy={y} r={r} fill="#ffffff" style={{ animationDelay: `${(k % 13) * -0.27}s` }} />
        ))}
    </svg>
)

// painted back to front
const Scene = ({ stage }) => {
    const bleed = Math.max(stage.art.left, 0)
    // the left column stands at the edge of the screen, wherever the artwork starts
    const edge = (-stage.art.left / stage.art.width) * W

    return (
        <div className="mh-art" style={stage.art}>
            <SkyGrid />
            <OrbitsBack />
            <BackWaves bleed={bleed} />
            <Picture name="column-right" />
            <Picture name="portal" />
            <Light />
            <Picture name="pi" className="mh-bob" />
            <OrbitsFront />
            <FrontWaves bleed={bleed} />
            <Picture name="column-left" shift={edge} />
            <Spheres />
            <Solids />
        </div>
    )
}

export default Scene
