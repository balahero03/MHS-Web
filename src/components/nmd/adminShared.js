// Pieces shared by the organiser pages: /nmd26/admin (everything) and /nmd26/admin/<event> (one event).
import { events } from '../../data/symposium'

export const eventById = Object.fromEntries(events.map((event) => [event.id, event]))
export const SHORT = { 'integration-bee': 'Integration Bee', ramanujan: 'Ramanujan', 'treasure-hunt': 'Treasure Hunt', connexions: 'Connexions', digital: 'Digital' }

export const when = (iso) => new Date(iso).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
export const time = (iso) => new Date(iso).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })
export const tel = (phone) => `tel:+${phone.length === 10 ? `91${phone}` : phone}`

// the organiser API: errors carry the server's sentence and the HTTP status
export const api = async (path, { method = 'GET', body } = {}) => {
    const response = await fetch(`/api/nmd/admin/${path}`, body === undefined
        ? { method }
        : { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const result = await response.json().catch(() => ({}))
    if (!response.ok) throw Object.assign(new Error(result.error ?? 'Something went wrong. Please try again.'), { status: response.status })
    return result
}

// a cell starting with = + - @ would run as a formula in Excel or Sheets, so it is quoted as text
export const csvCell = (value) => {
    const text = String(value ?? '')
    return `"${(/^[=+\-@\t\r]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"`
}
export const csvText = (rows) => rows.map((row) => row.map(csvCell).join(',')).join('\r\n')

export const download = (name, text) => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }))
    link.download = name
    link.click()
    URL.revokeObjectURL(link.href)
}

// organiser pages stay out of search engines (vercel.json says so too)
export const noIndex = () => {
    const tag = document.createElement('meta')
    tag.name = 'robots'
    tag.content = 'noindex'
    document.head.append(tag)
    return () => tag.remove()
}
