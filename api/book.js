// Book a call on Vercel PR previews (production: the API sidecar).
import { handleBook } from '../server/scheduling-core.js';
export const config = { api: { bodyParser: false } };
export default function handler(req, res) { return handleBook(req, res); }
