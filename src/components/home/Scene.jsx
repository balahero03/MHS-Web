import React from 'react'
import { ART_W, ART_H } from './stage'

// stars inside the doorway, spread deterministically
const stars = Array.from({ length: 34 }, (_, k) => [
    790 + ((k * 61) % 134),
    240 + ((k * 97) % 225),
    0.5 + (k % 3) * 0.45
])
const sparks = [[1163, 295], [747, 441], [865, 242], [1020, 552], [682, 604], [1052, 668], [1201, 679], [843, 546]]
const ORBIT = 'M562 405 C575 470 760 445 905 400 C1080 345 1240 275 1235 240 C1230 205 1100 232 990 262'

// the rendered artwork with a layer of light moving on top of it
const Scene = ({ stage }) => (
    <div className="mh-art" style={stage.art}>
        <img src="/images/home/hero.webp" alt="" fetchPriority="high" />
        <svg viewBox={`0 0 ${ART_W} ${ART_H}`} aria-hidden="true">
            <defs>
                <radialGradient id="mh-glow">
                    <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
                    <stop offset="0.35" stopColor="#cfd4ff" stopOpacity="0.45" />
                    <stop offset="1" stopColor="#8f9bff" stopOpacity="0" />
                </radialGradient>
            </defs>
            <ellipse className="mh-pulse" cx="873" cy="327" rx="62" ry="40" fill="url(#mh-glow)" />
            {stars.map(([x, y, r], k) => (
                <circle key={k} className="mh-twinkle" cx={x} cy={y} r={r} fill="#ffffff" style={{ animationDelay: `${(k % 13) * -0.27}s` }} />
            ))}
            {sparks.map(([x, y], k) => (
                <circle key={k} className="mh-twinkle" cx={x} cy={y} r="9" fill="url(#mh-glow)" style={{ animationDelay: `${k * -0.43}s` }} />
            ))}
            {[0, -4.5].map((begin) => (
                <circle key={begin} className="mh-comet" r="11" fill="url(#mh-glow)">
                    <animateMotion dur="9s" begin={`${begin}s`} repeatCount="indefinite" path={ORBIT} />
                    <animate attributeName="opacity" dur="9s" begin={`${begin}s`} repeatCount="indefinite" values="0;1;1;0" keyTimes="0;0.12;0.85;1" />
                </circle>
            ))}
        </svg>
    </div>
)

export default Scene
