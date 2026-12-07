export const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

// reads a JSON body, refusing anything larger than a registration could be
export const readJson = async (request, limit = 20000) => {
    const text = await request.text()
    if (text.length > limit) throw new Error('too large')
    return JSON.parse(text)
}
