// Contact chat on Vercel PR previews. Production runs the same handler in the
// API sidecar (server/submit-lead-server.js). Needs ANTHROPIC_API_KEY in the
// Vercel project's environment; without it the chat runs in demo mode.
import { handleConcierge } from '../server/concierge-core.js';

export const config = {
  api: { bodyParser: false }
};

export default function handler(req, res) {
  return handleConcierge(req, res);
}
