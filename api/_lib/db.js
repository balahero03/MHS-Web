// Neon Postgres over HTTP: no connection to manage between serverless calls.
import { neon } from '@neondatabase/serverless'

export const sql = neon(process.env.DATABASE_URL)

// what each unique index means, for registrations and organiser edits
const duplicates = {
    teams_name_unique: 'That team name is already taken. Please choose another.',
    teams_payment_unique: 'This payment ID has already been used for a registration.',
    members_email_unique: 'One of these emails is already registered in another team.',
    members_phone_unique: 'One of these phone numbers is already registered in another team.',
    teams_receipt_key_key: 'This upload was already used. Please attach your files again.',
    members_id_card_key_key: 'This upload was already used. Please attach your files again.'
}

// the message for a unique-index clash, or null for any other error
export const duplicateMessage = (error) => (error?.code === '23505' && duplicates[error.constraint]) || null
