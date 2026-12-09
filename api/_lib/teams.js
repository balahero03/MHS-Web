// Teams as the organiser page sees them. File keys stay on the server:
// the page asks /api/nmd/admin/file for a short-lived link when it shows a file.
import { sql } from './db.js'

// the team's colleges, for lists and search: each different one once (ignoring case and spacing), in member order
export const colleges = (members) => {
    const seen = new Map()
    for (const { college } of members) {
        const key = college.toLowerCase().replace(/\s+/g, ' ').trim()
        if (!seen.has(key)) seen.set(key, college)
    }
    return [...seen.values()].join(' · ')
}

const shape = (row) => ({
    id: row.id,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    teamName: row.team_name,
    college: colleges(row.members),
    events: row.events,
    paymentId: row.payment_id,
    paymentStatus: row.payment_status,
    checkedInAt: row.checked_in_at,
    receiptType: fileType(row.receipt_key),
    members: row.members.map(({ idCardKey, ...member }) => ({ ...member, idCardType: fileType(idCardKey) }))
})

// 'pdf' or 'image', from the stored file name
export const fileType = (key) => (key.endsWith('.pdf') ? 'pdf' : 'image')

// every team, newest first; or just the one with this id (null if there is none)
export const loadTeams = async (id = null) => {
    const rows = await sql`
        select t.id, t.created_at, t.updated_at, t.team_name, t.events, t.payment_id,
               t.payment_status, t.checked_in_at, t.receipt_key,
               json_agg(json_build_object(
                   'position', m.position, 'name', m.name, 'phone', m.phone, 'email', m.email, 'college', m.college,
                   'department', m.department, 'year', m.year, 'idCardKey', m.id_card_key
               ) order by m.position) as members
        from teams t join members m on m.team_id = t.id
        where ${id}::uuid is null or t.id = ${id}::uuid
        group by t.id
        order by t.created_at desc`
    return rows.map(shape)
}

export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/
