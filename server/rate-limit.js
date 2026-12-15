// Simple in-memory rate limits for the API sidecar (one container, one
// process, so memory is enough; counts reset when it restarts).
//
// Used by the contact chat (/api/concierge), lead submissions
// (/api/submit-lead) and the email-domain check (/api/check-email), so a
// script cannot run up the AI bill or fill the CRM with junk leads. Real
// visitors stay well under every limit.

// A fixed-window counter per key: at most `max` hits per `windowMs`.
export function limiter({ max, windowMs }) {
  const hits = new Map();
  return function hit(key) {
    const now = Date.now();
    let h = hits.get(key);
    if (!h || now - h.start >= windowMs) {
      h = { start: now, n: 0 };
      hits.set(key, h);
    }
    h.n++;
    if (hits.size > 10_000) {
      for (const [k, v] of hits) if (now - v.start >= windowMs) hits.delete(k);
    }
    return h.n > max;
  };
}

// Which client sent the request. In production the chain is
// visitor -> Traefik -> nginx -> this sidecar. Traefik puts the visitor's
// address in X-Forwarded-For and nginx appends Traefik's own, so the visitor
// is the second-to-last entry. Anything earlier in the list was sent by the
// visitor and could be made up, so it is ignored. X-Real-IP (nginx's
// $remote_addr) is Traefik's address there, shared by every visitor.
// PROXY_HOPS overrides the number of proxies in front (default 2).
const HOPS = Math.max(1, Number(process.env.PROXY_HOPS) || 2);

export function clientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    const parts = xff.split(',').map((s) => s.trim()).filter(Boolean);
    const ip = parts[Math.max(0, parts.length - HOPS)];
    if (ip) return ip;
  }
  const real = req.headers['x-real-ip'];
  return (typeof real === 'string' && real) || req.socket?.remoteAddress || 'unknown';
}
