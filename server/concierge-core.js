// Zunkiree Concierge: the server half of the AI contact chat on /contact/.
//
// POST /api/concierge  body: { conversationId, visitorName?, visitorTopic?, messages: [{ role, text, note?, sig? }] }
// Replies with newline-delimited JSON, one event per line:
//   { t: 'meta', mock }                   first line; mock = demo mode, no AI call
//   { t: 'delta', text }                  streamed reply text
//   { t: 'done', text, note, sig, chips?, summary? }
//   { t: 'error', code, message }
//
// No database: the browser keeps the conversation. So that a visitor cannot
// put words in the assistant's mouth (a fake earlier reply is an easy prompt
// injection), every assistant message carries an HMAC signature from this
// server, and a history with a missing or wrong signature is refused.
//
// The AI never acts. Its two tools only change what the visitor sees
// (reply buttons, a summary to review); both inputs are re-validated here.
// Nothing reaches the team until the visitor confirms the summary and the
// browser posts it to the existing /api/submit-lead endpoint.
//
// Real replies need ANTHROPIC_API_KEY (or ANTHROPIC_AUTH_TOKEN) in the
// server's environment. Without one, or with CONCIERGE_MOCK=1, it answers
// from a short script so the interface can be built and tested.
import crypto from 'node:crypto';
import { SYSTEM_PROMPT, TOOLS } from './concierge-prompt.js';
import { limiter, clientIp } from './rate-limit.js';

const MODEL = process.env.CONCIERGE_MODEL || 'claude-opus-5-5';
const MOCK =
  process.env.CONCIERGE_MOCK === '1' || !(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);

// Without a fixed secret, signatures last until the process restarts; the
// browser then sees 'expired' and offers to start over.
const SECRET = process.env.CONCIERGE_SECRET || crypto.randomBytes(32).toString('hex');

const LIMITS = {
  bodyBytes: 120_000,
  userChars: 2_000,
  assistantChars: 6_000,
  totalChars: 60_000,
  turns: 60,
  perMinute: 12,
  perDay: 100
};

// ---------- signing ----------

function sign(conversationId, index, text, note) {
  return crypto
    .createHmac('sha256', SECRET)
    .update(JSON.stringify([conversationId, index, text, note || '']))
    .digest('base64url');
}

function signatureOk(conversationId, index, msg) {
  if (typeof msg.sig !== 'string') return false;
  const want = Buffer.from(sign(conversationId, index, msg.text, msg.note));
  const got = Buffer.from(msg.sig);
  return want.length === got.length && crypto.timingSafeEqual(want, got);
}

// ---------- rate limiting (per process; the sidecar is one container) ----------

// Per visitor: plenty for a real conversation, too few for a script.
const perMinute = limiter({ max: LIMITS.perMinute, windowMs: 60_000 });
const perDay = limiter({ max: LIMITS.perDay, windowMs: 86_400_000 });
function rateLimited(ip) {
  // Count both, so a burst also uses up the daily allowance.
  const a = perMinute(ip);
  const b = perDay(ip);
  return a || b;
}

// Across everyone: once this many AI replies have gone out today, the chat
// gives a polite fixed reply instead of calling the AI, so the bill cannot
// pass a known amount. Set CONCIERGE_DAILY_CAP on the server to change it.
const capEnv = Number.parseInt(process.env.CONCIERGE_DAILY_CAP ?? '', 10);
const DAILY_CAP = Number.isFinite(capEnv) && capEnv >= 0 ? capEnv : 2000;
const capDay = { day: '', n: 0 };
function overDailyCap() {
  const today = new Date().toISOString().slice(0, 10);
  if (capDay.day !== today) { capDay.day = today; capDay.n = 0; }
  capDay.n++;
  return capDay.n > DAILY_CAP;
}

// ---------- request validation ----------

function readJson(req) {
  if (req.body && typeof req.body === 'object') return Promise.resolve(req.body);
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > LIMITS.bodyBytes) { reject(Object.assign(new Error('too large'), { status: 413 })); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(Object.assign(new Error('bad json'), { status: 400 })); }
    });
    req.on('error', reject);
  });
}

