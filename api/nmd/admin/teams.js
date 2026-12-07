// GET /api/nmd/admin/teams, signed in (see login.js) → { teams: [...] }. For organisers only.
import { requireAdmin } from '../../_lib/auth.js'
import { json, route } from '../../_lib/http.js'
import { loadTeams } from '../../_lib/teams.js'

async function listTeams(request) {
    requireAdmin(request)
    return json({ teams: await loadTeams() })
}

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ GET: listTeams })
