// POST /api/nmd/admin/logout → removes the session cookie
import { clearedCookie } from '../../_lib/auth.js'
import { json, route } from '../../_lib/http.js'

const logout = () => json({ ok: true }, 200, { 'Set-Cookie': clearedCookie })

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ POST: logout })
