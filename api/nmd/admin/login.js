// POST /api/nmd/admin/login { username, password } → sets the session cookie, answers { role, event? }.
//   The main organisers' login, or an event's id with that event's password (see _lib/auth.js).
// GET  /api/nmd/admin/login → { role, event? } for the session the browser already has (401 if none).
// Five failed tries per 15 minutes from one address, counted before the credentials are checked,
// so even a burst of parallel guesses gets at most five.
import { checkLogin, readSession, sessionCookie, signInReady, SESSION_HOURS } from '../../_lib/auth.js'
import { HttpError, json, readJson, route } from '../../_lib/http.js'
import { clearLimit, rateLimit } from '../../_lib/limits.js'

async function login(request) {
    const { username, password } = await readJson(request, 1000)
    signInReady() // refuses first if sign-in is not set up
    const client = await rateLimit(request, 'admin-login', 5, 15, 'Too many failed sign-ins. Please wait 15 minutes and try again.')
    const session = checkLogin(username, password)
    if (!session) throw new HttpError(401, 'Wrong username or password.')
    await clearLimit('admin-login', client)
    return json({ ok: true, hours: SESSION_HOURS, ...session }, 200, { 'Set-Cookie': sessionCookie(session) })
}

const current = (request) => json(readSession(request))

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ GET: current, POST: login })
