// POST /api/nmd/register
// { teamName, college, events, paymentId, members: [...], files: { idCard1, idCard2, [idCard3], receipt }, website }
// The files are storage keys from /api/nmd/upload-urls, uploaded before this call.
import { randomUUID } from 'node:crypto'
import { uploads } from '../../src/data/symposium.js'
import { sql } from '../_lib/db.js'
import { HttpError, json, readJson, route } from '../_lib/http.js'
import { checkRegistration, registrationOpen } from '../_lib/rules.js'
import { rateLimit } from '../_lib/limits.js'
import { describe } from '../_lib/storage.js'

// what each unique index means for the visitor
const duplicates = {
    teams_name_unique: 'That team name is already taken. Please choose another.',
    teams_payment_unique: 'This payment ID has already been used for a registration.',
    members_email_unique: 'One of these emails is already registered in another team.',
    members_phone_unique: 'One of these phone numbers is already registered in another team.',
    teams_receipt_key_key: 'This upload was already used. Please attach your files again.',
    members_id_card_key_key: 'This upload was already used. Please attach your files again.'
}

async function register(request) {
    if (!registrationOpen()) throw new HttpError(403, 'Registration is closed.')
    const body = await readJson(request)
    await rateLimit(request, 'register', 10, 60, 'Too many registration attempts from your connection. Please try again in an hour.')
    // filled only by bots: answer as if it worked and store nothing
    if (body?.website) return json({ ok: true })

    const { data, error } = checkRegistration(body)
    if (error) return json({ error }, 400)

    // every file must really be in storage, within the size limit and of an allowed type
    const found = await Promise.all(Object.values(data.files).map(describe))
    if (found.some((file) => !file || file.size > uploads.maxBytes || !uploads.mime[file.type])) {
        return json({ error: 'An upload did not arrive. Please attach your files again.' }, 400)
    }

    const teamId = randomUUID()
    try {
        await sql.transaction([
            sql`insert into teams (id, team_name, college, events, payment_id, receipt_key)
                values (${teamId}, ${data.teamName}, ${data.college}, ${data.events}, ${data.paymentId}, ${data.files.receipt})`,
            ...data.members.map((m, i) => sql`
                insert into members (team_id, position, name, phone, email, department, year, id_card_key)
                values (${teamId}, ${i + 1}, ${m.name}, ${m.phone}, ${m.email}, ${m.department}, ${m.year}, ${data.files[`idCard${i + 1}`]})`)
        ])
    } catch (failure) {
        if (failure.code === '23505' && duplicates[failure.constraint]) return json({ error: duplicates[failure.constraint] }, 409)
        console.error('registration failed', failure)
        return json({ error: 'Your registration could not be saved. Please try again in a few minutes.' }, 500)
    }
    return json({ ok: true, team: data.teamName })
}

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ POST: register })
