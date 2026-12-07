// POST /api/nmd/upload-urls
// { files: [{ slot: 'idCard1' | 'idCard2' | 'idCard3' | 'receipt', type, size }] }
// → { uploads: [{ slot, key, url, fields }] }: the browser posts each file straight to storage,
// which keeps large files off this function (Vercel limits a request body to 4.5 MB).
import { randomUUID } from 'node:crypto'
import { uploads } from '../../src/data/symposium.js'
import { json, readJson } from '../_lib/http.js'
import { checkUploadRequest } from '../_lib/rules.js'
import { uploadForm } from '../_lib/storage.js'

export async function POST(request) {
    let body
    try {
        body = await readJson(request)
    } catch {
        return json({ error: 'The request could not be read.' }, 400)
    }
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