function cleanText(v, max) {
  if (typeof v !== 'string') return null;
  // Strip control characters except newlines and tabs.
  const t = v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim();
  return t && t.length <= max ? t : null;
}

const TOPICS = ['Talk to AI Expert', 'Book a Demo', 'Partnership', 'General Inquiry'];

// Returns { conversationId, visitorName, visitorTopic, messages } or throws { status, code }.
function validate(body) {
  const fail = (code, status = 400) => { throw Object.assign(new Error(code), { status, code }); };
  if (!body || typeof body !== 'object') fail('bad_request');
  const { conversationId, messages } = body;
  if (typeof conversationId !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(conversationId)) fail('bad_request');
  if (!Array.isArray(messages) || messages.length < 1 || messages.length > LIMITS.turns) fail('too_long');

  let total = 0;
  const out = messages.map((m, i) => {
    const role = i % 2 === 0 ? 'user' : 'assistant';
    if (!m || m.role !== role) fail('bad_request');
    const text = cleanText(m.text, role === 'user' ? LIMITS.userChars : LIMITS.assistantChars);
    if (text === null) fail(role === 'user' ? 'bad_message' : 'bad_request');
    const note = m.note == null || m.note === '' ? '' : cleanText(m.note, 300);
    if (note === null) fail('bad_request');
    if (role === 'assistant' && !signatureOk(conversationId, i, { text: m.text, note: m.note || '', sig: m.sig })) fail('expired', 409);
    total += text.length;
    return { role, text, note };
  });
  if (total > LIMITS.totalChars) fail('too_long');
  if (out[out.length - 1].role !== 'user') fail('bad_request');
  // First name from the chat's name step: letters only, or dropped.
  const n = typeof body.visitorName === 'string' ? body.visitorName.trim() : '';
  const visitorName = n.length <= 40 && /^[\p{L}][\p{L}\p{M}.'-]*$/u.test(n) ? n : '';
  // How they chose to connect, from the four options on screen; anything else is dropped.
  const visitorTopic = TOPICS.includes(body.visitorTopic) ? body.visitorTopic : '';
  return { conversationId, visitorName, visitorTopic, messages: out };
}

// ---------- tool output validation ----------

function validChips(input) {
  const opts = Array.isArray(input?.options) ? input.options : [];
  const clean = opts.map((o) => cleanText(o, 40)).filter(Boolean).slice(0, 4);
  return clean.length >= 2 ? clean : null;
}

const SERVICES = ['Web Development', 'AI & Automation', 'Web Development + AI & Automation', 'Other'];
function validSummary(input) {
  if (!input || typeof input !== 'object') return null;
  const s = {};
  for (const k of ['objective', 'project', 'problem', 'recommendation', 'why', 'next_step']) {
    const v = cleanText(input[k], 800);
    if (!v) return null;
    s[k] = v;
  }
  s.service = SERVICES.includes(input.service) ? input.service : 'Other';
  const list = (a) => (Array.isArray(a) ? a.map((x) => cleanText(x, 160)).filter(Boolean).slice(0, 8) : []);
  s.features = list(input.features);
  s.missing = list(input.missing);
  return s;
}

// ---------- Claude ----------

let client;
async function anthropic() {
  if (!client) {
    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    client = new Anthropic();
  }
  return client;
}

function toApiMessages(messages, visitorName, visitorTopic) {
  // What the visitor gave in the steps before the chat, put before their first message.
  const facts = [
    visitorName && `The visitor gave their name as ${visitorName}.`,
    visitorTopic && `They chose "${visitorTopic}" as how they would like to connect.`
  ].filter(Boolean).join(' ');
  return messages.map((m, i) => {
    let content = m.note ? `${m.text}\n\n(${m.note})` : m.text;
    if (i === 0 && facts) content = `(${facts})\n\n${content}`;
    return { role: m.role, content };
  });
}

async function claudeReply(messages, visitorName, visitorTopic, emit, signal) {
  const api = await anthropic();
  const stream = api.beta.messages.stream(
    {
      model: MODEL,
      max_tokens: 16000,
      // Chat replies are short and conversational: low effort keeps them quick.
      output_config: { effort: 'low' },
      // Re-run a safety decline on Anthropic's recommended fallback model.
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      // Cache the stable prefix (tools, system prompt, earlier turns).
      cache_control: { type: 'ephemeral' },
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      tool_choice: { type: 'auto' },
      messages: toApiMessages(messages, visitorName, visitorTopic)
    },
    { signal }
  );

  let text = '';
  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      text += event.delta.text;
      emit({ t: 'delta', text: event.delta.text });
    }
  }
  const final = await stream.finalMessage();

  if (final.stop_reason === 'refusal') {
    // Any partial text is discarded: the browser replaces it with this.
    return { text: "I'm not able to help with that one here. If it's about a project, I'm happy to help, or I can connect you with the team.", refused: true };
  }

  const result = { text };
  // A max_tokens stop can cut a tool input short: ignore tools then.
  if (final.stop_reason !== 'max_tokens') {
    for (const block of final.content) {
      if (block.type !== 'tool_use') continue;
      if (block.name === 'suggest_replies') result.chips = validChips(block.input) || undefined;
      if (block.name === 'propose_enquiry') result.summary = validSummary(block.input) || undefined;
    }
  }
  return result;
}

