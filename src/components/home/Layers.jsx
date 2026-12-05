import React from 'react'
import { useCanvas, W, H } from './useCanvas'
import { backHills, frontHills, createTerrain } from './terrain'
import { createSolids } from './solids'

const drawBack = createTerrain(backHills)
const drawFront = createTerrain(frontHills)

// `bleed` widens a canvas to the left, past the artwork, to the edge of wide screens
const Canvas = ({ create, bleed = 0 }) => (
    <canvas
        ref={useCanvas(create)}
        className="mh-fill"
        style={bleed ? { left: `${-bleed}px`, width: `calc(100% + ${bleed}px)` } : undefined}
        aria-hidden="true"
    />
)

export const BackWaves = ({ bleed }) => <Canvas create={drawBack} bleed={bleed} />
export const FrontWaves = ({ bleed }) => <Canvas create={drawFront} bleed={bleed} />
export const Solids = () => <Canvas create={createSolids} />

const Svg = ({ children }) => (
    <svg className="mh-fill" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">{children}</svg>
)

// ── Faint curved coordinate grid in the sky ──
const rings = [520, 760, 1020, 1300, 1600, 1920]
const spokes = Array.from({ length: 28 }, (_, k) => (k / 28) * Math.PI * 2)
const dots = rings.flatMap((r, i) => spokes
    .filter((_, k) => (k * 3 + i * 5) % 7 === 0)
    .map((a) => [1500 + Math.cos(a) * r, 900 + Math.sin(a) * r * 0.82]))

export const SkyGrid = () => (
    <Svg>
        <g fill="none" stroke="#7d8ae6" strokeOpacity="0.13" strokeWidth="1.5">
            {rings.map((r) => <ellipse key={r} cx="1500" cy="900" rx={r} ry={r * 0.82} />)}
            {spokes.map((a) => <path key={a} d={`M${1500 + Math.cos(a) * 520} ${900 + Math.sin(a) * 426} Q${1500 + Math.cos(a + 0.08) * 1250} ${900 + Math.sin(a + 0.08) * 1025} ${1500 + Math.cos(a + 0.2) * 1920} ${900 + Math.sin(a + 0.2) * 1574}`} />)}
        </g>
        {dots.map(([x, y], k) => (
            <circle key={k} cx={x} cy={y} r="4.5" fill="#7482ea" fillOpacity="0.45" />
        ))}
    </Svg>
)

// ── Orbit rings ──
const BACK = 'M1465 522 C1270 600 1082 725 1083 815 M2005 612 C2250 520 2500 360 2502 282 C2504 232 2380 238 2250 272 C2150 298 2060 335 1985 372'
const BACK_WHITE = 'M1122 822 C1112 755 1270 645 1465 575 M2000 545 C2120 495 2230 462 2330 455'
const FRONT = 'M1083 815 C1090 880 1250 905 1420 886 C1700 852 2080 720 2330 580 C2380 552 2420 520 2445 492'
const FRONT_WHITE = 'M1122 822 C1135 882 1300 900 1455 878 C1560 862 1690 830 1800 793 C1960 742 2180 668 2330 590 C2430 538 2478 495 2466 472 C2452 450 2390 448 2330 455'

const Ring = ({ d, colour, width, glow }) => (
    <g fill="none" strokeLinecap="round">
        <path d={d} stroke={glow} strokeWidth={width * 4} strokeOpacity="0.22" />
        <path d={d} stroke={colour} strokeWidth={width} />
    </g>
)

const Gradient = () => (
    <defs>
        <linearGradient id="mh-orbit" gradientUnits="userSpaceOnUse" x1="1080" y1="850" x2="2500" y2="260">
            <stop offset="0" stopColor="#1d49d8" />
            <stop offset="0.45" stopColor="#8fa6ff" />
            <stop offset="1" stopColor="#2a1fb8" />
        </linearGradient>
    </defs>
)

export const OrbitsBack = () => (
    <Svg>
        <Gradient />
        <Ring d={BACK} colour="url(#mh-orbit)" width={3.5} glow="#8e9cff" />
        <Ring d={BACK_WHITE} colour="#ffffff" width={3} glow="#7f8cff" />
    </Svg>
)

const spheres = [[2065, 641, 28], [1378, 878, 14], [893, 1100, 23], [768, 1320, 43], [2288, 1137, 15], [400, 1374, 13]]

export const OrbitsFront = () => (
    <Svg>
        <Ring d={FRONT} colour="url(#mh-orbit)" width={4} glow="#7d8cff" />
        <Ring d={FRONT_WHITE} colour="#ffffff" width={4.5} glow="#8f9cff" />
        {[0, -9].map((begin) => (
            <circle key={begin} r="13" fill="url(#mh-glow)">
                <animateMotion dur="18s" begin={`${begin}s`} repeatCount="indefinite" path={FRONT_WHITE} />
            </circle>
        ))}
    </Svg>
)

export const Spheres = () => (
    <Svg>
        <defs>
            <radialGradient id="mh-ball" cx="0.36" cy="0.3" r="0.75">
                <stop offset="0" stopColor="#cdd8ff" />
                <stop offset="0.22" stopColor="#5470f0" />
                <stop offset="0.65" stopColor="#1b2594" />
                <stop offset="0.92" stopColor="#0c1157" />
                <stop offset="1" stopColor="#4d55d6" />
            </radialGradient>
        </defs>
        {spheres.map(([x, y, r], k) => (
            <circle key={k} className="mh-bob" cx={x} cy={y} r={r} fill="url(#mh-ball)" style={{ animationDelay: `${k * -1.9}s` }} />
        ))}
        {/* coordinate axes */}
        <g stroke="#ffffff" strokeWidth="3" fill="#ffffff">
            <path d="M2113 1335 V1160 M2036 1316 H2232 M2115 1249 H2222" fill="none" />
            <path d="M2113 1140 l-8 24 h16 Z M2020 1316 l24 -8 v16 Z M2248 1316 l-24 -8 v16 Z M2232 1249 l-20 -7 v14 Z" stroke="none" />
        </g>
    </Svg>
)
