import { W, H } from './useCanvas'

// The wireframe hills, rendered on the graphics card: a fine mesh for each hill, animated in the vertex
// shader, with perfectly smooth grid lines drawn per pixel.

// colours are [r, g, b, opacity]
const far = { top: [212, 219, 255, 0.7], bottom: [178, 190, 252, 0.75], grid: [104, 122, 226, 0.34], cell: 17, mist: 0.75 }
const pale = { top: [200, 209, 255, 0.84], bottom: [140, 157, 246, 0.94], grid: [84, 102, 218, 0.4], cell: 21, mist: 0.3 }
const soft = { top: [184, 198, 255, 0.94], bottom: [100, 120, 236, 0.97], grid: [255, 255, 255, 0.66], cell: 21, mist: 0.15 }
const mid = { top: [128, 153, 252, 1], bottom: [42, 62, 206, 1], grid: [232, 238, 255, 0.58], cell: 24, mist: 0 }
const deep = { top: [44, 74, 220, 1], bottom: [14, 26, 140, 1], grid: [205, 216, 255, 0.46], cell: 28, mist: 0, nodes: 0.07, tint: 1 }
const night = { top: [32, 52, 188, 1], bottom: [8, 15, 98, 1], grid: [190, 202, 255, 0.42], cell: 31, mist: 0, nodes: 0.08, tint: 1 }

// ridge lines traced from the design, in scene coordinates (x < 0 is the extra width of wide screens)
export const backHills = [
    { ...far, wave: 5, ridge: [[250, 1330], [430, 1150], [520, 1085], [600, 1120], [720, 1010], [790, 1040], [900, 1000], [1010, 940], [1130, 1050], [1260, 1180]] },
    { ...far, wave: 5, ridge: [[1760, 1120], [1850, 985], [1930, 940], [2000, 860], [2070, 905], [2180, 840], [2290, 875], [2380, 845], [2470, 880], [2600, 850]] },
    { ...pale, wave: 6, ridge: [[420, 1400], [560, 1190], [690, 1074], [770, 1050], [880, 1105], [990, 1200], [1100, 1330]] },
    { ...soft, wave: 6, ridge: [[1830, 1200], [1930, 1010], [1995, 885], [2035, 815], [2062, 830], [2095, 778], [2135, 842], [2175, 862], [2245, 930], [2340, 1005], [2460, 1095], [2560, 1140]] },
    { ...mid, wave: 8, ridge: [[760, 1330], [900, 1135], [1040, 1042], [1140, 962], [1235, 984], [1330, 1008], [1400, 940], [1480, 925], [1580, 1008], [1720, 1100], [1900, 1230]] },
    { ...soft, wave: 7, ridge: [[1760, 1220], [1900, 1075], [2010, 1038], [2112, 980], [2215, 962], [2310, 1000], [2398, 972], [2480, 944], [2620, 930]] },
    { ...pale, wave: 6, ridge: [[-700, 1190], [-420, 1110], [-180, 1215], [60, 1290], [250, 1340], [430, 1222], [540, 1178], [645, 1122], [740, 1108], [850, 1130], [950, 1182], [1070, 1255], [1200, 1345], [1340, 1450]] },
    { ...mid, wave: 7, ridge: [[1800, 1300], [1930, 1150], [2085, 1064], [2205, 1068], [2330, 1122], [2455, 1166], [2620, 1178]] }
]

export const frontHills = [
    { ...deep, wave: 5, ridge: [[1120, 1330], [1300, 1204], [1400, 1170], [1500, 1128], [1610, 1092], [1735, 1076], [1855, 1100], [1965, 1155], [2085, 1238], [2220, 1302], [2380, 1342], [2620, 1362]] },
    { ...night, wave: 7, ridge: [[-700, 1360], [-420, 1300], [-150, 1385], [100, 1450], [400, 1436], [600, 1392], [800, 1328], [1000, 1250], [1180, 1206], [1330, 1204], [1490, 1238], [1650, 1298], [1800, 1330], [1950, 1296], [2100, 1236], [2250, 1180], [2390, 1112], [2485, 1080], [2620, 1064]] }
]