// ---------- demo mode ----------

const MOCK_FLOWS = {
  website: [
    ['A new website, lovely. What kind of business or project is it for?', null],
    ['Got it. What should the website do for you: bring in enquiries, sell online, show your work, or something more custom?', ['Bring in enquiries', 'Sell online', 'Show my work', 'Something custom']],
    ['That helps. Do you already have a website we would be replacing, or is this a fresh start?', ['I have one already', 'Starting fresh']],
    ['Thanks. Is there a timeline you are working towards?', ['As soon as possible', 'In 1 to 3 months', 'No fixed date']]
  ],
  automation: [
    ['Automation can save a lot of time. What does your business do?', null],
    ['Which repetitive task would you most like to hand off? For example, answering the same customer questions, copying data between tools, or chasing follow-ups.', null],
    ['And how is that done today, mostly by hand or with some tools already?', ['Mostly by hand', 'Spreadsheets', 'A mix of tools']],
    ['What would a good result look like for you?', null]
  ],
  idea: [
    ['I love a new idea. What are you hoping to build?', null],
    ['What problem does it solve, and for whom?', null],
    ['Are you still exploring, or ready to start building?', ['Still exploring', 'Ready to build']]
  ],
  question: [['Of course, ask away. What would you like to know?', null]],
  customer: [['Welcome back! I am an AI assistant, so I cannot see your account, but I can point you to the right person. What do you need help with?', null]]
};

function mockIntent(first) {
  const t = first.toLowerCase();
  if (/web|site|store|shop/.test(t)) return 'website';
  if (/automat|ai\b|chatbot|agent/.test(t)) return 'automation';
  if (/idea|explore|build/.test(t)) return 'idea';
  if (/customer|existing/.test(t)) return 'customer';
  return 'question';
}

