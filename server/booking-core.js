// GET /api/booking?event=https://api.calendly.com/scheduled_events/<id>
// The day and time of a call just booked through the Calendly panel in the
// contact chat (partials/concierge.njk), so the chat can confirm it.
//
// Calendly tells the page only the booking's link, not its time; reading the
// time needs Calendly's API and a personal access token, which lives only in
// the server's CALENDLY_TOKEN environment variable. Returns the start and end
// time and nothing else (no names, emails or meeting links). Without a token
// it answers 503 and the chat confirms the booking without the time.
import { limiter, clientIp } from './rate-limit.js';

const TOKEN = () => process.env.CALENDLY_TOKEN;
const EVENT_URI = /^https:\/\/api\.calendly\.com\/scheduled_events\/[A-Za-z0-9-]{8,64}$/;
const perHour = limiter({ max: 30, windowMs: 3_600_000 });

function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

export async function handleBooking(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return send(res, 405, { error: 'Method not allowed' });
  }
  if (perHour(clientIp(req))) return send(res, 429, { error: 'Too many requests' });
  const uri = new URL(req.url, 'http://localhost').searchParams.get('event') || '';
  if (!EVENT_URI.test(uri)) return send(res, 400, { error: 'Bad event' });
  if (!TOKEN()) return send(res, 503, { error: 'Booking lookup is not configured' });

  try {
    const r = await fetch(uri, {
      headers: { Authorization: `Bearer ${TOKEN()}` },
      signal: AbortSignal.timeout(5000)
    });
    if (!r.ok) {
      // Calendly's reason (e.g. "Insufficient scope"), never the response itself.
      const why = await r.json().then((b) => b && b.title, () => '');
      console.error('[booking] Calendly answered', r.status, why || '');
      return send(res, r.status === 404 ? 404 : 502, { error: 'Lookup failed' });
    }
    const data = await r.json();
    const ev = data && data.resource;
    if (!ev || ev.status !== 'active' || !ev.start_time) return send(res, 404, { error: 'Not found' });
    return send(res, 200, { start: ev.start_time, end: ev.end_time || null });
  } catch (err) {
    console.error('[booking] lookup failed:', err?.message || err);
    return send(res, 502, { error: 'Lookup failed' });
  }
}
