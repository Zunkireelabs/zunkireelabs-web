export default {
  GA_MEASUREMENT_ID: process.env.GA_MEASUREMENT_ID || '',
  ELEVENTY_ENV: process.env.ELEVENTY_ENV || 'production',
  // Local testing only: a different Calendly booking link for the contact chat's
  // "Pick a time" (e.g. your own, to match your own CALENDLY_TOKEN). Ignored in
  // production builds, which always use site.calendlyUrl.
  CALENDLY_URL: process.env.ELEVENTY_ENV === 'development' ? (process.env.CALENDLY_URL || '') : ''
};
