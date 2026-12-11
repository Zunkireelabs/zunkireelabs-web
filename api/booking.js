// Time of a call booked in the contact chat, on Vercel PR previews. Production
// runs the same handler in the API sidecar. Needs CALENDLY_TOKEN.
import { handleBooking } from '../server/booking-core.js';

export default function handler(req, res) {
  return handleBooking(req, res);
}
