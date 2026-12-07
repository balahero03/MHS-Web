// POST /api/nmd/admin/login { username, password } → sets the session cookie.
// Five tries per 15 minutes from one address, counted before the credentials are checked,
// so even a burst of parallel guesses gets at most five.
import { credentialsMatch, sessionCookie, SESSION_HOURS } from '../../_lib/auth.js'
import { HttpError, json, readJson, route } from '../../_lib/http.js'
import { clearLimit, rateLimit } from '../../_lib/limits.js'

async function login(request) {
    const { username, password } = await readJson(request, 1000)
    const cookie = sessionCookie() // refuses first if sign-in is not set up
    const client = await rateLimit(request, 'admin-login', 5, 15, 'Too many failed sign-ins. Please wait 15 minutes and try again.')
    if (!credentialsMatch(username, password)) throw new HttpError(401, 'Wrong username or password.')
    await clearLimit('admin-login', client)
    return json({ ok: true, hours: SESSION_HOURS }, 200, { 'Set-Cookie': cookie })
}

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ POST: login })
