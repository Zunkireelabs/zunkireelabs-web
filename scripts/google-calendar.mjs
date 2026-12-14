// Google Calendar booking on your own Mac (macOS keychain).
//   node scripts/google-calendar.mjs signin <client_secret.json>   sign in once
//   node scripts/google-calendar.mjs dev                           run the site with that sign-in
// The sign-in is kept in the keychain item "google-calendar-booking" (base64 JSON), never printed.
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';

const [command, file] = process.argv.slice(2);
if (command === 'dev') {
  const found = spawnSync('security', ['find-generic-password', '-s', 'google-calendar-booking', '-w'], { encoding: 'utf8' });
  if (found.status !== 0) { console.error('Not signed in. Run: node scripts/google-calendar.mjs signin <client_secret.json>'); process.exit(1); }
  const s = JSON.parse(Buffer.from(found.stdout.trim(), 'base64').toString());
  const env = { ...process.env, GOOGLE_CLIENT_ID: s.client_id, GOOGLE_CLIENT_SECRET: s.client_secret, GOOGLE_REFRESH_TOKEN: s.refresh_token };
  spawn('npm', ['run', 'dev'], { env, stdio: 'inherit' }).on('exit', (code) => process.exit(code ?? 0));
} else if (command === 'signin' && file) {
  signin();
} else {
  console.error('Usage: node scripts/google-calendar.mjs dev | signin <client_secret.json>');
  process.exit(1);
}

function signin() {
  const { installed: c } = JSON.parse(fs.readFileSync(file, 'utf8'));
  const SCOPES = 'https://www.googleapis.com/auth/calendar.events https://www.googleapis.com/auth/calendar.freebusy';
  const state = crypto.randomBytes(16).toString('hex');
  const verifier = crypto.randomBytes(48).toString('base64url');
  const challenge = crypto.createHash('sha256').update(verifier).digest('base64url');
  let redirect;

  const server = http.createServer(async (req, res) => {
    const q = new URL(req.url, redirect).searchParams;
    if (q.get('state') !== state) { res.statusCode = 404; return res.end(); }
    const done = (text, code) => { res.end(text, () => process.exit(code)); console.log(text); };
    if (!q.get('code')) return done('Sign-in was not completed: ' + q.get('error'), 1);
    const r = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      body: new URLSearchParams({ code: q.get('code'), client_id: c.client_id, client_secret: c.client_secret, redirect_uri: redirect, grant_type: 'authorization_code', code_verifier: verifier })
    });
    const t = await r.json();
    if (!t.refresh_token) return done('Google returned no refresh token: ' + (t.error || r.status), 1);
    const granted = (t.scope || '').split(' ');
    if (!SCOPES.split(' ').every((s) => granted.includes(s))) return done('Both calendar permissions must be ticked. Run the sign-in again.', 1);
    const value = Buffer.from(JSON.stringify({ client_id: c.client_id, client_secret: c.client_secret, refresh_token: t.refresh_token })).toString('base64');
    // Sent on stdin so the secret never shows in the process list.
    const s = spawnSync('security', ['-i'], { input: `add-generic-password -U -s google-calendar-booking -a oauth -w ${value}\n` });
    done(s.status === 0 ? 'Signed in. Saved in your keychain. You can close this tab.' : 'Could not save to the keychain.', s.status === 0 ? 0 : 1);
  });

  server.listen(0, '127.0.0.1', () => {
    redirect = `http://127.0.0.1:${server.address().port}`;
    const url = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ client_id: c.client_id, redirect_uri: redirect, response_type: 'code', scope: SCOPES, access_type: 'offline', prompt: 'consent', state, code_challenge: challenge, code_challenge_method: 'S256' });
    spawnSync('open', [url]);
    console.log('Waiting for sign-in in your browser:\n' + url);
  });
  setTimeout(() => { console.log('Timed out.'); process.exit(1); }, 15 * 60_000);
}
