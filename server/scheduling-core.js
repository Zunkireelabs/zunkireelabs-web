// Booking a call without Calendly's own screens, so a person in the contact
// chat and a browser AI (Gemini in Chrome and others) can both book: Calendly's
// embedded calendar shows an "I'm not a robot" check that stops agents.
//
//   GET  /api/slots              open start times for the next 30 days
//   POST /api/book   { name, email, start, timezone }
//                                books one; Calendly sends the usual invite
//
// Calendly still owns the calendar: times come from, and bookings go to, its
// Scheduling API (POST /invitees), using a personal access token in the
// server's CALENDLY_TOKEN with scopes users:read, event_types:read and
// scheduled_events:write. The event is the one at CALENDLY_URL (default: the
// site's 30-minute call). Without a token, or when Calendly refuses (its free
// plan allows 5 API bookings a day), these answer 503 and the chat falls back
// to Calendly's calendar.
//
// Abuse limits: per visitor 30 slot lookups and 3 bookings an hour, one
// booking per email a day, a hidden honeypot field, and the time must be one
// Calendly currently lists as open.
import { limiter, clientIp } from './rate-limit.js';

const API = 'https://api.calendly.com';
const TOKEN = () => process.env.CALENDLY_TOKEN;
const EVENT_URL = () => (process.env.CALENDLY_URL || 'https://calendly.com/yukta-zunkireelabs/30min').replace(/\/+$/, '');
const DAYS = 30; // Calendly allows up to 31 days per lookup

// Office hours for calls, on top of the Calendly account's own availability:
// a slot is offered only if it starts and ends inside them. Default Sunday to
// Friday, 10:00 to 17:00 Nepal time. BOOKING_DAYS uses 0 = Sunday ... 6 = Saturday.
const HOURS_TZ = process.env.BOOKING_TZ || 'Asia/Kathmandu';
const HOURS_DAYS = (process.env.BOOKING_DAYS || '0,1,2,3,4,5').split(',').map(Number);
const [OPEN_MIN, CLOSE_MIN] = (process.env.BOOKING_HOURS || '10:00-17:00').split('-').map((t) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); });
const WEEKDAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
function inOfficeHours(iso, minutes) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: HOURS_TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  const start = Number(parts.hour) * 60 + Number(parts.minute);
  return HOURS_DAYS.includes(WEEKDAY[parts.weekday]) && start >= OPEN_MIN && start + minutes <= CLOSE_MIN;
}

const slotLimit = limiter({ max: 30, windowMs: 3_600_000 });
const bookLimit = limiter({ max: 3, windowMs: 3_600_000 });
// Emails that booked in the last day; only successful bookings count.
const bookedEmails = new Map();
function bookedToday(email) {
  const t = bookedEmails.get(email);
  if (t && Date.now() - t < 86_400_000) return true;
  if (bookedEmails.size > 5_000) for (const [k, v] of bookedEmails) if (Date.now() - v >= 86_400_000) bookedEmails.delete(k);
  return false;
}

// Location kinds Calendly fills in by itself (a video link); anything that
// needs an answer from the invitee (a phone number, an address) is left to
// Calendly's own screen.
const AUTO_LOCATIONS = ['google_conference', 'zoom_conference', 'microsoft_teams_conference', 'webex_conference', 'gotomeeting_conference', 'inbound_call'];

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

class Unavailable extends Error {}

