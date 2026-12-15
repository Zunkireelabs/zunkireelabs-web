// Vercel preview twin of the /api/check-email route in
// server/submit-lead-server.js. Production serves this from the Node sidecar.
import { checkEmailDomain } from '../server/email-check-core.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const result = await checkEmailDomain(req.query.domain);
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json(result);
}
