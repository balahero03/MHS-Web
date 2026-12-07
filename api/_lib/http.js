export const json = (body, status = 200, headers = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

// an error whose message is safe to show the visitor
export class HttpError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}

// reads a JSON body of at most `limit` bytes; anything else is refused before it is parsed
export const readJson = async (request, limit = 20000) => {
    const type = request.headers.get('content-type') ?? ''
    if (!/^application\/json\s*(;|$)/i.test(type)) throw new HttpError(415, 'Send the request as JSON.')
    if (Number(request.headers.get('content-length')) > limit) throw new HttpError(413, 'The request is too large.')
    const bytes = await request.arrayBuffer()
    if (bytes.byteLength > limit) throw new HttpError(413, 'The request is too large.')
    try {
        return JSON.parse(new TextDecoder().decode(bytes))
    } catch {
        throw new HttpError(400, 'The request could not be read.')
    }
}

// a browser posting from another site sends its own Origin: only this site's pages may write
const sameSite = (request) => {
    const origin = request.headers.get('origin')
    if (!origin) return true // not a browser form or fetch from another site
    try {
        return new URL(origin).host === (request.headers.get('x-forwarded-host') ?? request.headers.get('host'))
    } catch {
        return false
    }
}

const METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']

// Turns { POST: handler } into one export per HTTP method, so a route never answers with an empty body:
// OPTIONS lists what is allowed, and any other unlisted method gets a JSON 405.
// Use it as: export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ POST: ... })
export const route = (handlers) => {
    const allow = [...Object.keys(handlers), 'OPTIONS'].join(', ')
    const handle = async (request) => {
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { Allow: allow } })
        const handler = handlers[request.method]
        if (!handler) return json({ error: `This address only accepts ${allow}.` }, 405, { Allow: allow })
        if (!['GET', 'HEAD'].includes(request.method) && !sameSite(request)) return json({ error: 'Requests from other websites are not accepted.' }, 403)
        try {
            return await handler(request)
        } catch (error) {
            if (error instanceof HttpError) return json({ error: error.message }, error.status)
            // database or storage trouble: details go to the server log, never to the visitor
            console.error(`${request.method} ${new URL(request.url).pathname} failed`, error)
            return json({ error: 'Something went wrong on our side. Please try again in a few minutes.' }, 500)
        }
    }
    return Object.fromEntries(METHODS.map((method) => [method, handle]))
}