// smooth curve through the traced points (cubic Hermite with continuous slope)
const ridgeAt = (points, x) => {
    let i = 0
    while (i < points.length - 2 && x > points[i + 1][0]) i++
    const slope = (k) => {
        const a = points[Math.max(k - 1, 0)]
        const b = points[Math.min(k + 1, points.length - 1)]
        return (b[1] - a[1]) / (b[0] - a[0])
    }
    const [x1, y1] = points[i]
    const [x2, y2] = points[i + 1]
    const d = x2 - x1
    const t = (x - x1) / d
    const t2 = t * t
    const t3 = t2 * t
    return (2 * t3 - 3 * t2 + 1) * y1 + (t3 - 2 * t2 + t) * d * slope(i) + (-2 * t3 + 3 * t2) * y2 + (t3 - t2) * d * slope(i + 1)
}

const VERTEX = `#version 300 es
precision highp float;
in vec3 point;               // u across, v towards the viewer, ridge height at u
uniform vec4 view;           // part of the scene the canvas covers
uniform vec2 span;           // ridge start and end
uniform vec3 pointer;        // x, y, strength
uniform float time, wave, seed;
out vec2 uv;
out vec2 place;
out float light;

vec2 surface(float u, float v, float ridge) {
    float x0 = mix(span.x, span.y, u);
    // lines fan out and spread apart towards the viewer
    float x = x0 + (x0 - (span.x + span.y) * 0.5) * v * 0.3 + sin(v * 4.0 + u * 6.0) * 14.0 * v;
    float crest = ridge + sin(u * 9.0 + time * 0.34 + seed * 2.0) * wave + sin(u * 21.0 - time * 0.23 + seed) * wave * 0.3;
    float body = sin(3.14159 * v);
    float y = crest + pow(v, 1.45) * (${(H + 90).toFixed(1)} - crest)
        + sin(u * 15.0 + v * 7.0 + time * 0.42 + seed) * wave * 1.9 * body
        + sin(u * 29.0 - v * 11.0 - time * 0.27) * wave * 0.8 * body;
    // a soft, slow swell under the pointer
    float d = distance(vec2(x, y), pointer.xy);
    y -= pointer.z * exp(-d * d / 42000.0) * (17.0 + 5.0 * sin(d / 48.0 - time * 1.8));
    return vec2(x, y);
}

void main() {
    float u = point.x, v = point.y;
    vec2 p = surface(u, v, point.z);
    // slopes facing up and left catch the light
    vec2 q = surface(u + 0.012, v, point.z);
    light = clamp(-(q.y - p.y) / max(q.x - p.x, 1.0) * 1.1 + sin(u * 15.0 + v * 7.0 + time * 0.42 + seed) * 0.35 * sin(3.14159 * v), -1.0, 1.0);
    uv = vec2(u, v);
    place = p;
    gl_Position = vec4((p.x - view.x) / view.z * 2.0 - 1.0, 1.0 - (p.y - view.y) / view.w * 2.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 uv;
in vec2 place;
in float light;
uniform vec4 top, bottom, grid;
uniform vec2 cells;
uniform float time, ratio, seed, mist, nodes, tint, summit;
out vec4 colour;

float random(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

void main() {
    vec4 base = mix(top, bottom, smoothstep(summit, ${H.toFixed(1)}, place.y));
    vec3 c = base.rgb;
    c = mix(c, vec3(1.0), max(light, 0.0) * (0.3 - tint * 0.12));
    c = mix(c, c * vec3(0.62, 0.66, 0.86), max(-light, 0.0) * 0.55);

    // violet and blue glow across the foreground
    float violet = exp(-dot(place - vec2(2060.0, 1300.0), place - vec2(2060.0, 1300.0)) / 80000.0);
    float azure = exp(-dot(place - vec2(1380.0, 1200.0), place - vec2(1380.0, 1200.0)) / 100000.0);
    c = mix(c, vec3(0.6, 0.45, 1.0), violet * tint * 0.42);
    c = mix(c, vec3(0.45, 0.66, 1.0), azure * tint * 0.45);

    // grid lines, anti-aliased, fading out where they would crowd together
    vec2 g = uv * cells;
    vec2 width = max(fwidth(g), vec2(1e-5));
    vec2 offset = abs(fract(g - 0.5) - 0.5) / width;
    vec2 line = (1.0 - clamp(offset - 0.35 * ratio + 0.5, 0.0, 1.0)) * (1.0 - smoothstep(0.18, 0.5, width));
    c = mix(c, grid.rgb, max(line.x, line.y) * grid.a);

    // light along the ridge: a bright edge and a soft bloom below it
    float edge = uv.y / max(fwidth(uv.y), 1e-5) / ratio;
    float depth = uv.y * cells.y;
    c = mix(c, vec3(1.0), exp(-depth * 0.55) * 0.32);
    c = mix(c, vec3(1.0), exp(-edge / 4.5) * 0.4);
    c = mix(c, vec3(1.0), 1.0 - smoothstep(0.7, 2.0, edge));

    // glowing points on some of the crossings
    vec2 knot = floor(g + 0.5);
    float chance = random(knot + seed * 17.0);
    if (chance < nodes && knot.y > 0.5) {
        mat2 jacobian = mat2(dFdx(g), dFdy(g));
        float d = length(inverse(jacobian) * (g - knot)) / ratio;
        float pulse = 0.65 + 0.35 * sin(time * 0.9 + chance * 400.0);
        float spark = (1.0 - smoothstep(1.4, 2.6, d)) + exp(-d * d / 26.0) * 0.45;
        c = mix(c, vec3(1.0), clamp(spark * pulse, 0.0, 1.0));
    }

    // distant hills melt into the haze
    float alpha = base.a * (1.0 - mist * smoothstep(0.12, 0.75, uv.y));
    alpha *= smoothstep(0.0, 0.035, uv.x) * smoothstep(1.0, 0.965, uv.x);
    colour = vec4(c * alpha, alpha);
}`

