// Per-client rate limits kept in Postgres, so they hold across every serverless instance.
import { createHmac } from 'node:crypto'
import { sql } from './db.js'
import { HttpError } from './http.js'

// Vercel sets x-real-ip and x-forwarded-for itself, so a visitor cannot choose them
const clientIp = (request) => request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown'

// the address is stored only as a keyed hash
export const clientId = (request) => createHmac('sha256', process.env.SESSION_SECRET ?? 'mhs').update(clientIp(request)).digest('base64url').slice(0, 22)

// counts this request; past `max` in the last `minutes` it is refused with 429
export const rateLimit = async (request, bucket, max, minutes, message) => {
    const client = clientId(request)
    const [, , [{ count }]] = await sql.transaction([
        sql`delete from rate_hits where at < now() - interval '1 day'`,
        sql`insert into rate_hits (bucket, client) values (${bucket}, ${client})`,
        sql`select count(*)::int as count from rate_hits
            where bucket = ${bucket} and client = ${client} and at > now() - make_interval(mins => ${minutes})`
    ])
    if (count > max) throw new HttpError(429, message ?? `Too many requests. Please try again in ${minutes} minutes.`)
    return client
}

// forgets a client's hits, e.g. after a correct password
export const clearLimit = (bucket, client) => sql`delete from rate_hits where bucket = ${bucket} and client = ${client}`
