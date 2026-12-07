// One event's page, for that event's login or the main organisers (see _lib/auth.js):
//   GET   ?event=<id>  → { event, teams }: teams checked in at the gate that picked this event
//   PATCH { event, team, present: true | false }  marks the team at this event's venue
//   PATCH { event, team, score: number | null }   needs the team to be present
//   PATCH { event, team, place: 1 | 2 | 3 | null } needs the team to be present; one team per place
// Each PATCH answers { team } as it now is.
import { eventIds, requireEvent } from '../../_lib/auth.js'
import { sql } from '../../_lib/db.js'
import { HttpError, json, readJson, route } from '../../_lib/http.js'
import { loadEventTeams } from '../../_lib/eventTeams.js'
import { UUID } from '../../_lib/teams.js'

const checkEvent = (id) => {
    if (!eventIds.includes(id)) throw new HttpError(404, 'There is no such event.')
    return id
}

async function listTeams(request) {
    const event = checkEvent(new URL(request.url).searchParams.get('event'))
    requireEvent(request, event)
    return json({ event, teams: await loadEventTeams(event) })
}

async function updateEntry(request) {
    const body = await readJson(request, 2000)
    const event = checkEvent(body?.event)
    requireEvent(request, event)
    if (typeof body.team !== 'string' || !UUID.test(body.team)) throw new HttpError(400, 'Unknown team.')
    const [team] = await loadEventTeams(event, body.team)
    if (!team) throw new HttpError(404, 'This team is not checked in for this event. Refresh the list.')

    if ('present' in body) {
        if (typeof body.present !== 'boolean') throw new HttpError(400, 'Say whether the team is here.')
        if (body.present) {
            await sql`
                insert into event_entries (team_id, event_id, present_at) values (${team.id}::uuid, ${event}, now())
                on conflict (team_id, event_id) do update set present_at = coalesce(event_entries.present_at, now()), updated_at = now()`
        } else if (team.score !== null || team.place !== null) {
            throw new HttpError(409, 'Clear this team’s score and place first.')
        } else {
            await sql`update event_entries set present_at = null, updated_at = now() where team_id = ${team.id}::uuid and event_id = ${event} and score is null and place is null`
        }
    } else if ('score' in body || 'place' in body) {
        const field = 'score' in body ? 'score' : 'place'
        const value = body[field]
        if (field === 'score' && value !== null && !(typeof value === 'number' && Number.isFinite(value) && Math.abs(value) <= 99999)) {
            throw new HttpError(400, 'Enter a score between -99999 and 99999.')
        }
        if (field === 'place' && value !== null && ![1, 2, 3].includes(value)) throw new HttpError(400, 'A place is 1st, 2nd or 3rd.')
        const clean = field === 'score' && value !== null ? Math.round(value * 100) / 100 : value
        try {
            const done = field === 'score'
                ? await sql`update event_entries set score = ${clean}, updated_at = now() where team_id = ${team.id}::uuid and event_id = ${event} and present_at is not null returning team_id`
                : await sql`update event_entries set place = ${clean}, updated_at = now() where team_id = ${team.id}::uuid and event_id = ${event} and present_at is not null returning team_id`
            if (!done.length) throw new HttpError(409, 'Mark the team present first.')
        } catch (failure) {
            if (failure?.code === '23505') throw new HttpError(409, 'Another team already holds that place. Clear it there first.')
            throw failure
        }
    } else {
        throw new HttpError(400, 'Nothing to change.')
    }
    return json({ team: (await loadEventTeams(event, team.id))[0] })
}

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ GET: listTeams, PATCH: updateEntry })
