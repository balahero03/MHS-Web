# MHS website

The Mathematics Honor Society site: React + Vite, hosted on Vercel.

```bash
npm install
npm run dev      # site and /api routes on http://localhost:5173
npm run build
npm run lint
```

## NMD'26 registration backend

Registrations go through Vercel functions in `api/` to Neon (project `mhs-web`, region `aws-ap-southeast-1`, Singapore):

- **Postgres:** tables `teams` and `members` (`db/schema.sql`). Unique indexes block a repeated team name, payment ID, member email or phone.
- **Object Storage:** private bucket `nmd-uploads` (declared in `neon.ts`) holds ID cards and payment receipts.

| Route | What it does |
| --- | --- |
| `POST /api/nmd/upload-urls` | Signs one upload form per file (JPG, PNG or PDF, up to 5 MB, valid 10 minutes). The browser uploads straight to storage, so files never pass through Vercel's 4.5 MB request limit. |
| `POST /api/nmd/register` | Checks the registration against the same rules as the form (`src/data/symposium.js`), checks every file arrived, then saves the team and its members in one transaction. |
| `POST /api/nmd/admin/login` | `{ username, password }` → an 8-hour HttpOnly session cookie. Five tries per 15 minutes per address. |
| `POST /api/nmd/admin/logout` | Ends the session. |
| `GET /api/nmd/admin/teams` | Lists every registration with its payment status and arrival. Needs the session cookie. Used by the organiser page at `/nmd26/admin`. |
| `GET /api/nmd/admin/file?team=&slot=` | A ten-minute link to one ID card (`idCard1`–`idCard3`) or the `receipt`, for the preview in the organiser panel. |
| `PATCH /api/nmd/admin/team` | `{ id, paymentStatus }`, `{ id, checkedIn }` or `{ id, details }` (same rules as the form). Returns the updated team. |
| `DELETE /api/nmd/admin/team?id=` | Removes a team, its members and its files. |

### Environment variables

Locally these live in `.env.local` (never committed); `neon env pull` refreshes the Neon ones. On Vercel, set them under Project → Settings → Environment Variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Neon pooled connection string |
| `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_ENDPOINT_URL_S3`, `AWS_REGION` | Neon Object Storage credentials |
| `ADMIN_USERNAME` | Organiser username for `/nmd26/admin` (not case-sensitive) |
| `ADMIN_PASSWORD` | Organiser password for `/nmd26/admin` |
| `SESSION_SECRET` | At least 32 random characters that sign admin sessions (`openssl rand -base64 48`). Changing it, the username or the password signs everyone out |
| `VITE_REGISTRATION_OPEN` | `true` to open registration; anything else shows "Registration opens soon". The API reads the same setting, and both close by themselves after `registrationCloses` in `src/data/symposium.js` (end of 23 December IST). Redeploy after changing it |

### Changing the database

Edit `db/schema.sql` (keep every statement re-runnable), then:

```bash
psql "$DATABASE_URL_UNPOOLED" -f db/schema.sql
```
