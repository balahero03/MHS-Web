// Neon Postgres over HTTP: no connection to manage between serverless calls.
import { neon } from '@neondatabase/serverless'

export const sql = neon(process.env.DATABASE_URL)
