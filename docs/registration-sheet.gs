/**
 * Saves NMD'26 registrations from the website into a Google Sheet.
 *
 * Setup (about five minutes, using the society's Google account):
 *  1. Create a new Google Sheet, then open Extensions > Apps Script.
 *  2. Replace the code there with this file and save.
 *  3. Deploy > New deployment > type "Web app".
 *       Execute as: Me.   Who has access: Anyone.
 *  4. Authorise it, then copy the web app URL (it ends in /exec).
 *  5. In the website project, create a file named .env containing
 *       VITE_REGISTRATION_ENDPOINT=<that URL>
 *     or add the same variable in the hosting settings, then rebuild and redeploy.
 *
 * The sheet holds personal details: share it only with the organisers.
 */
const HEADINGS = ['Received', 'Name', 'Email', 'Phone', 'College', 'Department', 'Year', 'Events', 'Teammates']

// stops a value such as "=HYPERLINK(...)" from being run as a formula
const clean = (value, limit) => {
  const text = String(value || '').trim().slice(0, limit || 300)
  return /^[=+\-@]/.test(text) ? "'" + text : text
}

const reply = (body) => ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON)

function doPost(request) {
  const lock = LockService.getScriptLock()
  try {
    const data = JSON.parse(request.postData.contents)
    if (data.website) return reply({ ok: true }) // spam trap: pretend it worked
    const events = Array.isArray(data.events) ? data.events : []
    if (!data.name || !data.email || !data.phone || !events.length) return reply({ ok: false, error: 'missing fields' })

    lock.waitLock(20000)
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0]
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADINGS)
    sheet.appendRow([
      new Date(), clean(data.name, 80), clean(data.email, 120), clean(data.phone, 20), clean(data.college, 120),
      clean(data.department, 80), clean(data.year, 20), clean(events.join(', ')), clean(data.teammates)
    ])
    return reply({ ok: true })
  } catch (error) {
    return reply({ ok: false, error: String(error) })
  } finally {
    lock.releaseLock()
  }
}