// Demo-mode answers to common questions, written only from the facts in
// concierge-prompt.js. Checked before the scripted flow so a question gets an
// answer instead of the next scripted step. First match wins.
const MOCK_ANSWERS = [
  [/\b(price|pricing|cost|costs|charge|rate|rates|budget|quote|how much|expensive|cheap)\b/i,
    "We don't have fixed prices, because the cost depends on what's being built. Once the team understands your project, they'll give you a proper estimate. Would you like me to put together a summary for them?",
    ['Yes, prepare a summary', 'Keep chatting']],
  [/\b(how long|timeline|time frame|timeframe|deadline|turnaround)\b/i,
    "Timelines depend on the scope, so I can't promise a date here. The team will confirm one after talking through your project. What are you hoping to build?",
    null],
  [/\b(are you (a )?(human|real|person|bot|ai)|real person|talk to (a )?(human|person|someone)|speak to)\b/i,
    "I'm an AI assistant, not a person. If you'd like a human, you can book a 30-minute call at /schedule-a-call/ or email contact@zunkireelabs.com. I'm also happy to keep helping here.",
    null],
  [/\b(where|location|located|based|office|country)\b/i,
    'Zunkiree Labs is based in Kathmandu, Nepal, and works with clients around the world. Is there something you have in mind?',
    null],
  [/\b(contact|email|reach|call you|get in touch|book a call)\b/i,
    'You can email contact@zunkireelabs.com or book a 30-minute call at /schedule-a-call/. Or tell me about your project here and I can pass a summary to the team.',
    null],
  [/\b(clients?|customers|worked with|portfolio|case stud)/i,
    "We've worked with businesses such as Admizz, Mobilise, Khems Cleaning, Prime Tiles, Rapid Investment and CoreCloud365, across education, agencies, healthcare and more. What kind of business are you in?",
    null],
  // "Can you help with my hotel?", "Do you work with restaurants?": yes, and ask what they need.
  [/\b(can|could) you (help|assist|support|work)\b|\bdo you (help|work with|build|make|do|create)\b|\bhelp (with|for) (my|our)\b/i,
    (q) => {
      // Name the specific kind of work when the question does; facts from concierge-prompt.js only.
      if (/\b(mobile|apps?|ios|android)\b/i.test(q)) return "Yes, we build native and cross-platform mobile apps for iOS and Android, along with the backend they need. What would your app do?";
      if (/\b(websites?|web ?site|online (store|shop)|e-?commerce|landing page)\b/i.test(q)) return "Yes, we build fast, responsive websites and online stores, with SEO built in from day one. What would the site be for?";
      if (/\b(chatbots?|ai|automat\w*|agents?|voice)\b/i.test(q)) return "Yes, AI and automation are a big part of what we do, from assistants that answer customer questions to agents that take care of routine work. What would you like to automate?";
      const m = q.match(/\b(?:with|for) (my|our|a|an|the)?\s*([a-z][a-z -]{1,30}?)(?:\s+(?:business|company))?\s*[?.!]*$/i);
      const thing = m ? (m[1] && /my|our/i.test(m[1]) ? "your " : "") + m[2].trim().toLowerCase() : "your business";
      return "Yes, quite possibly! Depending on what you need for " + thing + ", that could be a website, a booking or management system, or AI that answers customer questions and automates routine work. What would you most like help with?";
    },
    ["A website", "AI or automation", "Something else"]],
  [/\b(what (work|do you do|services|can you)|services|offer|what kind of work|capabilit|specialis|speciali[sz]e)\b/i,
    'Zunkiree Labs builds websites and software, and AI systems that automate real business work. That covers web and mobile apps, custom software and SaaS platforms, AI assistants and agents, voice agents, AI customer support, data systems, and SEO for Google and AI search. Is there one of those you came here for?',
    ['A website', 'AI or automation', 'Something else']]
];