const compile = (gl, type, source) => {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(shader))
    return shader
}

const STEP = 8 // mesh resolution across a hill, in scene units
const DEPTH = 56 // mesh rows from ridge to foreground

const mesh = (hill) => {
    const from = hill.ridge[0][0]
    const to = hill.ridge[hill.ridge.length - 1][0]
    const across = Math.ceil((to - from) / STEP)
    const points = new Float32Array((across + 1) * (DEPTH + 1) * 3)
    for (let i = 0; i <= across; i++) {
        const u = i / across
        const y = ridgeAt(hill.ridge, from + u * (to - from))
        for (let j = 0; j <= DEPTH; j++) points.set([u, j / DEPTH, y], (i * (DEPTH + 1) + j) * 3)
    }
    // rows are listed back to front, so nearer folds paint over farther ones
    const order = new Uint32Array(across * DEPTH * 6)
    let n = 0
    for (let j = 0; j < DEPTH; j++) {
        for (let i = 0; i < across; i++) {
            const a = i * (DEPTH + 1) + j
            const b = a + DEPTH + 1
            order.set([a, b, a + 1, b, b + 1, a + 1], n)
            n += 6
        }
    }
    const summit = Math.min(...hill.ridge.map((p) => p[1]))
    const height = H + 90 - hill.ridge.reduce((sum, p) => sum + Math.min(p[1], H), 0) / hill.ridge.length
    return { ...hill, from, to, summit, points, order, cells: [Math.round((to - from) / hill.cell), Math.max(8, Math.round(height / hill.cell * 0.9))] }
}

