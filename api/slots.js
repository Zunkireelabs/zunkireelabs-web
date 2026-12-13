// Open call times on Vercel PR previews (production: the API sidecar).
import { handleSlots } from '../server/scheduling-core.js';
export default function handler(req, res) { return handleSlots(req, res); }
