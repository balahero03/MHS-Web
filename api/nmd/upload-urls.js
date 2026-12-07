// POST /api/nmd/upload-urls
// { files: [{ slot: 'idCard1' | 'idCard2' | 'idCard3' | 'receipt', type, size }] }
// → { uploads: [{ slot, key, url, fields }] }: the browser posts each file straight to storage,
// which keeps large files off this function (Vercel limits a request body to 4.5 MB).
import { randomUUID } from 'node:crypto'
import { uploads } from '../../src/data/symposium.js'
import { HttpError, json, readJson, route } from '../_lib/http.js'
import { checkUploadRequest, registrationOpen } from '../_lib/rules.js'
import { rateLimit } from '../_lib/limits.js'
import { uploadForm } from '../_lib/storage.js'

async function uploadUrls(request) {
    if (!registrationOpen()) throw new HttpError(403, 'Registration is closed.')
    const body = await readJson(request)
    // a team needs one set of links, a few more if it retries; this stops anyone filling the bucket
    await rateLimit(request, 'upload-urls', 20, 60, 'Too many upload attempts from your connection. Please try again in an hour.')
    const { files, error } = checkUploadRequest(body)
    if (error) return json({ error }, 400)

    const folder = `nmd26/${randomUUID()}`
    const forms = await Promise.all(files.map(async ({ slot, type }) => {
        const key = `${folder}/${slot}.${uploads.mime[type]}`
        const { url, fields } = await uploadForm(key, type, uploads.maxBytes)
        return { slot, key, url, fields }
    }))
    return json({ uploads: forms })
}

export const { GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS } = route({ POST: uploadUrls })
