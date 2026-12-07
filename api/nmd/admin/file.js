// GET /api/nmd/admin/file?team=<id>&slot=receipt|idCard1|idCard2|idCard3 → { url, type }
// A ten-minute link to one private file, looked up by team so storage keys never leave the server.
import { requireAdmin } from '../../_lib/auth.js'
import { sql } from '../../_lib/db.js'
import { HttpError, json, route } from '../../_lib/http.js'
import { fileType, UUID } from '../../_lib/teams.js'
import { viewLink } from '../../_lib/storage.js'

async function fileLink(request) {
    requireAdmin(request)
    const params = new URL(request.url).searchParams
    const team = params.get('team') ?? ''
    const slot = params.get('slot') ?? ''
    const card = /^idCard([1-3])$/.exec(slot)
    if (!UUID.test(team) || !(slot === 'receipt' || card)) throw new HttpError(400, 'Unknown file.')

    const [row] = slot === 'receipt'
        ? await sql`select receipt_key as key from teams where id = ${team}::uuid`
        : await sql`select id_card_key as key from members where team_id = ${team}::uuid and position = ${Number(card[1])}`
    if (!row) throw new HttpError(404, 'That file no longer exists.')
    return json({ url: await viewLink(row.key), type: fileType(row.key) })
}

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ GET: fileLink })
