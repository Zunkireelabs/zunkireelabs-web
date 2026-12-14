// Open times and bookings from a Google Calendar (used by scheduling-core.js).
// Needs GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and GOOGLE_REFRESH_TOKEN
// (scopes calendar.events and calendar.freebusy; get them with
// scripts/google-calendar.mjs). GOOGLE_CALENDAR_ID picks the calendar that is
// checked and booked, default the signed-in account's own.
import { randomUUID } from 'node:crypto';

const API = 'https://www.googleapis.com/calendar/v3';
const CALENDAR = () => process.env.GOOGLE_CALENDAR_ID || 'primary';

export const googleConfigured = () =>
  !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET && process.env.GOOGLE_REFRESH_TOKEN);

let access = { token: '', expires: 0 };
async function accessToken() {
  if (access.token && Date.now() < access.expires) return access.token;
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      refresh_token: process.env.GOOGLE_REFRESH_TOKEN,
      grant_type: 'refresh_token'
    }),
    signal: AbortSignal.timeout(8000)
  });
  const body = await r.json().catch(() => null);
  if (!r.ok || !body?.access_token) throw new Error('Google sign-in failed: ' + (body?.error || r.status));
  access = { token: body.access_token, expires: Date.now() + (body.expires_in - 60) * 1000 };
  return access.token;
}

async function google(path, payload) {
  const r = await fetch(API + path, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8000)
  });
  const body = await r.json().catch(() => null);
  // Google's reason only, never the request (it holds the visitor's details).
  if (!r.ok) throw new Error(`Google Calendar answered ${r.status} ${body?.error?.message || ''}`);
  return body;
}

// Start times (UTC ISO) of `minutes` length that pass `allowed` (office hours)
// and overlap nothing on the calendar. Candidates are every quarter hour;
// `allowed` keeps the ones that start on the local half hour.
export async function freeSlots({ days, minutes, noticeMinutes, allowed }) {
  const from = Date.now() + noticeMinutes * 60_000;
  const to = Date.now() + days * 86_400_000;
  const body = await google('/freeBusy', {
    timeMin: new Date(from).toISOString(),
    timeMax: new Date(to).toISOString(),
    items: [{ id: CALENDAR() }]
  });
  const calendar = body?.calendars?.[CALENDAR()];
  // An unreadable calendar must not look like a free one.
  if (!calendar || calendar.errors?.length) throw new Error('Google Calendar cannot read ' + CALENDAR());
  const busy = calendar.busy.map((b) => [Date.parse(b.start), Date.parse(b.end)]);
  const slots = [];
  const quarter = 900_000;
  for (let t = Math.ceil(from / quarter) * quarter; t + minutes * 60_000 <= to; t += quarter) {
    const end = t + minutes * 60_000;
    const iso = new Date(t).toISOString();
    if (allowed(iso, minutes) && !busy.some(([s, e]) => t < e && end > s)) slots.push(iso);
  }
  return slots;
}

// Creates the meeting with a Meet link; Google emails the invite to the guest.
export async function createEvent({ name, email, start, minutes, timezone }) {
  const end = new Date(Date.parse(start) + minutes * 60_000).toISOString();
  await google(`/calendars/${encodeURIComponent(CALENDAR())}/events?conferenceDataVersion=1&sendUpdates=all`, {
    summary: `Zunkiree Labs call: ${name}`,
    description: 'Booked through the contact chat on zunkireelabs.com.',
    start: { dateTime: start },
    end: { dateTime: end },
    attendees: [{ email, displayName: name }],
    guestsCanInviteOthers: false,
    extendedProperties: { private: { visitorTimezone: timezone } },
    conferenceData: { createRequest: { requestId: randomUUID(), conferenceSolutionKey: { type: 'hangoutsMeet' } } }
  });
  return { end };
}
