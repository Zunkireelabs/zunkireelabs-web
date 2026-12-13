// Standalone Node server for the lead-form submission proxy — this is what
// actually runs in production/staging. zunkireelabs.com is a static site
// served by nginx on a VPS (see nginx/static.conf), which has no Node
// runtime of its own, so api/submit-lead.js's Vercel-function form only ever
// works on Vercel PR preview deployments. This sidecar runs as its own
// Docker container (see docker-compose.yml's `api` service) on the same
// internal Docker network as the nginx container, which proxy_passes
// requests under /api/ here.
import http from 'node:http';
import { proxyLeadSubmission, resolveFormKey } from './lead-proxy-core.js';
import { checkEmailDomain } from './email-check-core.js';
import { handleConcierge } from './concierge-core.js';
import { handleBooking } from './booking-core.js';
import { handleSlots, handleBook } from './scheduling-core.js';
import { limiter, clientIp } from './rate-limit.js';

// Per visitor (see server/rate-limit.js). A real visitor sends one or two
// leads and a handful of email checks; a script sending more is turned away.
const leadLimit = limiter({ max: 10, windowMs: 3_600_000 });
const emailCheckLimit = limiter({ max: 60, windowMs: 3_600_000 });
const TOO_MANY = JSON.stringify({ error: 'Too many requests. Please try again later.' });

const PORT = process.env.PORT || 3001;
const TOKEN = process.env.EDGEX_CRM_TOKEN;

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  // Docker healthcheck target (docker-compose.yml) — no auth/CRM dependency,
  // just confirms the process is alive and accepting connections.
  if (url.pathname === '/health') {
    res.writeHead(200, { 'Content-Type': 'text/plain' });
    return res.end('ok');
  }

  // POST /api/concierge: the AI contact chat (server/concierge-core.js has
  // its own per-visitor limits and a daily cap on AI replies).
  if (url.pathname === '/api/concierge') {
    return handleConcierge(req, res);
  }

  // GET /api/slots and POST /api/book: open times and booking a call, for the
  // chat and for AI agents (see server/scheduling-core.js).
  if (url.pathname === '/api/slots') return handleSlots(req, res);
  if (url.pathname === '/api/book') return handleBook(req, res);

  // GET /api/booking: the time of a call just booked in the chat's Calendly panel.
  if (url.pathname === '/api/booking') {
    return handleBooking(req, res);
  }

  // GET /api/check-email?domain=example.com: does this domain accept mail?
  // Used by the contact chat to catch made-up domains. Only the domain is sent.
  if (url.pathname === '/api/check-email') {
    if (req.method !== 'GET') {
      res.writeHead(405, { 'Content-Type': 'application/json', 'Allow': 'GET' });
      return res.end(JSON.stringify({ error: 'Method not allowed' }));
    }
    if (emailCheckLimit(clientIp(req))) {
      res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '3600' });
      return res.end(TOO_MANY);
    }
    const result = await checkEmailDomain(url.searchParams.get('domain'));
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(JSON.stringify(result));
  }

  if (url.pathname !== '/api/submit-lead') {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Not found' }));
  }

  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json', 'Allow': 'POST' });
    return res.end(JSON.stringify({ error: 'Method not allowed' }));
  }

  if (leadLimit(clientIp(req))) {
    console.warn('[submit-lead-server] lead submission rate limited');
    res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '3600' });
    return res.end(TOO_MANY);
  }

  const formKey = resolveFormKey(url.searchParams.get('form'));

  try {
    const rawBody = await readRawBody(req);
    const result = await proxyLeadSubmission({
      formKey,
      contentType: req.headers['content-type'],
      rawBody,
      token: TOKEN
    });
    res.writeHead(result.status, { 'Content-Type': result.contentType });
    return res.end(result.body);
  } catch (err) {
    if (err.configError) {
      console.error('[submit-lead-server] EDGEX_CRM_TOKEN is not configured');
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'Lead submission is not configured' }));
    }
    console.error('[submit-lead-server] proxy error', err);
    res.writeHead(502, { 'Content-Type': 'application/json' });
    return res.end(JSON.stringify({ error: 'Failed to reach CRM' }));
  }
});

server.listen(PORT, () => {
  console.log(`[submit-lead-server] listening on port ${PORT}`);
});