async function calendly(path, opts = {}) {
  const r = await fetch(path.startsWith('http') ? path : API + path, {
    ...opts,
    headers: { Authorization: `Bearer ${TOKEN()}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000)
  });
  const body = await r.json().catch(() => null);
  if (!r.ok) {
    // Calendly's reason only (e.g. "Insufficient scope"), never the request.
    console.error('[scheduling] Calendly answered', r.status, (body && (body.title || body.message)) || '', path.split('?')[0]);
  }
  return { status: r.status, body };
}

// The event type behind CALENDLY_URL, looked up once an hour.
let eventCache = { at: 0, url: '', ev: null };
async function eventType() {
  if (eventCache.ev && eventCache.url === EVENT_URL() && Date.now() - eventCache.at < 3_600_000) return eventCache.ev;
  const me = await calendly('/users/me');
  const user = me.body && me.body.resource && me.body.resource.uri;
  if (!user) throw new Unavailable('no user');
  const list = await calendly('/event_types?active=true&count=100&user=' + encodeURIComponent(user));
  const types = (list.body && list.body.collection) || [];
  const ev = types.find((t) => (t.scheduling_url || '').replace(/\/+$/, '') === EVENT_URL());
  if (!ev) throw new Unavailable('event type not found for ' + EVENT_URL());
  const locs = ev.locations || [];
  let location = null;
  if (locs.length === 1 && AUTO_LOCATIONS.includes(locs[0].kind)) location = { kind: locs[0].kind };
  else if (locs.length) throw new Unavailable('event location needs input from the invitee');
  if (ev.is_paid) throw new Unavailable('paid event');
  eventCache = { at: Date.now(), url: EVENT_URL(), ev: { uri: ev.uri, duration: ev.duration || 30, location } };
  return eventCache.ev;
}

// Open start times, cached for a minute so many visitors share one lookup.
let slotCache = { at: 0, slots: null };
async function openSlots(fresh = false) {
  if (!fresh && slotCache.slots && Date.now() - slotCache.at < 60_000) return slotCache.slots;
  const ev = await eventType();
  const start = new Date(Date.now() + 5 * 60_000).toISOString();
  const end = new Date(Date.now() + DAYS * 86_400_000).toISOString();
  const r = await calendly(`/event_type_available_times?event_type=${encodeURIComponent(ev.uri)}&start_time=${start}&end_time=${end}`);
  if (r.status !== 200) throw new Unavailable('available times ' + r.status);
  const slots = ((r.body && r.body.collection) || [])
    .filter((s) => s.status === 'available' && s.start_time && inOfficeHours(s.start_time, ev.duration))
    .map((s) => s.start_time)
    .sort();
  slotCache = { at: Date.now(), slots };
  return slots;
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > 4000) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

// Old IANA names some browsers still report, mapped to the current ones.
const TZ_ALIASES = { 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Asia/Rangoon': 'Asia/Yangon', 'Europe/Kiev': 'Europe/Kyiv' };
const validTz = (tz) => { try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch { return false; } };

export async function handleSlots(req, res) {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return send(res, 405, { error: 'Method not allowed' }); }
  if (slotLimit(clientIp(req))) return send(res, 429, { error: 'Too many requests' });
  if (!TOKEN()) return send(res, 503, { error: 'Booking is not configured', book_url: EVENT_URL() });
  try {
    const ev = await eventType();
    const slots = await openSlots();
    return send(res, 200, { duration_minutes: ev.duration, timezone: 'UTC', slots, book_url: EVENT_URL() });
  } catch (err) {
    console.error('[scheduling] slots unavailable:', err.message);
    return send(res, 503, { error: 'Booking is unavailable right now', book_url: EVENT_URL() });
  }
}

export async function handleBook(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return send(res, 405, { error: 'Method not allowed' }); }
  if (!String(req.headers['content-type'] || '').startsWith('application/json')) return send(res, 415, { error: 'Send JSON' });
  const ip = clientIp(req);
  if (bookLimit(ip)) return send(res, 429, { error: 'Too many bookings. Please try again later.' });

  let b;
  try { b = await readJson(req); } catch { return send(res, 400, { error: 'Bad request' }); }
  if (!b || typeof b !== 'object') return send(res, 400, { error: 'Bad request' });
  if (b.website) return send(res, 200, { ok: true }); // honeypot: pretend it worked

  const name = typeof b.name === 'string' ? b.name.trim().replace(/\s+/g, ' ') : '';
  const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
  const start = typeof b.start === 'string' ? b.start : '';
  const tzIn = typeof b.timezone === 'string' ? (TZ_ALIASES[b.timezone] || b.timezone) : '';
  const timezone = tzIn && validTz(tzIn) ? tzIn : 'UTC';
  if (!name || name.length > 80 || !/^[\p{L}][\p{L}\p{M} .'-]*$/u.test(name)) return send(res, 400, { error: 'Please give a name, using letters.' });
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return send(res, 400, { error: 'Please give a valid email.' });
  if (isNaN(Date.parse(start))) return send(res, 400, { error: 'Please choose one of the open times from /api/slots.' });
  if (!TOKEN()) return send(res, 503, { error: 'Booking is not configured', book_url: EVENT_URL() });

  try {
    const ev = await eventType();
    const wanted = new Date(start).toISOString().replace('.000Z', 'Z');
    const open = await openSlots(true);
    const slot = open.find((s) => new Date(s).getTime() === new Date(start).getTime());
    if (!slot) return send(res, 409, { error: 'That time is no longer open. Please choose another.', slots: open.slice(0, 20) });
    if (bookedToday(email)) return send(res, 429, { error: 'This email already booked a call today. Check your inbox for the invite.' });

    const body = {
      event_type: ev.uri,
      start_time: wanted,
      invitee: { name, email, timezone },
      ...(ev.location ? { location: ev.location } : {}),
      // Calendly rejects a tracking object unless every field is present.
      tracking: { utm_source: 'zunkireelabs.com', utm_medium: 'contact-chat', utm_campaign: null, utm_content: null, utm_term: null, salesforce_uuid: null }
    };
    const r = await calendly('/invitees', { method: 'POST', body: JSON.stringify(body) });
    if (r.status === 404) { slotCache.at = 0; return send(res, 409, { error: 'That time was just taken. Please choose another.' }); }
    if (r.status !== 201 && r.status !== 200) {
      return send(res, 503, { error: 'Booking is unavailable right now', book_url: EVENT_URL() });
    }
    slotCache.at = 0;
    bookedEmails.set(email, Date.now());
    const inv = r.body && r.body.resource;
    const endTime = new Date(new Date(slot).getTime() + ev.duration * 60_000).toISOString();
    return send(res, 200, {
      ok: true,
      start: slot,
      end: endTime,
      duration_minutes: ev.duration,
      cancel_url: (inv && inv.cancel_url) || null,
      reschedule_url: (inv && inv.reschedule_url) || null
    });
  } catch (err) {
    console.error('[scheduling] booking failed:', err.message);
    return send(res, 503, { error: 'Booking is unavailable right now', book_url: EVENT_URL() });
  }
}
