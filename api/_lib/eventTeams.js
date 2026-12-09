// Teams as one event's organisers see them: only teams checked in at the gate that picked the event,
// with that event's own record (present, score, place). No emails, payment details or files.
import { sql } from './db.js'
import { colleges } from './teams.js'

const shape = (row) => ({
    id: row.id,
    teamName: row.team_name,
    college: colleges(row.members),
    arrivedAt: row.checked_in_at,
    presentAt: row.present_at,
    score: row.score === null ? null : Number(row.score),
    place: row.place,
    members: row.members
})

// every eligible team for the event, by name; or just the one with this id (null if it is not eligible)
export const loadEventTeams = async (eventId, teamId = null) => {
    const rows = await sql`
        select t.id, t.team_name, t.checked_in_at, e.present_at, e.score, e.place,
               json_agg(json_build_object(
                   'position', m.position, 'name', m.name, 'phone', m.phone, 'college', m.college, 'department', m.department, 'year', m.year
               ) order by m.position) as members
        from teams t
        join members m on m.team_id = t.id
        left join event_entries e on e.team_id = t.id and e.event_id = ${eventId}
        where t.checked_in_at is not null and ${eventId} = any(t.events)
          and (${teamId}::uuid is null or t.id = ${teamId}::uuid)
        group by t.id, e.present_at, e.score, e.place
        order by lower(t.team_name)`
    return rows.map(shape)
}
