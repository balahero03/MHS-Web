// Organiser sign-in. The right ADMIN_USERNAME and ADMIN_PASSWORD get a signed session in an HttpOnly cookie,
// so the password is sent once and never stored in the browser.
// Sessions are signed with SESSION_SECRET and the credentials: changing any of them signs everyone out.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import { HttpError } from './http.js'

const COOKIE = 'mhs_admin'
const PATH = '/api/nmd/admin'
export const SESSION_HOURS = 8

const sha = (value) => createHash('sha256').update(value).digest()
const same = (a, b) => timingSafeEqual(sha(a), sha(b)) // equal-length digests: the time taken reveals nothing

const settings = () => {
    const username = process.env.ADMIN_USERNAME
    const password = process.env.ADMIN_PASSWORD
    const secret = process.env.SESSION_SECRET
    if (!username || !password || !secret || secret.length < 32) throw new HttpError(503, 'Admin sign-in is not set up on the server.')
    return { username, password, key: `${secret}:${username}:${password}` }
}

const sign = (payload, key) => createHmac('sha256', key).update(payload).digest('base64url')

// both are always compared, so a wrong username takes as long as a wrong password
export const credentialsMatch = (username, password) => {
    const expected = settings()
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) return false
    const userOk = same(username.trim().toLowerCase(), expected.username.toLowerCase())
    const passOk = same(password, expected.password)
    return userOk && passOk
}

export const sessionCookie = () => {
    const { key } = settings()
    const payload = Buffer.from(JSON.stringify({ exp: Date.now() + SESSION_HOURS * 3600e3 })).toString('base64url')
    return `${COOKIE}=${payload}.${sign(payload, key)}; Path=${PATH}; Max-Age=${SESSION_HOURS * 3600}; HttpOnly; Secure; SameSite=Strict`
}

export const clearedCookie = `${COOKIE}=; Path=${PATH}; Max-Age=0; HttpOnly; Secure; SameSite=Strict`

// every admin endpoint starts with this: it throws 401 unless the request carries a valid, unexpired session
export const requireAdmin = (request) => {
    const { key } = settings()
    const cookie = (request.headers.get('cookie') ?? '').split(/;\s*/).find((part) => part.startsWith(`${COOKIE}=`))
    const [payload, signature] = (cookie?.slice(COOKIE.length + 1) ?? '').split('.')
    if (!payload || !signature || !same(signature, sign(payload, key))) throw new HttpError(401, 'Please sign in.')
    let session
    try {
        session = JSON.parse(Buffer.from(payload, 'base64url').toString())
    } catch {
        throw new HttpError(401, 'Please sign in.')
    }
    if (!(session.exp > Date.now())) throw new HttpError(401, 'Your session has ended. Please sign in again.')
    return session
}