const STARTER_CHIPS = ['I want to build a website.', 'I want to automate my business.', 'I have an idea to explore.', 'I have a question.', "I'm an existing customer."];
const isStarter = (t) => /^i (want|have|'m)/i.test(t);
const isControl = (t) => /^(yes, prepare|keep chatting|let's keep chatting)/i.test(t);

// Keyboard mashing and other non-messages ("hjkasdf", "????"). Only short
// messages are checked, so a real sentence with an odd word still goes through.
const MASH = /(asdf|sdfg|dfgh|fghj|ghjk|hjkl|qwer|wert|erty|rtyu|tyui|yuio|uiop|zxcv|xcvb|cvbn|vbnm)/;
const VOWELLESS_OK = new Set(['html', 'https', 'shh']);
function looksLikeGibberish(text) {
  const s = text.toLowerCase().trim();
  if (!/[a-z0-9]/.test(s)) return true; // only symbols or emoji
  const words = s.match(/[a-z]+/g) || [];
  if (!words.length || words.length > 3) return false;
  return words.some((w) => w.length >= 4 && !VOWELLESS_OK.has(w) &&
    (!/[aeiouy]/.test(w) || /[bcdfghjklmnpqrstvwxz]{6,}/.test(w) || MASH.test(w)));
}

// A question the demo has no answer for ("what do you guys", "can you help with x?").
const QUESTION = /\?\s*$|^(what|whats|what's|how|why|who|when|where|which|can|could|do|does|did|is|are|will|would|should)\b/i;

// What a visitor message is, for the demo script: only 'flow' answers move the script on.
function kindOf(text, index) {
  if (isControl(text)) return 'control';
  if (looksLikeGibberish(text)) return 'junk';
  if (isStarter(text) && index === 0) return 'flow';
  if (MOCK_ANSWERS.some(([re]) => re.test(text))) return 'answered';
  if (QUESTION.test(text.trim())) return 'unclear';
  return 'flow';
}

// Rotated so repeated unclear messages don't get the identical line.
const NOT_UNDERSTOOD = [
  "Sorry, I didn't understand that. Could you put it another way?",
  "Hmm, I'm not sure what you mean. Could you rephrase it, or pick one of the questions below?",
  "I didn't quite get that one. Could you tell me a little more about what you'd like to know?"
];
const NOT_CAUGHT = [
  "Sorry, I didn't quite catch that. Could you tell me a bit more about what you're looking for?",
  "That one didn't come through clearly. What would you like to ask or tell me?",
  "I couldn't make sense of that, sorry. Could you try typing it again?"
];
const UNCLEAR_CHIPS = ['What services do you offer?', 'How much does it cost?', 'Talk to a human'];

function mockReply(messages) {
  const users = messages.filter((m) => m.role === 'user').map((m) => m.text);
  const last = users[users.length - 1];
  const kinds = users.map((t, i) => kindOf(t, i));
  const kind = kinds[kinds.length - 1];
  const flowUsers = users.filter((t, i) => kinds[i] === 'flow');

  if (kind === 'junk' || kind === 'unclear') {
    const misses = kinds.filter((k) => k === 'junk' || k === 'unclear').length;
    const lines = kind === 'junk' ? NOT_CAUGHT : NOT_UNDERSTOOD;
    return {
      text: lines[(misses - 1) % lines.length],
      chips: kind === 'unclear' ? UNCLEAR_CHIPS : (flowUsers.length ? undefined : STARTER_CHIPS)
    };
  }
  if (kind === 'answered') {
    const [, answer, chips] = MOCK_ANSWERS.find(([re]) => re.test(last));
    return { text: typeof answer === "function" ? answer(last) : answer, chips: chips || undefined };
  }

  const intent = flowUsers.length ? mockIntent(flowUsers[0]) : 'question';
  const flow = MOCK_FLOWS[intent];

  if (/^yes, (prepare|put together)/i.test(last)) {
    const answers = flowUsers.slice(1);
    return {
      text: "Here's a summary of what you've told me. Have a look, fix anything that's off, and add your details if you'd like the team to follow up.",
      summary: {
        objective: flowUsers[0] || 'Not stated yet',
        project: answers.join(' · ') || flowUsers[0] || 'To be discussed with the team.',
        problem: answers[1] || 'To be discussed with the team.',
        features: answers.slice(0, 3),
        service: intent === 'automation' ? 'AI & Automation' : intent === 'website' ? 'Web Development' : 'Other',
        recommendation: '(Demo mode) The real assistant recommends a solution here, based only on Zunkiree Labs services.',
        why: '(Demo mode) The real assistant explains why it fits what you said.',
        missing: ['Budget range'],
        next_step: 'A short call with the team to confirm scope.'
      }
    };
  }
  if (kind === 'control') return { text: 'Sure. What else would you like to tell me or ask?' };

  // A first message the script can't place: be honest that this is the demo.
  if (flowUsers.length === 1 && intent === 'question' && !isStarter(flowUsers[0])) {
    return {
      text: "Thanks! I'm running in demo mode, so I can only answer a few common questions (what we do, pricing, timelines, location, clients). The live assistant will answer this one properly. Meanwhile, what brings you here?",
      chips: STARTER_CHIPS
    };
  }

  const step = flowUsers.length - 1;
  if (step < flow.length) {
    const [text, chips] = flow[step];
    return { text, chips: chips || undefined };
  }
  return {
    text: "Thanks, that gives me a good picture. Would you like me to put together a summary for the team so someone can follow up?",
    chips: ['Yes, prepare a summary', 'Keep chatting']
  };
}

async function streamMock(reply, emit, signal) {
  const words = reply.text.split(/(\s+)/);
  for (const w of words) {
    if (signal.aborted) return;
    emit({ t: 'delta', text: w });
    await new Promise((r) => setTimeout(r, 18));
  }
}

// ---------- HTTP handler (Node http, eleventy dev middleware, Vercel) ----------

function sendJson(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}

const MESSAGES = {
  bad_request: 'Something went wrong with that message. Please try again.',
  bad_message: 'Messages need to be between 1 and 2,000 characters.',
  too_long: 'This conversation has got long. Please start over to keep going.',
  expired: 'This conversation has expired. Please start over.',
  rate_limited: "You're sending messages quickly. Please wait a minute and try again.",
  resting: "Thanks for that! Our assistant has had a busy day and is taking a break, but the team has your details and will be in touch soon. You can also email us at contact@zunkireelabs.com.",
  unavailable: "I'm having trouble replying right now. Please try again in a moment, or contact the team directly."
};

export async function handleConcierge(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { code: 'method_not_allowed' });
  }
  const ct = String(req.headers['content-type'] || '');
  if (!ct.startsWith('application/json')) return sendJson(res, 415, { code: 'bad_request', message: MESSAGES.bad_request });
  if (rateLimited(clientIp(req))) return sendJson(res, 429, { code: 'rate_limited', message: MESSAGES.rate_limited });

  let input;
  try {
    input = validate(await readJson(req));
  } catch (err) {
    const code = err.code || 'bad_request';
    return sendJson(res, err.status || 400, { code, message: MESSAGES[code] || MESSAGES.bad_request });
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  // Tells nginx not to buffer this response, so text streams through.
  res.setHeader('X-Accel-Buffering', 'no');

  const controller = new AbortController();
  res.on('close', () => { if (!res.writableEnded) controller.abort(); });
  const emit = (obj) => { if (!res.writableEnded) res.write(JSON.stringify(obj) + '\n'); };

  emit({ t: 'meta', mock: MOCK });
  try {
    let reply;
    if (MOCK) {
      reply = mockReply(input.messages);
      await streamMock(reply, emit, controller.signal);
    } else if (overDailyCap()) {
      // Daily AI budget used up: a fixed reply, no AI call.
      reply = { text: MESSAGES.resting };
      await streamMock(reply, emit, controller.signal);
    } else {
      reply = await claudeReply(input.messages, input.visitorName, input.visitorTopic, emit, controller.signal);
    }
    if (controller.signal.aborted) return;

    let text = (reply.text || '').trim();
    if (!text && reply.summary) text = "Here's a summary of what you've told me. Take a look below.";
    if (!text) text = 'Sorry, I lost my train of thought there. Could you say that again?';
    if (text.length > LIMITS.assistantChars) text = text.slice(0, LIMITS.assistantChars);
    const note = reply.summary ? 'You showed the visitor an enquiry summary to review and confirm on screen.' : '';
    const index = input.messages.length;

    emit({
      t: 'done',
      text,
      note,
      sig: sign(input.conversationId, index, text, note),
      chips: reply.chips,
      summary: reply.summary,
      replace: Boolean(reply.refused)
    });
  } catch (err) {
    if (controller.signal.aborted) return;
    console.error('[concierge] reply failed:', err?.status || '', err?.message || err);
    emit({ t: 'error', code: 'unavailable', message: MESSAGES.unavailable });
  } finally {
    if (!res.writableEnded) res.end();
  }
}