// plain silhouettes for the rare browser without WebGL 2
const flat = (canvas, hills) => {
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    return {
        paint: (t, pointer, view) => {
            ctx.setTransform(canvas.width / view.w, 0, 0, canvas.height / view.h, -view.x * canvas.width / view.w, 0)
            ctx.clearRect(view.x, 0, view.w, view.h)
            hills.forEach(({ ridge, top }) => {
                ctx.fillStyle = `rgba(${top})`
                ctx.beginPath()
                ctx.moveTo(ridge[0][0], H)
                for (let x = ridge[0][0]; x <= ridge[ridge.length - 1][0]; x += 12) ctx.lineTo(x, ridgeAt(ridge, x))
                ctx.lineTo(Math.min(ridge[ridge.length - 1][0], W), H)
                ctx.fill()
            })
        }
    }
}

export const createTerrain = (hills) => (canvas) => {
    const gl = canvas.getContext('webgl2', { antialias: true, premultipliedAlpha: true })
    if (!gl) return flat(canvas, hills)

    const program = gl.createProgram()
    const shaders = [compile(gl, gl.VERTEX_SHADER, VERTEX), compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)]
    shaders.forEach((shader) => gl.attachShader(program, shader))
    gl.linkProgram(program)
    const at = Object.fromEntries(['view', 'span', 'pointer', 'time', 'wave', 'seed', 'top', 'bottom', 'grid', 'cells', 'ratio', 'mist', 'nodes', 'tint', 'summit']
        .map((name) => [name, gl.getUniformLocation(program, name)]))
    const location = gl.getAttribLocation(program, 'point')

    const shapes = hills.map((hill) => {
        const shape = mesh(hill)
        const array = gl.createVertexArray()
        gl.bindVertexArray(array)
        const points = gl.createBuffer()
        gl.bindBuffer(gl.ARRAY_BUFFER, points)
        gl.bufferData(gl.ARRAY_BUFFER, shape.points, gl.STATIC_DRAW)
        gl.enableVertexAttribArray(location)
        gl.vertexAttribPointer(location, 3, gl.FLOAT, false, 0, 0)
        const order = gl.createBuffer()
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, order)
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, shape.order, gl.STATIC_DRAW)
        return { ...shape, array, buffers: [points, order] }
    })
    gl.bindVertexArray(null)

    const rgba = ([r, g, b, a]) => [r / 255, g / 255, b / 255, a]

    return {
        paint: (t, pointer, view) => {
            gl.viewport(0, 0, canvas.width, canvas.height)
            gl.clearColor(0, 0, 0, 0)
            gl.clear(gl.COLOR_BUFFER_BIT)
            gl.enable(gl.BLEND)
            gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
            gl.useProgram(program)
            gl.uniform4f(at.view, view.x, view.y, view.w, view.h)
            gl.uniform3f(at.pointer, pointer.x, pointer.y, pointer.strength)
            gl.uniform1f(at.time, t)
            gl.uniform1f(at.ratio, view.ratio)
            shapes.forEach((shape, index) => {
                gl.uniform2f(at.span, shape.from, shape.to)
                gl.uniform2f(at.cells, ...shape.cells)
                gl.uniform4f(at.top, ...rgba(shape.top))
                gl.uniform4f(at.bottom, ...rgba(shape.bottom))
                gl.uniform4f(at.grid, ...rgba(shape.grid))
                gl.uniform1f(at.wave, shape.wave)
                gl.uniform1f(at.seed, index + (shape.nodes ? 9 : 0))
                gl.uniform1f(at.mist, shape.mist)
                gl.uniform1f(at.nodes, shape.nodes ?? 0.025)
                gl.uniform1f(at.tint, shape.tint ?? 0)
                gl.uniform1f(at.summit, shape.summit)
                gl.bindVertexArray(shape.array)
                gl.drawElements(gl.TRIANGLES, shape.order.length, gl.UNSIGNED_INT, 0)
            })
            gl.bindVertexArray(null)
        },
        dispose: () => {
            shapes.forEach((shape) => {
                gl.deleteVertexArray(shape.array)
                shape.buffers.forEach((buffer) => gl.deleteBuffer(buffer))
            })
            shaders.forEach((shader) => gl.deleteShader(shader))
            gl.deleteProgram(program)
        }
    }
}
