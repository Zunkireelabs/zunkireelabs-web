// Booking a call for the contact chat and for browser AIs.
//
//   GET  /api/slots              open start times for the next 30 days
//   POST /api/book   { name, email, start, timezone }
//                                books one; Google emails the invite
//
// Times and bookings come from Google Calendar (google-calendar.js). Without
// the GOOGLE_* variables, or when Google fails, these answer 503 and the chat
// asks the visitor to email instead.
//
// Abuse limits: per visitor 30 slot lookups and 3 bookings an hour, one
// booking per email a day, a daily cap on invites, a hidden honeypot field,
// and the time must be one currently open.
import { limiter, clientIp } from './rate-limit.js';
import { googleConfigured, freeSlots, createEvent } from './google-calendar.js';

const DAYS = 30; // how far ahead a call can be booked
const MEETING_MINUTES = 30;
const NOTICE_MINUTES = 60; // earliest a booking can start
// Cap the invites sent in a day, whoever asks.
const DAILY_CAP = Number(process.env.BOOKING_DAILY_CAP) || 20;

// Office hours for calls: a slot is offered only if it starts and ends inside
// them and the calendar is free. Default Sunday to
// Friday, 10:00 to 17:00 Nepal time. BOOKING_DAYS uses 0 = Sunday ... 6 = Saturday.
const HOURS_TZ = process.env.BOOKING_TZ || 'Asia/Kathmandu';
const HOURS_DAYS = (process.env.BOOKING_DAYS || '0,1,2,3,4,5').split(',').map(Number);
const [OPEN_MIN, CLOSE_MIN] = (process.env.BOOKING_HOURS || '10:00-17:00').split('-').map((t) => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0); });
const WEEKDAY = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
// `step` (minutes) also requires the start to fall that far apart from opening time.
function inOfficeHours(iso, minutes, step = 0) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: HOURS_TZ, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
  const start = Number(parts.hour) * 60 + Number(parts.minute);
  return HOURS_DAYS.includes(WEEKDAY[parts.weekday]) && start >= OPEN_MIN && start + minutes <= CLOSE_MIN && (!step || (start - OPEN_MIN) % step === 0);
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

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let size = 0; const chunks = [];
    req.on('data', (c) => { size += c.length; if (size > 4000) { reject(new Error('too big')); req.destroy(); } else chunks.push(c); });
    req.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || 'null')); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

const openSlots = () => freeSlots({ days: DAYS, minutes: MEETING_MINUTES, noticeMinutes: NOTICE_MINUTES, allowed: (iso, minutes) => inOfficeHours(iso, minutes, minutes) });
let slotCache = { at: 0, slots: null };
async function cachedSlots() {
  if (slotCache.slots && Date.now() - slotCache.at < 60_000) return slotCache.slots;
  slotCache = { at: Date.now(), slots: await openSlots() };
  return slotCache.slots;
}

// One booking at a time, so two visitors cannot both take a time.
let queue = Promise.resolve();
const oneAtATime = (job) => { const run = queue.then(job); queue = run.catch(() => {}); return run; };
let day = { date: '', count: 0 };

function book(res, { name, email, start, timezone }) {
  return oneAtATime(async () => {
    const today = new Date().toISOString().slice(0, 10);
    if (day.date !== today) day = { date: today, count: 0 };
    const open = await openSlots();
    const slot = open.find((s) => new Date(s).getTime() === new Date(start).getTime());
    if (!slot) return send(res, 409, { error: 'That time is no longer open. Please choose another.', slots: open.slice(0, 20) });
    if (bookedToday(email)) return send(res, 429, { error: 'This email already booked a call today. Check your inbox for the invite.' });
    if (day.count >= DAILY_CAP) return send(res, 503, { error: 'Booking is unavailable right now' });
    const { end } = await createEvent({ name, email, start: slot, minutes: MEETING_MINUTES, timezone });
    day.count += 1;
    slotCache.at = 0;
    bookedEmails.set(email, Date.now());
    return send(res, 200, { ok: true, start: slot, end, duration_minutes: MEETING_MINUTES });
  });
}

// Old IANA names some browsers still report, mapped to the current ones.
const TZ_ALIASES = { 'Asia/Katmandu': 'Asia/Kathmandu', 'Asia/Calcutta': 'Asia/Kolkata', 'Asia/Saigon': 'Asia/Ho_Chi_Minh', 'Asia/Rangoon': 'Asia/Yangon', 'Europe/Kiev': 'Europe/Kyiv' };
const validTz = (tz) => { try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch { return false; } };

export async function handleSlots(req, res) {
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return send(res, 405, { error: 'Method not allowed' }); }
  if (slotLimit(clientIp(req))) return send(res, 429, { error: 'Too many requests' });
  if (!googleConfigured()) return send(res, 503, { error: 'Booking is not configured' });
  try {
    return send(res, 200, { duration_minutes: MEETING_MINUTES, timezone: 'UTC', slots: await cachedSlots() });
  } catch (err) {
    console.error('[scheduling] slots unavailable:', err.message);
    return send(res, 503, { error: 'Booking is unavailable right now' });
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
  if (!googleConfigured()) return send(res, 503, { error: 'Booking is not configured' });

  try {
    return await book(res, { name, email, start, timezone });
  } catch (err) {
    console.error('[scheduling] booking failed:', err.message);
    return send(res, 503, { error: 'Booking is unavailable right now' });
  }
}
