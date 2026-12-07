// Organiser sign-in. Two kinds of login get a signed session in an HttpOnly cookie,
// so a password is sent once and never stored in the browser:
//   · the main organisers: ADMIN_USERNAME and ADMIN_PASSWORD, who can open everything;
//   · one login per event: the event's id as the username (e.g. integration-bee) and the password in
//     EVENT_PASSWORD_<ID> (e.g. EVENT_PASSWORD_INTEGRATION_BEE), which opens only that event's page.
// A session is signed with SESSION_SECRET and its own login's credentials: changing the secret signs
// everyone out, and changing one password signs out only the people who used it.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { events } from '../../src/data/symposium.js'
import { HttpError } from './http.js'

const COOKIE = 'mhs_admin'
const PATH = '/api/nmd/admin'
export const SESSION_HOURS = 8

const sha = (value) => createHash('sha256').update(value).digest()
const same = (a, b) => timingSafeEqual(sha(a), sha(b)) // equal-length digests: the time taken reveals nothing

export const eventIds = events.map((event) => event.id)
export const eventName = (id) => events.find((event) => event.id === id)?.name ?? id
const eventPasswordVar = (id) => `EVENT_PASSWORD_${id.toUpperCase().replace(/-/g, '_')}`

const secret = () => {
    const value = process.env.SESSION_SECRET
    if (!value || value.length < 32) throw new HttpError(503, 'Admin sign-in is not set up on the server.')
    return value
}
// throws 503 when the server has no SESSION_SECRET, before anything else is checked
export const signInReady = () => { secret() }

const mainLogin = () => {
    const { ADMIN_USERNAME: username, ADMIN_PASSWORD: password } = process.env
    return username && password ? { username, password } : null
}
const eventPassword = (id) => process.env[eventPasswordVar(id)] || null

// the key that signs a session; null when its login is no longer set up.
// sessions from before event logins carry no role: they are main-organiser sessions
const keyFor = (session) => {
    if (session.role === 'event') {
        const password = eventIds.includes(session.event) && eventPassword(session.event)
        return password ? `${secret()}:event:${session.event}:${password}` : null
    }
    const main = mainLogin()
    return main ? `${secret()}:${main.username}:${main.password}` : null
}

const sign = (payload, key) => createHmac('sha256', key).update(payload).digest('base64url')

// the session these credentials open, or null. Every login is compared every time,
// so the time taken does not reveal which usernames exist
export const checkLogin = (username, password) => {
    secret()
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) return null
    const name = username.trim().toLowerCase()
    let found = null
    const main = mainLogin()
    if (main) {
        const ok = same(name, main.username.toLowerCase()) & same(password, main.password)
        if (ok) found = { role: 'admin' }
    }
    for (const id of eventIds) {
        const expected = eventPassword(id)
        if (!expected) continue
        const ok = same(name, id) & same(password, expected)
        if (ok && !found) found = { role: 'event', event: id }
    }
    return found
}

export const sessionCookie = (session) => {
    const payload = Buffer.from(JSON.stringify({ ...session, exp: Date.now() + SESSION_HOURS * 3600e3 })).toString('base64url')
    return `${COOKIE}=${payload}.${sign(payload, keyFor(session))}; Path=${PATH}; Max-Age=${SESSION_HOURS * 3600}; HttpOnly; Secure; SameSite=Strict`
}

export const clearedCookie = `${COOKIE}=; Path=${PATH}; Max-Age=0; HttpOnly; Secure; SameSite=Strict`

// the signed-in session: { role: 'admin' } or { role: 'event', event }. Throws 401 unless the request
// carries a valid, unexpired session
export const readSession = (request) => {
    secret()
    const cookie = (request.headers.get('cookie') ?? '').split(/;\s*/).find((part) => part.startsWith(`${COOKIE}=`))
    const [payload, signature] = (cookie?.slice(COOKIE.length + 1) ?? '').split('.')
    if (!payload || !signature) throw new HttpError(401, 'Please sign in.')
    let session
    try {
        session = JSON.parse(Buffer.from(payload, 'base64url').toString())
    } catch {
        throw new HttpError(401, 'Please sign in.')
    }
    const key = session && typeof session === 'object' ? keyFor(session) : null
    if (!key || !same(signature, sign(payload, key))) throw new HttpError(401, 'Please sign in.')
    if (!(session.exp > Date.now())) throw new HttpError(401, 'Your session has ended. Please sign in again.')
    return session.role === 'event' ? { role: 'event', event: session.event } : { role: 'admin' }
}

// the main organiser pages and their data: an event login is refused
export const requireAdmin = (request) => {
    const session = readSession(request)
    if (session.role !== 'admin') throw new HttpError(403, `This sign-in opens only the ${eventName(session.event)} page.`)
    return session
}

// one event's page: its own login, or the main organisers
export const requireEvent = (request, id) => {
    const session = readSession(request)
    if (session.role === 'event' && session.event !== id) throw new HttpError(403, `This sign-in opens only the ${eventName(session.event)} page.`)
    return session
}
