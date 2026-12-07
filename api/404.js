// Every /api address without a function of its own is rewritten here (see vercel.json),
// so unknown API paths answer in JSON like the rest of the API.
import { json } from './_lib/http.js'

const notFound = () => json({ error: 'There is no API at this address.' }, 404)

export const GET = notFound
export const HEAD = notFound
export const POST = notFound
export const PUT = notFound
export const PATCH = notFound
export const DELETE = notFound
export const OPTIONS = notFound
