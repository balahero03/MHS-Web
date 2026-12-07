// GET /api/nmd/admin with "Authorization: Bearer <ADMIN_PASSWORD>"
// → { teams: [...] } with one-hour links to each ID card and receipt. For organisers only.
import { createHash, timingSafeEqual } from 'node:crypto'
import { sql } from '../_lib/db.js'
import { json, route } from '../_lib/http.js'
import { viewLink } from '../_lib/storage.js'

const digest = (value) => createHash('sha256').update(value).digest()

const allowed = (request) => {
    const password = process.env.ADMIN_PASSWORD
    const given = (request.headers.get('authorization') ?? '').replace(/^Bearer /, '')
    // compares fixed-length digests so the check takes the same time whatever was sent
    return Boolean(password && given) && timingSafeEqual(digest(given), digest(password))
}

async function listTeams(request) {
    if (!process.env.ADMIN_PASSWORD) return json({ error: 'The admin password is not set on the server.' }, 503)
    if (!allowed(request)) return json({ error: 'Wrong password.' }, 401)

    const rows = await sql`
        select t.id, t.created_at, t.team_name, t.college, t.events, t.payment_id, t.receipt_key,
               json_agg(json_build_object(
                   'position', m.position, 'name', m.name, 'phone', m.phone, 'email', m.email,
                   'department', m.department, 'year', m.year, 'idCardKey', m.id_card_key
               ) order by m.position) as members
        from teams t join members m on m.team_id = t.id
        group by t.id
        order by t.created_at desc`

    const teams = await Promise.all(rows.map(async (row) => ({
        id: row.id,
        createdAt: row.created_at,
        teamName: row.team_name,
        college: row.college,
        events: row.events,
        paymentId: row.payment_id,
        receipt: await viewLink(row.receipt_key),
        members: await Promise.all(row.members.map(async ({ idCardKey, ...member }) => ({ ...member, idCard: await viewLink(idCardKey) })))
    })))
    return json({ teams })
}

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ GET: listTeams })
