// Checks that an email's domain can actually receive mail (it has MX records,
// or an A/AAAA record as the implicit-MX fallback). Shared by the Node sidecar
// (server/submit-lead-server.js) and the Vercel preview function
// (api/check-email.js). Only the domain is ever looked up, never the full
// address. The result is `valid: true`, `valid: false` (the domain does not
// exist or cannot receive mail) or `valid: null` (DNS was unreachable or timed
// out, so the form should let the visitor through rather than block them).
import dns from 'node:dns/promises';
import { domainToASCII } from 'node:url';

const TTL_MS = 10 * 60 * 1000;
const MAX_CACHE = 1000;
const cache = new Map();

const DOMAIN_RE = /^(?=.{1,253}$)([a-z0-9-]{1,63}\.)+[a-z0-9-]{2,63}$/;
const NOT_FOUND = new Set(['ENOTFOUND', 'ENODATA', 'NXDOMAIN']);

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(Object.assign(new Error('timeout'), { code: 'ETIMEOUT' })), ms))
  ]);
}

async function lookup(domain) {
  try {
    const mx = await withTimeout(dns.resolveMx(domain), 2500);
    // A single "." exchange is a null MX: the domain says it accepts no mail.
    const real = mx.filter((r) => r.exchange && r.exchange !== '.');
    return real.length > 0;
  } catch (err) {
    if (!NOT_FOUND.has(err.code)) return null;
  }
  // No MX records: mail may still be delivered to the domain's A/AAAA record.
  for (const fn of [dns.resolve4, dns.resolve6]) {
    try {
      const addrs = await withTimeout(fn(domain), 2500);
      if (addrs.length) return true;
    } catch (err) {
      if (!NOT_FOUND.has(err.code)) return null;
    }
  }
  return false;
}

export async function checkEmailDomain(input) {
  const domain = domainToASCII(String(input || '').trim().toLowerCase());
  if (!domain || !DOMAIN_RE.test(domain)) return { valid: false };

  const hit = cache.get(domain);
  if (hit && hit.until > Date.now()) return { valid: hit.valid };

  const valid = await lookup(domain);
  if (valid !== null) {
    if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
    cache.set(domain, { valid, until: Date.now() + TTL_MS });
  }
  return { valid };
}
