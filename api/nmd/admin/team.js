// One team, for organisers (signed in):
//   PATCH  { id, paymentStatus: 'pending' | 'verified' | 'rejected' }
//   PATCH  { id, checkedIn: true | false }
//   PATCH  { id, details: { teamName, college, paymentId, events, members } }  same rules as the form;
//          members are edited in place (the team size and the ID card photos stay as registered)
//   DELETE ?id=<id>  removes the team, its members and its files
// Each answers with the team as it now is: { team }, or { deleted: id }.
import { requireAdmin } from '../../_lib/auth.js'
import { duplicateMessage, sql } from '../../_lib/db.js'
import { HttpError, json, readJson, route } from '../../_lib/http.js'
import { checkDetails } from '../../_lib/rules.js'
import { removeFiles } from '../../_lib/storage.js'
import { loadTeams, UUID } from '../../_lib/teams.js'

const STATUSES = ['pending', 'verified', 'rejected']

const findTeam = async (id) => {
    if (typeof id !== 'string' || !UUID.test(id)) throw new HttpError(400, 'Unknown team.')
    const [team] = await loadTeams(id)
    if (!team) throw new HttpError(404, 'This team no longer exists. Refresh the list.')
    return team
}

async function updateTeam(request) {
    requireAdmin(request)
    const body = await readJson(request)
    const team = await findTeam(body?.id)

    if ('paymentStatus' in body) {
        if (!STATUSES.includes(body.paymentStatus)) throw new HttpError(400, 'Unknown payment status.')
        await sql`update teams set payment_status = ${body.paymentStatus}, updated_at = now() where id = ${team.id}::uuid`
    } else if ('checkedIn' in body) {
        if (typeof body.checkedIn !== 'boolean') throw new HttpError(400, 'Say whether the team has arrived.')
        await sql`update teams set checked_in_at = ${body.checkedIn ? new Date().toISOString() : null}, updated_at = now() where id = ${team.id}::uuid`
    } else if ('details' in body) {
        const { data, error } = checkDetails(body.details)
        if (error) throw new HttpError(400, error)
        if (data.members.length !== team.members.length) throw new HttpError(400, `This team has ${team.members.length} members; edit them in place.`)
        try {
            await sql.transaction([
                sql`update teams set team_name = ${data.teamName}, college = ${data.college}, payment_id = ${data.paymentId},
                    events = ${data.events}, updated_at = now() where id = ${team.id}::uuid`,
                ...data.members.map((m, i) => sql`
                    update members set name = ${m.name}, phone = ${m.phone}, email = ${m.email}, department = ${m.department}, year = ${m.year}
                    where team_id = ${team.id}::uuid and position = ${i + 1}`)
            ])
        } catch (failure) {
            if (duplicateMessage(failure)) throw new HttpError(409, duplicateMessage(failure))
            throw failure
        }
    } else {
        throw new HttpError(400, 'Nothing to change.')
    }
    return json({ team: await findTeam(team.id) })
}

async function deleteTeam(request) {
    requireAdmin(request)
    const id = new URL(request.url).searchParams.get('id')
    if (typeof id !== 'string' || !UUID.test(id)) throw new HttpError(400, 'Unknown team.')
    const keys = await sql`
        select receipt_key as key from teams where id = ${id}::uuid
        union all select id_card_key from members where team_id = ${id}::uuid`
    if (!keys.length) throw new HttpError(404, 'This team no longer exists. Refresh the list.')
    await sql`delete from teams where id = ${id}::uuid`
    await removeFiles(keys.map((row) => row.key))
    return json({ deleted: id })
}

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ PATCH: updateTeam, DELETE: deleteTeam })
