// Server-side checks for a registration. They mirror the form, which can be bypassed.
import { CHOICE_LIMIT, YEARS, events, symposium, uploads } from '../../src/data/symposium.js'

const [MIN_TEAM, MAX_TEAM] = symposium.teamSize
const eventIds = new Set(events.map((event) => event.id))
const choiceIds = new Set(events.filter((event) => event.group === 'choice').map((event) => event.id))
const openIds = new Set(events.filter((event) => event.group === 'open' && !event.registrationFull).map((event) => event.id))

// the same switch as the form (VITE_REGISTRATION_OPEN, read here at run time) and the same last date,
// so a request sent straight to the API cannot register while the form is closed
export const registrationOpen = () => process.env.VITE_REGISTRATION_OPEN === 'true' && Date.now() < symposium.registrationCloses

export const SLOTS = ['idCard1', 'idCard2', 'idCard3', 'receipt']
const KEY = /^nmd26\/[0-9a-f-]{36}\/(idCard[1-3]|receipt)\.(jpg|png|pdf)$/

const text = (value, max) => (typeof value === 'string' ? value.trim() : '').slice(0, max + 1)
export const digits = (phone) => phone.replace(/\D/g, '')

// the team's details without its files: used by registration and by organiser edits.
// returns { data } with clean values, or { error } with a message to show
export const checkDetails = (body) => {
    const fail = (error) => ({ error })
    if (!body || typeof body !== 'object') return fail('The form could not be read.')

    const teamName = text(body.teamName, 60)
    const paymentId = text(body.paymentId, 40)
    if (!teamName || teamName.length > 60) return fail('Enter a team name of up to 60 characters.')
    if (!/^[A-Za-z0-9_-]{4,40}$/.test(paymentId)) return fail('Check the Razorpay payment ID.')

    const chosen = Array.isArray(body.events) ? [...new Set(body.events)] : []
    if (!chosen.length || !chosen.every((id) => eventIds.has(id))) return fail('Pick at least one event.')
    if (chosen.filter((id) => choiceIds.has(id)).length !== CHOICE_LIMIT) {
        return fail(`Pick exactly ${CHOICE_LIMIT} of Integration Bee, Ramanujan Problem Solving Competition and Connexions.`)
    }
    if (chosen.some((id) => events.find((event) => event.id === id)?.registrationFull)) return fail('Treasure Hunt has reached its maximum registrations. Choose the Digital Math Challenge.')
    if (chosen.filter((id) => openIds.has(id)).length !== 1) return fail('Pick the Digital Math Challenge.')

    const list = Array.isArray(body.members) ? body.members : []
    if (list.length < MIN_TEAM || list.length > MAX_TEAM) return fail(`A team has ${MIN_TEAM} or ${MAX_TEAM} members.`)
    const members = []
    for (const [i, m] of list.entries()) {
        const who = `Member ${i + 1}`
        const member = {
            name: text(m?.name, 80),
            phone: digits(text(m?.phone, 20)),
            email: text(m?.email, 120).toLowerCase(),
            college: text(m?.college, 150),
            department: text(m?.department, 80),
            year: text(m?.year, 20)
        }
        if (!member.name || member.name.length > 80) return fail(`${who}: enter a name.`)
        if (member.phone.length < 10 || member.phone.length > 15) return fail(`${who}: enter a phone number of 10 to 15 digits.`)
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(member.email) || member.email.length > 120) return fail(`${who}: enter a valid email.`)
        if (!member.college || member.college.length > 150) return fail(`${who}: enter a college.`)
        if (!member.department || member.department.length > 80) return fail(`${who}: enter a department.`)
        if (!YEARS.includes(member.year)) return fail(`${who}: choose a year of study.`)
        members.push(member)
    }
    if (new Set(members.map((m) => m.email)).size < members.length) return fail('Each member needs their own email.')
    if (new Set(members.map((m) => m.phone.slice(-10))).size < members.length) return fail('Each member needs their own phone number.')

    return { data: { teamName, paymentId, events: chosen, members } }
}

// a whole registration: the details plus one uploaded file per member and the receipt
export const checkRegistration = (body) => {
    const { data, error } = checkDetails(body)
    if (error) return { error }
    const { members } = data
    const files = body.files && typeof body.files === 'object' ? body.files : {}
    const needed = [...members.map((_, i) => `idCard${i + 1}`), 'receipt']
    for (const slot of needed) {
        const key = files[slot]
        if (typeof key !== 'string' || !KEY.test(key) || !key.includes(`/${slot}.`)) return { error: 'An upload is missing. Please attach every file again.' }
    }

    return { data: { ...data, files: Object.fromEntries(needed.map((s) => [s, files[s]])) } }
}

// the upload slots a team of this size needs, with each file's type and size
export const checkUploadRequest = (body) => {
    const list = Array.isArray(body?.files) ? body.files : []
    if (!list.length || list.length > SLOTS.length) return { error: 'No files to upload.' }
    const seen = new Set()
    for (const file of list) {
        if (!SLOTS.includes(file?.slot) || seen.has(file.slot)) return { error: 'Unknown upload.' }
        seen.add(file.slot)
        if (!uploads.mime[file.type]) return { error: 'Files must be JPG, PNG or PDF.' }
        if (!Number.isInteger(file.size) || file.size < 1 || file.size > uploads.maxBytes) {
            return { error: `Each file must be at most ${uploads.maxBytes / 1024 / 1024} MB.` }
        }
    }
    return { files: list }
}
