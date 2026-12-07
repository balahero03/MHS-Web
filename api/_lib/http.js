export const json = (body, status = 200, headers = {}) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

// reads a JSON body, refusing anything larger than a registration could be
export const readJson = async (request, limit = 20000) => {
    const text = await request.text()
    if (text.length > limit) throw new Error('too large')
    return JSON.parse(text)
}

const METHODS = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']

// Turns { POST: handler } into one export per HTTP method, so a route never answers with an empty body:
// OPTIONS lists what is allowed, and any other unlisted method gets a JSON 405.
// Use it as: export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ POST: ... })
export const route = (handlers) => {
    const allow = [...Object.keys(handlers), 'OPTIONS'].join(', ')
    const handle = (request) => {
        if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: { Allow: allow } })
        const handler = handlers[request.method]
        if (!handler) return json({ error: `This address only accepts ${allow}.` }, 405, { Allow: allow })
        return handler(request)
    }
    return Object.fromEntries(METHODS.map((method) => [method, handle]))
}
