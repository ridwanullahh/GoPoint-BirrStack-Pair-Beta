// ═══════════════════════════════════════════════════════════════════════════
// GoPoint — Points Learning Platform — BirrStack Server pair backend.
//
// BismiLLAH Ar-Rahman Ar-Raheem. Ash-hadu an laa ilaaha illa-Llah wahdaHu
// lasharikalah, wa ash-hadu anna Muhammadan Abduhu wa Rasooluh. Laa hawla wa
// laa quwwata illaa biLLAH. Hasbiyallaahu laa ilaaha illaa Huwa, 'alayhi
// tawakkaltu wa Huwa Rabbul-'Arshil-'Azeem. SubhaanALLAH wa bihamdih,
// SubhaanALLAHil-'azeem, AlhamduliLLAH, Laa ilaaha illa-ALLAH, wa ALLAHU AKBAR,
// walaa hawla walaa quwwata illaa biLLAH. Astaghfirullaaha wa atoobu ilayh.
//
// DOCTRINE (binding — audit-specs/gopoint.md):
// - FULL faithful rebuild of the original gopoints-beta-v1 API surface
//   (app/api/**). Original GitHub-Contents-DB prototype is unified on Lightbase
//   betalight with ONE collection naming + ONE session mechanism + BirrStack
//   scrypt hashing (fixing the split-brain SHA-256/bcrypt). ALL behavioral
//   contracts preserved: exact paths, envelopes ({success, data?, error?,
//   message?}), 422 for validation.
// - Member auth is CUSTOM (original flows preserved): register with password
//   policy (≥8 + upper + lower + digit), 6-digit OTP email verification
//   (10-min, single-use via `consumed` flag — stored plain, faithful to the
//   original otps collection), forgot/reset via OTP, session rows + fleet
//   HS256 JWTs returned IN THE JSON BODY. Lockout after 5 fails / 15 min
//   (users.loginAttempts / lockedUntil). Roles: user | admin | super_admin.
// - Learning: EXACT route-level SM-2 (intervals 1→6→interval×ease; EF +=
//   (0.1 − (5−q)(0.08 + (5−q)0.02)) floor 1.3; mastered at quality≥3 &
//   repetitions≥3; else learning/review), two streak systems preserved
//   (streaks collection get-or-create freezesAvailable 2 + users.streak/
//   lastStudyDate on flashcard review), completion auto-check (ALL mindmap
//   nodes viewed + ≥1 flashcard + ≥1200s).
// - Payments: server-computed totals (client amounts NEVER trusted), free
//   courses (price 0) granted instantly at initialize, Flutterwave test-first
//   (GOPOINT_FLW_* ?? FLEET_FLW_*), Paystack + Monnify code paths REAL but
//   honest-503 'provider not configured' without keys, webhook signatures
//   verified on the RAW body before any state change, idempotent grant via
//   user_minicourses, append-only transactions ledger (TXN-<ts>-<userId8>).
// - Email: Gmail SMTP via the kit mailer chain — OTP verification, password
//   reset, welcome, payment confirmation. Best-effort: NEVER blocks the API
//   contract.
// - Admin bootstrap: seed.mjs seeds the owner admin; GOPOINT_PLATFORM_ADMIN_
//   EMAILS role-heal at boot. NO backdoors. Deny-by-default everywhere.
// ═══════════════════════════════════════════════════════════════════════════

import { randomUUID, randomInt, createHmac, timingSafeEqual } from 'node:crypto';
import { defineApp, AppError, jwtSign, jwtVerify, LightbaseError } from 'birrstack-server';
import { hashPassword as kitHashPassword, verifyPassword as kitVerifyPassword } from 'birrstack-server/dist/auth/password.js';
import { FlutterwaveProvider, SandboxPaymentProvider } from 'birrstack-server/dist/pay/flutterwave.js';
import { safeFetch } from 'birrstack-server/dist/security/ssrf.js';
import { escapeHtml } from 'birrstack-server/dist/security/util.js';
import {
  lightbaseFor, infoRoutes, mailerFor, mailRoutes, registerMailBrand, ensureCollections,
  eq, andOf, orOf, dataPlaneRoutes,
} from '../_shared/kit.mjs';

const NAME = 'gopoint';
const PREFIX = 'GOPOINT';
const VERSION = '1.0.0';
const JWT_TTL_SEC = 30 * 24 * 3600;      // original sessions: 30 days
const OTP_TTL_MS = 10 * 60 * 1000;       // 6-digit codes, 10 minutes, single-use
const LOCKOUT_LIMIT = 5;                 // failed logins before lockout
const LOCKOUT_MS = 15 * 60 * 1000;       // 15-minute lockout window
const COMPLETION_MIN_SECONDS = 1200;     // 20 minutes of study time
const PAGE_DEFAULT = 20;

const ADMIN_EMAILS = (process.env[`${PREFIX}_PLATFORM_ADMIN_EMAILS`] ?? process.env.FLEET_PLATFORM_ADMIN_EMAILS ?? '')
  .toLowerCase().split(',').map((s) => s.trim()).filter(Boolean);
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? '';
const PUBLIC_BASE_URL = (process.env[`${PREFIX}_PUBLIC_BASE_URL`] ?? process.env.PUBLIC_SITE_URL ?? 'https://gopoint.birrstack.net')
  .replace(/\/+$/, '');

const lb = lightbaseFor(PREFIX);
registerMailBrand(NAME, { name: 'GoPoint Learning', accent: '#05B34D', footer: 'Learn with points — GoPoint Learning.' });
const mailer = mailerFor(PREFIX, lb);

// ═════════════════════════ JWT keyset (GOPOINT_JWT_SECRET ?? BIRR_JWT_SECRET) ═════════════════════════
let cachedKeys = null;
function jwtKeys() {
  if (cachedKeys) return cachedKeys;
  const secret = process.env[`${PREFIX}_JWT_SECRET`] ?? process.env.BIRR_JWT_SECRET;
  if (!secret) return null;
  cachedKeys = { keys: new Map([['k1', Buffer.from(secret, 'utf8').toString('base64')]]), activeKid: 'k1' };
  return cachedKeys;
}
function ensureKeys() {
  const keys = jwtKeys();
  if (!keys) throw new AppError(503, 'token signing not configured (missing GOPOINT_JWT_SECRET/BIRR_JWT_SECRET)', 'AUTH_DISABLED');
  return keys;
}
function signJwt({ sub, sid, email, roles, name }, ttlSec = JWT_TTL_SEC) {
  const keys = ensureKeys();
  const now = Math.floor(Date.now() / 1000);
  return jwtSign({
    sub, sid, iss: NAME, iat: now, nbf: now, exp: now + ttlSec, kind: 'user',
    roles: roles ?? ['user'], email, name: name ?? '',
  }, keys);
}
function verifyGopointJwt(token) {
  const keys = jwtKeys();
  if (!keys) return null;
  const v = jwtVerify(String(token ?? ''), keys);
  if (!v.ok || !v.claims || v.claims.iss !== NAME) return null;
  return v.claims;
}

// ═══════════════ collections (unified — audit-specs/gopoint.md) ═══════════════
const COLS = {
  users: 'users',
  sessions: 'sessions',
  otps: 'otps',
  streaks: 'streaks',
  minicourses: 'minicourses',
  tracks: 'tracks',
  transactions: 'transactions',
  userMinicourses: 'user_minicourses',
  userProgress: 'user_progress',
  flashcards: 'flashcards',
  bookmarks: 'bookmarks',
  notes: 'notes',
  categories: 'categories',
  tags: 'tags',
  emailLogs: 'email_log',
};
const ENSURE = [...new Set(Object.values(COLS))];

// Data-plane proxy: closed allowlist — users/sessions/otps/transactions are
// NEVER proxied (identity, credentials, OTP codes and the money ledger are
// app-layer-only surfaces).
const DATA_PLANE_COLLECTIONS = ['minicourses', 'tracks', 'categories', 'tags', 'streaks', 'user_minicourses', 'user_progress', 'flashcards', 'bookmarks', 'notes', 'email_log'];
const DATA_PLANE_OWNED = ['streaks', 'user_minicourses', 'user_progress', 'flashcards', 'bookmarks', 'notes'];
const DATA_PLANE_READONLY = ['minicourses', 'tracks', 'categories', 'tags', 'email_log'];

function ensureLb() { if (!lb) throw new AppError(503, 'data plane not configured (missing lightbase env)', 'DATA_PLANE_DISABLED'); }
function planeError(e) {
  if (e instanceof AppError) return e;
  if (e instanceof LightbaseError && e.status >= 400 && e.status < 500 && e.status !== 429) {
    return new AppError(e.status, String(e.message ?? 'bad request').slice(0, 200), e.code ?? 'DATA_PLANE_ERROR');
  }
  return new AppError(503, `data plane unavailable: ${String(e?.message ?? e).slice(0, 140)}`, 'DATA_PLANE_UNREACHABLE');
}

// ═══════════════ repository layer (Lightbase betalight semantics) ═══════════════
const nowIso = () => new Date().toISOString();
const dayStr = (d = new Date()) => new Date(d).toISOString().slice(0, 10);

function buildWhereFilter(where) {
  if (!where) return undefined;
  const entries = Object.entries(where).filter(([, v]) => v !== undefined);
  if (entries.length === 0) return undefined;
  const leaves = entries.map(([field, value]) => {
    if (value === null) return { field, op: 'is', value: null };
    if (Array.isArray(value)) return { field, op: 'in', value };
    return { field, op: 'eq', value };
  });
  return leaves.length === 1 ? leaves[0] : andOf(...leaves);
}
function combineFilters(...filters) {
  const defined = filters.filter(Boolean);
  if (defined.length === 0) return undefined;
  if (defined.length === 1) return defined[0];
  return andOf(...defined);
}

const repo = {
  async list(col, { filter, sort = 'createdAt:desc', limit = 100, offset = 0, withCount = false } = {}) {
    ensureLb();
    try {
      const res = await lb.query(COLS[col] ?? col, { filter, sort, limit: Math.min(limit, 1000), cursor: { limit: Math.min(limit, 1000), offset }, withCount });
      return { items: res.data ?? [], total: res.total ?? (res.data?.length ?? 0), hasMore: Boolean(res.hasMore) };
    } catch (e) { throw planeError(e); }
  },
  /** Lightbase engine-id first, uid fallback — the original used BOTH identities, preserve that. */
  async resolveId(col, id) {
    ensureLb();
    try {
      const raw = await lb.get(COLS[col] ?? col, String(id));
      if (raw?.document ?? raw) return String(id);
    } catch (e) {
      if (!(e instanceof LightbaseError && e.status === 404)) throw planeError(e);
    }
    const doc = await repo.findOne(col, { uid: String(id) });
    return doc ? String(doc.id ?? doc._id) : null;
  },
  async findById(col, id) {
    const engineId = await repo.resolveId(col, id);
    if (!engineId) return null;
    try {
      const raw = await lb.get(COLS[col] ?? col, engineId);
      return raw?.document ?? raw ?? null;
    } catch (e) {
      if (e instanceof LightbaseError && e.status === 404) return null;
      throw planeError(e);
    }
  },
  async findOne(col, where) {
    ensureLb();
    try {
      const res = await lb.query(COLS[col] ?? col, { filter: buildWhereFilter(where), limit: 1 });
      return res.data?.[0] ?? null;
    } catch (e) { throw planeError(e); }
  },
  async create(col, data) {
    ensureLb();
    const record = { uid: randomUUID(), createdAt: nowIso(), updatedAt: nowIso(), ...(data ?? {}) };
    delete record.id;
    // data-plane bridge: user-owned collections carry user_id so the proxy's
    // enforced scoping (eq('user_id', sub)) composes with the app layer.
    if (record.userId !== undefined && record.user_id === undefined && DATA_PLANE_OWNED.includes(COLS[col] ?? col)) {
      record.user_id = record.userId;
    }
    try {
      const created = await lb.insert(COLS[col] ?? col, record);
      return created?.document ?? created ?? record;
    } catch (e) { throw planeError(e); }
  },
  async updateById(col, id, data) {
    const patch = { updatedAt: nowIso() };
    for (const [k, v] of Object.entries(data ?? {})) {
      if (k !== 'id' && k !== '_id' && k !== '_revision' && k !== 'createdAt' && k !== 'uid' && v !== undefined) patch[k] = v;
    }
    try {
      const updated = await lb.update(COLS[col] ?? col, String(id), patch);
      return updated?.document ?? updated ?? null;
    } catch (e) { throw planeError(e); }
  },
  async updateWhere(col, where, data) {
    const doc = await repo.findOne(col, where);
    if (!doc) return null;
    return repo.updateById(col, doc.id ?? doc._id, data);
  },
  async deleteById(col, id) {
    const engineId = await repo.resolveId(col, id);
    if (!engineId) return false;
    try { await lb.delete(COLS[col] ?? col, engineId); return true; }
    catch (e) { throw planeError(e); }
  },
  /** Cascade delete: remove every doc matching `where` (bounded at 1000/run — re-run for more). */
  async deleteWhere(col, where) {
    const { items } = await repo.list(col, { filter: buildWhereFilter(where), sort: 'createdAt:asc', limit: 1000 });
    let n = 0;
    for (const doc of items) {
      try { await repo.deleteById(col, doc.id ?? doc._id); n++; } catch { /* best-effort cascade */ }
    }
    return n;
  },
  async count(col, where) {
    ensureLb();
    try {
      const res = await lb.query(COLS[col] ?? col, { filter: buildWhereFilter(where), limit: 1, withCount: true });
      return res.total ?? 0;
    } catch (e) { throw planeError(e); }
  },
};

// ═════════════════════════ response helpers (EXACT original envelopes) ═════════════════════════
function ok(ctx, data, status = 200, message) {
  return ctx.json({ success: true, data, ...(message ? { message } : {}) }, { status });
}
function fail(ctx, status, message) { return ctx.json({ success: false, error: message }, { status }); }
function h(fn) {
  return async (ctx) => {
    try { return await fn(ctx); }
    catch (e) {
      if (e instanceof AppError) return fail(ctx, e.statusCode, e.message);
      return fail(ctx, 500, 'Internal server error');
    }
  };
}
async function readBody(ctx) {
  try { return await ctx.readJson(); }
  catch { throw new AppError(400, 'Bad body', 'BAD_BODY'); }
}

// Validation — original lib/api-response.ts validationError → 422.
function vStr(v, { required = false, min = 0, max = 10000, field = 'field' } = {}) {
  if (v === undefined || v === null || String(v).trim() === '') {
    if (required) throw new AppError(422, `${field} is required`, 'VALIDATION');
    return undefined;
  }
  const s = String(v).trim();
  if (s.length < min) throw new AppError(422, `${field} must be at least ${min} characters`, 'VALIDATION');
  if (s.length > max) throw new AppError(422, `${field} must be at most ${max} characters`, 'VALIDATION');
  return s;
}
function vEmail(v, { required = false, field = 'email' } = {}) {
  const s = vStr(v, { required, max: 254, field });
  if (s === undefined) return undefined;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw new AppError(422, 'Invalid email format', 'VALIDATION');
  return s.toLowerCase();
}
function vPassword(v, { field = 'password' } = {}) {
  const s = vStr(v, { required: true, max: 200, field });
  if (s.length < 8) throw new AppError(422, 'Password must be at least 8 characters', 'VALIDATION');
  if (!/[A-Z]/.test(s)) throw new AppError(422, 'Password must contain at least one uppercase letter', 'VALIDATION');
  if (!/[a-z]/.test(s)) throw new AppError(422, 'Password must contain at least one lowercase letter', 'VALIDATION');
  if (!/[0-9]/.test(s)) throw new AppError(422, 'Password must contain at least one number', 'VALIDATION');
  return s;
}
function vEnum(v, values, { required = false, field } = {}) {
  if (v === undefined || v === null || v === '') {
    if (required) throw new AppError(422, `${field} is required`, 'VALIDATION');
    return undefined;
  }
  if (!values.includes(v)) throw new AppError(422, `${field} must be one of: ${values.join(', ')}`, 'VALIDATION');
  return v;
}
function vNumber(v, { required = false, min, max, field } = {}) {
  if (v === undefined || v === null || v === '') {
    if (required) throw new AppError(422, `${field} is required`, 'VALIDATION');
    return undefined;
  }
  const n = Number(v);
  if (!Number.isFinite(n)) throw new AppError(422, `${field} must be a number`, 'VALIDATION');
  if (min !== undefined && n < min) throw new AppError(422, `${field} must be at least ${min}`, 'VALIDATION');
  if (max !== undefined && n > max) throw new AppError(422, `${field} must be at most ${max}`, 'VALIDATION');
  return n;
}
/** Identity display names never carry markup (fleet XSS doctrine). */
function sanitizeName(raw, maxLen = 120) {
  let s = String(raw ?? '').replace(/<[^>]*>/g, ' ').replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, maxLen);
  return s;
}
function escapeRegex(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

// ═════════════════════════ member auth (original flows on fleet primitives) ═════════════════════════

function rolesFor(user) {
  const email = String(user?.email ?? '').toLowerCase();
  if (user?.role === 'admin' || user?.role === 'super_admin' || ADMIN_EMAILS.includes(email)) return ['admin'];
  return ['user'];
}
function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash, password, ...safe } = user;
  return safe;
}
function isSuperAdminDoc(user) {
  return user?.role === 'admin' || user?.role === 'super_admin' || ADMIN_EMAILS.includes(String(user?.email ?? '').toLowerCase());
}

async function userByToken(ctx) {
  const bearer = ctx.bearer?.() ?? null;
  const claims = bearer ? verifyGopointJwt(bearer) : null;
  if (!claims?.sub) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  const user = await repo.findOne('users', { uid: claims.sub });
  if (!user) throw new AppError(401, 'Unauthorized', 'UNAUTHORIZED');
  // session rows are REAL: revoked/expired sessions invalidate the bearer (logout is honest)
  if (claims.sid) {
    const session = await repo.findOne('sessions', { sessionId: claims.sid });
    if (!session || session.revoked === true || new Date(session.expiresAt ?? 0) < new Date()) {
      throw new AppError(401, 'Session expired or revoked', 'SESSION_INVALID');
    }
  }
  return user;
}

async function requireAuth(ctx) {
  try { return await userByToken(ctx); }
  catch (e) {
    if (e instanceof AppError) throw e;
    throw planeError(e);
  }
}
async function requireAdmin(ctx) {
  const user = await requireAuth(ctx);
  if (!isSuperAdminDoc(user)) throw new AppError(403, 'Forbidden: admin access required', 'FORBIDDEN');
  return user;
}
async function optionalUser(ctx) {
  try { return await userByToken(ctx); }
  catch { return null; }
}

async function createSession(userId) {
  const sessionId = randomUUID();
  await repo.create('sessions', {
    sessionId,
    userId,
    expiresAt: new Date(Date.now() + JWT_TTL_SEC * 1000).toISOString(),
    revoked: false,
  });
  return sessionId;
}

// ── OTP: 6-digit codes, +10min expiry, single-use `consumed` enforcement (plain storage — faithful) ──
function generateOtp() { return String(randomInt(100000, 1000000)); }
async function issueOtp(email, reason) {
  const code = generateOtp();
  await repo.create('otps', {
    email,
    code,
    reason,
    expiresAt: new Date(Date.now() + OTP_TTL_MS).toISOString(),
    consumed: false,
  });
  return code;
}
/** Resolve the most recent matching OTP; enforce expiry + single use. */
async function consumeOtp(email, code, reason) {
  const { items } = await repo.list('otps', {
    filter: andOf(eq('email', String(email).toLowerCase()), eq('code', String(code)), eq('reason', reason)),
    sort: 'createdAt:desc', limit: 5,
  });
  const otp = items[0];
  if (!otp) return { ok: false, reason: 'invalid' };
  if (otp.consumed === true) return { ok: false, reason: 'invalid' }; // single-use: reuse = invalid
  if (new Date(otp.expiresAt ?? 0) < new Date()) return { ok: false, reason: 'expired' };
  await repo.updateById('otps', otp.id ?? otp._id, { consumed: true, consumedAt: nowIso() });
  return { ok: true, otp };
}

// ═════════════════════════ email (best-effort — never blocks the contract) ═════════════════════════
const BRAND = { name: 'GoPoint Learning', accent: '#05B34D', dark: '#181F25', light: '#E9FBF1' };

function mailShell(title, bodyHtml) {
  return `<!doctype html><html><head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f4f5f7;font-family:Arial,sans-serif;">
<div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e5e7eb;">
  <div style="background:${BRAND.accent};padding:18px 24px;"><strong style="color:#fff;font-size:17px;">${escapeHtml(BRAND.name)}</strong></div>
  <div style="padding:24px;color:${BRAND.dark};line-height:1.6;">${bodyHtml}</div>
  <div style="padding:14px 24px;background:#f9fafb;color:#6b7280;font-size:12px;">Learn with points — GoPoint Learning. Sent via BirrStack Server. BismiLLAH.</div>
</div></body></html>`;
}
function otpBox(code) {
  return `<div style="background:${BRAND.light};padding:20px;text-align:center;font-size:32px;font-weight:bold;color:${BRAND.accent};border-radius:8px;margin:20px 0;letter-spacing:6px;">${escapeHtml(String(code))}</div>`;
}
function bismillah() { return `<h2 style="color:${BRAND.accent};margin:0 0 6px;">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</h2>`; }

async function sendMail(key, to, vars = {}) {
  if (!mailer || !to) return { ok: false, reason: 'mailer-unconfigured' };
  const defs = {
    otp_verification: { subject: 'Verify Your Points Account', html: (v) => `${bismillah()}
      <h1 style="color:${BRAND.dark};">Welcome to Points Learning!</h1>
      <p>As-salamu alaykum ${escapeHtml(v.name ?? '')},</p>
      <p>Your verification code is:</p>${otpBox(v.code)}
      <p>This code will expire in 10 minutes.</p>
      <p>Barakallahu feek,<br/>The Points Team</p>` },
    password_reset_otp: { subject: 'Password Reset Code — Points Learning', html: (v) => `${bismillah()}
      <h1 style="color:${BRAND.dark};">Password Reset Request</h1>
      <p>As-salamu alaykum ${escapeHtml(v.name ?? '')},</p>
      <p>You requested to reset your password. Your reset code is:</p>${otpBox(v.code)}
      <p>This code will expire in 10 minutes.</p>
      <p>If you didn't request this, please ignore this email.</p>
      <p>Barakallahu feek,<br/>The Points Team</p>` },
    welcome: { subject: 'Welcome to Points Learning', html: (v) => `${bismillah()}
      <h1 style="color:${BRAND.dark};">Welcome, ${escapeHtml(v.name ?? 'learner')}!</h1>
      <p>Your GoPoint account is ready. Explore the mindmaps, study the flashcards, and keep your streak alive.</p>
      <p>Barakallahu feek,<br/>The Points Team</p>` },
    payment_confirmation: { subject: 'Payment Confirmed — Points Learning', html: (v) => `${bismillah()}
      <h1 style="color:${BRAND.dark};">Payment Confirmed</h1>
      <p>As-salamu alaykum ${escapeHtml(v.name ?? '')},</p>
      <p>Your payment was successful and the following mini-course(s) are now unlocked:</p>
      <ul>${(v.courses ?? []).map((c) => `<li>${escapeHtml(String(c))}</li>`).join('')}</ul>
      <p><strong>Reference:</strong> ${escapeHtml(v.reference ?? '')}<br/>
      <strong>Amount:</strong> NGN ${escapeHtml(String(v.amount ?? ''))}</p>
      <p>Barakallahu feek,<br/>The Points Team</p>` },
  };
  const t = defs[key];
  if (!t) return { ok: false, reason: 'unknown-template' };
  const html = mailShell(t.subject, t.html(vars));
  const text = `${t.subject}\n${key === 'otp_verification' || key === 'password_reset_otp' ? `Code: ${vars.code} (expires in 10 minutes)` : ''}`;
  try {
    await mailer.send({ to, subject: t.subject, html, text });
    if (lb) { try { await lb.insert(COLS.emailLogs, { to, subject: t.subject, template: key, status: 'sent', sentAt: nowIso() }); } catch { /* best-effort */ } }
    return { ok: true };
  } catch (e) {
    if (lb) { try { await lb.insert(COLS.emailLogs, { to, subject: t.subject, template: key, status: 'failed', error: String(e?.message ?? e).slice(0, 200), sentAt: nowIso() }); } catch { /* best-effort */ } }
    return { ok: false, reason: String(e?.message ?? e).slice(0, 140) };
  }
}

// ═════════════════════════ payments (Flutterwave test-first + Paystack/Monnify honest surfaces) ═════════════════════════
let flw = null;
function flwProvider() {
  if (process.env.BIRR_PAY_SANDBOX === '1') {
    if (!flw || flw.name !== 'sandbox') flw = new SandboxPaymentProvider();
    return flw;
  }
  const pk = process.env[`${PREFIX}_FLW_PUBLIC_KEY`] ?? process.env.FLEET_FLW_PUBLIC_KEY;
  const sk = process.env[`${PREFIX}_FLW_SECRET_KEY`] ?? process.env.FLEET_FLW_SECRET_KEY;
  const hash = process.env[`${PREFIX}_FLW_WEBHOOK_HASH`] ?? process.env.FLEET_FLW_WEBHOOK_HASH;
  if (!pk || !sk) return null;
  if (!flw || flw.name !== 'flutterwave') {
    flw = new FlutterwaveProvider({ publicKey: pk, secretKey: sk, webhookHash: hash ?? '', testMode: true, sandbox: true });
  }
  return flw;
}
function payMode() {
  if (process.env.BIRR_PAY_SANDBOX === '1') return 'sandbox';
  const sk = process.env[`${PREFIX}_FLW_SECRET_KEY`] ?? process.env.FLEET_FLW_SECRET_KEY;
  if (!sk) return 'disabled';
  return /TEST/i.test(sk) ? 'test' : 'live';
}
function paystackConfig() {
  const sk = process.env[`${PREFIX}_PAYSTACK_SECRET_KEY`] ?? process.env.PAYSTACK_SECRET_KEY;
  return sk ? { secretKey: sk } : null;
}
function monnifyConfig() {
  const apiKey = process.env[`${PREFIX}_MONNIFY_API_KEY`] ?? process.env.MONNIFY_API_KEY;
  const secretKey = process.env[`${PREFIX}_MONNIFY_SECRET_KEY`] ?? process.env.MONNIFY_SECRET_KEY;
  const contractCode = process.env[`${PREFIX}_MONNIFY_CONTRACT_CODE`] ?? process.env.MONNIFY_CONTRACT_CODE;
  const baseUrl = (process.env[`${PREFIX}_MONNIFY_BASE_URL`] ?? process.env.MONNIFY_BASE_URL ?? 'https://api.monnify.com').replace(/\/+$/, '');
  if (!apiKey || !secretKey) return null;
  return { apiKey, secretKey, contractCode, baseUrl };
}

async function paystackInitialize(cfg, { email, amount, reference, callbackUrl }) {
  const res = await safeFetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: { Authorization: `Bearer ${cfg.secretKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, amount: Math.round(amount * 100), reference, ...(callbackUrl ? { callback_url: callbackUrl } : {}) }),
    timeoutMs: 15000,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json?.status !== true) throw new AppError(502, `paystack initialize failed: ${String(json?.message ?? res.status).slice(0, 140)}`, 'PAY_PROVIDER_ERROR');
  return { authorizationUrl: json.data?.authorization_url, raw: json.data };
}
async function paystackVerify(cfg, reference) {
  const res = await safeFetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    method: 'GET', headers: { Authorization: `Bearer ${cfg.secretKey}` }, timeoutMs: 15000,
  });
  const json = await res.json().catch(() => ({}));
  const data = json?.data ?? {};
  return { status: String(data.status ?? ''), amount: Number(data.amount ?? 0) / 100, raw: data };
}
async function monnifyToken(cfg, signal) {
  const basic = Buffer.from(`${cfg.apiKey}:${cfg.secretKey}`).toString('base64');
  const res = await safeFetch(`${cfg.baseUrl}/api/v1/auth/login`, {
    method: 'POST', headers: { Authorization: `Basic ${basic}` }, body: JSON.stringify({}), timeoutMs: 15000, signal,
  });
  const json = await res.json().catch(() => ({}));
  const token = json?.responseBody?.accessToken;
  if (!res.ok || !token) throw new AppError(502, 'monnify auth failed', 'PAY_PROVIDER_ERROR');
  return token;
}
async function monnifyInitialize(cfg, { customerName, customerEmail, amount, reference, description, redirectUrl }) {
  const token = await monnifyToken(cfg);
  const res = await safeFetch(`${cfg.baseUrl}/api/v1/transactions`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      amount, currencyCode: 'NGN', customerName, customerEmail, paymentReference: reference,
      paymentDescription: description, redirectUrl,
      ...(cfg.contractCode ? { contractCode: cfg.contractCode } : {}),
    }),
    timeoutMs: 15000,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json?.responseBody) throw new AppError(502, `monnify initialize failed: ${String(json?.responseMessage ?? res.status).slice(0, 140)}`, 'PAY_PROVIDER_ERROR');
  return json.responseBody;
}
async function monnifyVerify(cfg, reference) {
  const token = await monnifyToken(cfg);
  const res = await safeFetch(`${cfg.baseUrl}/api/v1/transactions/${encodeURIComponent(reference)}`, {
    method: 'GET', headers: { Authorization: `Bearer ${token}` }, timeoutMs: 15000,
  });
  const json = await res.json().catch(() => ({}));
  const body = json?.responseBody ?? {};
  return { status: String(body.paymentStatus ?? ''), amount: Number(body.amount ?? 0), raw: body };
}

/** Idempotent grant via user_minicourses — returns count of NEW grants. */
async function grantAccess(userId, minicourseIds, { amount = 0, paymentMethod = 'free', reference = '' } = {}) {
  let granted = 0;
  const grantedTitles = [];
  for (const courseId of minicourseIds.slice(0, 50)) {
    const existing = await repo.findOne('userMinicourses', { userId, minicourseId: String(courseId) });
    if (existing) continue;
    await repo.create('userMinicourses', {
      userId,
      minicourseId: String(courseId),
      purchaseDate: nowIso(),
      amount: Number(amount) || 0,
      paymentMethod,
      transactionReference: reference,
    });
    granted++;
    const mc = await repo.findOne('minicourses', { uid: String(courseId) }).catch(() => null);
    grantedTitles.push(mc?.title ?? String(courseId));
  }
  return { granted, grantedTitles };
}

async function settleTransaction(reference, { paymentData, providerReference } = {}) {
  const row = await repo.findOne('transactions', { reference });
  if (!row) return null;
  if (row.status === 'success') return row; // idempotent
  return repo.updateById('transactions', row.id ?? row._id, {
    status: 'success',
    paidAt: nowIso(),
    ...(paymentData !== undefined ? { paymentData } : {}),
    ...(providerReference ? { providerReference } : {}),
  });
}

function hexSigEqual(a, b) {
  const bufA = Buffer.from(String(a ?? ''), 'utf8');
  const bufB = Buffer.from(String(b ?? ''), 'utf8');
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

// ═════════════════════════ learning: SM-2 (EXACT route-level original) ═════════════════════════
function sm2Next(quality, repetition, interval, easeFactor) {
  let newRepetition = repetition;
  let newInterval = interval;
  if (quality >= 3) {
    if (newRepetition === 0) newInterval = 1;
    else if (newRepetition === 1) newInterval = 6;
    else newInterval = Math.round(interval * easeFactor);
    newRepetition += 1;
  } else {
    newRepetition = 0;
    newInterval = 1;
  }
  let newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (newEaseFactor < 1.3) newEaseFactor = 1.3;
  const nextReviewDate = new Date(Date.now() + newInterval * 24 * 60 * 60 * 1000).toISOString();
  return { interval: newInterval, repetition: newRepetition, easeFactor: newEaseFactor, nextReviewDate };
}

/** users.streak / lastStudyDate — two-streak doctrine: yesterday→+1 else reset 1. */
async function touchStudyStreak(user) {
  const today = dayStr();
  const last = user.lastStudyDate ? dayStr(user.lastStudyDate) : null;
  if (last === today) return; // already counted today
  const yesterday = dayStr(new Date(Date.now() - 24 * 60 * 60 * 1000));
  const newStreak = last === yesterday ? Number(user.streak ?? 0) + 1 : 1;
  await repo.updateById('users', user.id ?? user._id, { streak: newStreak, lastStudyDate: nowIso() });
}

async function minicourseById(id) {
  if (!id) return null;
  const byUid = await repo.findOne('minicourses', { uid: String(id) });
  if (byUid) return byUid;
  return repo.findById('minicourses', String(id));
}

async function getOrCreateProgress(userId, minicourseId) {
  const existing = await repo.findOne('userProgress', { userId, minicourseId });
  if (existing) return existing;
  return repo.create('userProgress', {
    userId,
    minicourseId,
    viewedNodes: [],
    flashcardsStudied: [],
    flashcardSchedule: [],
    bookmarks: [],
    notes: [],
    completedAt: null,
    totalTimeSpent: 0,
    lastAccessedAt: nowIso(),
  });
}

async function getOrCreateStreak(userId) {
  const existing = await repo.findOne('streaks', { userId });
  if (existing) return existing;
  return repo.create('streaks', {
    userId,
    currentStreak: 0,
    longestStreak: 0,
    lastActivityDate: nowIso(),
    freezesAvailable: 2,
  });
}

// ═════════════════════════════ app definition ═════════════════════════════
export const gopointApp = defineApp({
  name: NAME,
  mount: '/',
  appKeyset: jwtKeys() ?? undefined,
  version: VERSION,
  description: 'GoPoint — Points Learning Platform API (auth+OTP, minicourses, mindmaps, flashcards SM-2, streaks, payments, certificates, admin)',
  env: [
    `${PREFIX}_LIGHTBASE_BASE_URL`, `${PREFIX}_LIGHTBASE_PROJECT_ID`, `${PREFIX}_LIGHTBASE_API_KEY`,
    'FLEET_LIGHTBASE_BASE_URL', `${PREFIX}_JWT_SECRET`, 'BIRR_JWT_SECRET', 'BIRR_BOOTSTRAP_ADMIN_KEY',
    `${PREFIX}_PLATFORM_ADMIN_EMAILS`, 'FLEET_PLATFORM_ADMIN_EMAILS', 'ADMIN_PASSWORD',
    `${PREFIX}_PUBLIC_BASE_URL`, 'PUBLIC_SITE_URL', 'CORS_ORIGINS', 'FLEET_CORS_ORIGINS',
    `${PREFIX}_FLW_PUBLIC_KEY`, `${PREFIX}_FLW_SECRET_KEY`, `${PREFIX}_FLW_WEBHOOK_HASH`,
    'FLEET_FLW_PUBLIC_KEY', 'FLEET_FLW_SECRET_KEY', 'FLEET_FLW_WEBHOOK_HASH', 'BIRR_PAY_SANDBOX',
    `${PREFIX}_PAYSTACK_SECRET_KEY`, 'PAYSTACK_SECRET_KEY',
    `${PREFIX}_MONNIFY_API_KEY`, `${PREFIX}_MONNIFY_SECRET_KEY`, `${PREFIX}_MONNIFY_CONTRACT_CODE`, `${PREFIX}_MONNIFY_BASE_URL`,
    'MONNIFY_API_KEY', 'MONNIFY_SECRET_KEY', 'MONNIFY_CONTRACT_CODE', 'MONNIFY_BASE_URL',
    'GMAIL_SMTP_USER', 'GMAIL_SMTP_PASS', 'GMAIL_SMTP_PORT', 'GMAIL_SMTP_HOST', 'GMAIL_SMTP_SECURE', 'GMAIL_SMTP_FROM', 'GMAIL_SMTP_FROM_NAME',
    `${PREFIX}_SMTP_HOST`, `${PREFIX}_SMTP_PORT`, `${PREFIX}_SMTP_SECURE`, `${PREFIX}_SMTP_USER`, `${PREFIX}_SMTP_PASS`, `${PREFIX}_SMTP_FROM`, `${PREFIX}_SMTP_FROM_NAME`,
    'MAIL_RELAY_TOKEN',
  ],
  routes: [
    ...infoRoutes({ name: NAME, version: VERSION }),
    ...mailRoutes({ prefix: PREFIX, lb, mailer, app: NAME }),

    // ── health (original contract: DB connectivity + collection count) ──
    {
      method: 'GET', path: '/api/health', auth: 'public', rate: 'public',
      openapi: { summary: 'Health (DB connectivity + collection count)', tag: 'meta' },
      handler: h(async (ctx) => {
        ensureLb();
        try {
          const results = await Promise.allSettled(ENSURE.map((c) => lb.query(c, { limit: 1 }, ctx.signal)));
          const collections = results.filter((r) => r.status === 'fulfilled').length;
          return ctx.json({ status: 'healthy', timestamp: nowIso(), database: 'connected', collections });
        } catch {
          return ctx.json({ status: 'unhealthy', timestamp: nowIso(), error: 'Database connection failed' }, { status: 500 });
        }
      }),
    },

    // ── public catalog reads ──
    {
      method: 'GET', path: '/api/minicourses', auth: 'public', rate: 'public', cache: 15,
      openapi: { summary: 'Mini-courses (published only; category/search/level/price filters; newest|price-low|price-high|name sorts)', tag: 'catalog' },
      handler: h(async (ctx) => {
        const q = ctx.query;
        const category = q.get('category');
        const search = q.get('search');
        const level = q.get('level');
        const priceFilter = q.get('price');
        const sort = q.get('sort') || 'newest';
        const { items } = await repo.list('minicourses', { filter: buildWhereFilter({ status: 'published' }), sort: 'createdAt:desc', limit: 1000 });
        let minicourses = items;
        if (category) minicourses = minicourses.filter((mc) => mc.category === category);
        if (search) {
          const s = String(search).toLowerCase();
          minicourses = minicourses.filter((mc) =>
            String(mc.title ?? '').toLowerCase().includes(s) ||
            String(mc.description ?? '').toLowerCase().includes(s) ||
            (Array.isArray(mc.tags) && mc.tags.some((tag) => String(tag).toLowerCase().includes(s))));
        }
        if (level) minicourses = minicourses.filter((mc) => mc.difficulty === level);
        if (priceFilter === 'free') minicourses = minicourses.filter((mc) => Number(mc.price ?? 0) === 0);
        else if (priceFilter === 'paid') minicourses = minicourses.filter((mc) => Number(mc.price ?? 0) > 0);
        if (sort === 'newest') minicourses.sort((a, b) => new Date(b.createdAt ?? 0).getTime() - new Date(a.createdAt ?? 0).getTime());
        else if (sort === 'price-low') minicourses.sort((a, b) => Number(a.price ?? 0) - Number(b.price ?? 0));
        else if (sort === 'price-high') minicourses.sort((a, b) => Number(b.price ?? 0) - Number(a.price ?? 0));
        else if (sort === 'name') minicourses.sort((a, b) => String(a.title ?? '').localeCompare(String(b.title ?? '')));
        return ok(ctx, minicourses);
      }),
    },
    {
      method: 'GET', path: '/api/minicourses/:id', auth: 'public', rate: 'public', cache: 15,
      openapi: { summary: 'Mini-course detail (published; owned flag for authed callers)', tag: 'catalog' },
      handler: h(async (ctx) => {
        let mc = await minicourseById(ctx.params.id);
        if (mc && mc.status !== 'published') mc = null; // public detail: published only (original contract)
        if (!mc) throw new AppError(404, 'Mini-course not found', 'NOT_FOUND');
        let owned = false;
        const user = await optionalUser(ctx);
        if (user) {
          const purchase = await repo.findOne('userMinicourses', { userId: user.uid, minicourseId: mc.uid ?? mc.id });
          owned = Boolean(purchase);
        }
        return ok(ctx, { minicourse: mc, owned });
      }),
    },
    {
      method: 'GET', path: '/api/tracks', auth: 'public', rate: 'public', cache: 30,
      openapi: { summary: 'Tracks (?category=&level=; sorted by code)', tag: 'catalog' },
      handler: h(async (ctx) => {
        const category = ctx.query.get('category');
        const level = ctx.query.get('level');
        const { items } = await repo.list('tracks', { sort: 'createdAt:asc', limit: 1000 });
        let tracks = items;
        if (category) tracks = tracks.filter((t) => t.category === category);
        if (level) tracks = tracks.filter((t) => t.level === level);
        tracks.sort((a, b) => String(a.code ?? '').localeCompare(String(b.code ?? '')));
        return ok(ctx, tracks);
      }),
    },
    {
      method: 'GET', path: '/api/categories', auth: 'public', rate: 'public', cache: 30,
      openapi: { summary: 'Categories', tag: 'catalog' },
      handler: h(async (ctx) => {
        const { items } = await repo.list('categories', { sort: 'name:asc', limit: 500 });
        return ok(ctx, items);
      }),
    },
    {
      method: 'GET', path: '/api/tags', auth: 'public', rate: 'public', cache: 30,
      openapi: { summary: 'Tags', tag: 'catalog' },
      handler: h(async (ctx) => {
        const { items } = await repo.list('tags', { sort: 'name:asc', limit: 500 });
        return ok(ctx, items);
      }),
    },

    // ── auth: register (password policy + OTP email verification + streaks row) ──
    {
      method: 'POST', path: '/api/auth/register', auth: 'public', rate: 'auth',
      openapi: { summary: 'Register (password ≥8 + upper + lower + digit; 6-digit OTP email verification; returns user + JWT)', tag: 'auth' },
      handler: h(async (ctx) => {
        ensureKeys();
        const body = await readBody(ctx);
        const email = vEmail(body.email, { required: true });
        const name = sanitizeName(body.name);
        if (!name) throw new AppError(422, 'Name is required', 'VALIDATION');
        const password = vPassword(body.password);
        const existing = await repo.findOne('users', { email });
        if (existing) throw new AppError(400, 'Email already registered', 'CONFLICT');
        const user = await repo.create('users', {
          email,
          name,
          passwordHash: await kitHashPassword(password),
          role: 'user',
          academicLevel: body.academicLevel ?? undefined,
          fieldOfStudy: body.fieldOfStudy ?? undefined,
          avatar: body.avatar ?? undefined,
          emailVerified: false,
          streak: 0,
          lastStudyDate: null,
          loginAttempts: 0,
          lockedUntil: null,
          lastLogin: null,
        });
        // OTP email verification (6 digits, +10 min) + welcome mail — best-effort, never blocking
        const code = await issueOtp(email, 'email-verification');
        void sendMail('otp_verification', email, { name, code }).catch(() => undefined);
        void sendMail('welcome', email, { name }).catch(() => undefined);
        const sessionId = await createSession(user.uid);
        // initialize user streak (original contract: streaks row at registration)
        await getOrCreateStreak(user.uid).catch(() => undefined);
        const token = signJwt({ sub: user.uid, sid: sessionId, email, roles: rolesFor(user), name });
        return ok(ctx, {
          user: sanitizeUser(user),
          token,
        }, 200, 'Registration successful! Please check your email for verification code.');
      }),
    },

    // ── auth: login (scrypt verify; lockout 5 fails/15min; session + JWT) ──
    {
      method: 'POST', path: '/api/auth/login', auth: 'public', rate: 'auth',
      openapi: { summary: 'Login (scrypt; lockout after 5 fails/15min; returns user + JWT in body)', tag: 'auth' },
      handler: h(async (ctx) => {
        ensureKeys();
        const body = await readBody(ctx);
        const email = vEmail(body.email, { required: true });
        const password = vStr(body.password, { required: true, max: 200, field: 'password' });
        const user = await repo.findOne('users', { email });
        if (!user) throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
        const lockedUntil = user.lockedUntil ? new Date(user.lockedUntil) : null;
        if (lockedUntil && lockedUntil > new Date()) {
          const mins = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 60000));
          throw new AppError(401, `Account temporarily locked after too many failed attempts. Try again in ${mins} minute(s).`, 'ACCOUNT_LOCKED');
        }
        const valid = await kitVerifyPassword(password, String(user.passwordHash ?? '')).catch(() => false);
        if (!valid) {
          const attempts = Number(user.loginAttempts ?? 0) + 1;
          if (attempts >= LOCKOUT_LIMIT) {
            await repo.updateById('users', user.id ?? user._id, { loginAttempts: 0, lockedUntil: new Date(Date.now() + LOCKOUT_MS).toISOString() }).catch(() => undefined);
          } else {
            await repo.updateById('users', user.id ?? user._id, { loginAttempts: attempts }).catch(() => undefined);
          }
          throw new AppError(401, 'Invalid email or password', 'INVALID_CREDENTIALS');
        }
        await repo.updateById('users', user.id ?? user._id, { loginAttempts: 0, lockedUntil: null, lastLogin: nowIso() });
        const sessionId = await createSession(user.uid);
        const token = signJwt({ sub: user.uid, sid: sessionId, email: String(user.email).toLowerCase(), roles: rolesFor(user), name: user.name });
        return ok(ctx, { user: sanitizeUser(user), token }, 200, 'Login successful');
      }),
    },

    // ── auth: forgot-password (always success message — never reveals existence) ──
    {
      method: 'POST', path: '/api/auth/forgot-password', auth: 'public', rate: 'auth',
      openapi: { summary: 'Forgot password (OTP password-reset + email; always success message)', tag: 'auth' },
      handler: h(async (ctx) => {
        const body = await readBody(ctx);
        const email = vEmail(body.email, { required: true });
        const user = await repo.findOne('users', { email });
        if (user) {
          const code = await issueOtp(email, 'password-reset');
          void sendMail('password_reset_otp', email, { name: user.name, code }).catch(() => undefined);
        }
        return ok(ctx, null, 200, 'If the email exists, a reset code has been sent');
      }),
    },

    // ── auth: reset-password (validate OTP; consume; revoke all sessions) ──
    {
      method: 'POST', path: '/api/auth/reset-password', auth: 'public', rate: 'auth',
      openapi: { summary: 'Reset password ({email, code, newPassword}; single-use OTP; revokes all sessions)', tag: 'auth' },
      handler: h(async (ctx) => {
        const body = await readBody(ctx);
        const email = vEmail(body.email, { required: true });
        const code = vStr(body.code, { required: true, max: 10, field: 'code' });
        const newPassword = vPassword(body.newPassword);
        const user = await repo.findOne('users', { email });
        if (!user) throw new AppError(400, 'Invalid reset code', 'INVALID_CODE');
        const result = await consumeOtp(email, code, 'password-reset');
        if (!result.ok) {
          throw new AppError(400, result.reason === 'expired' ? 'Reset code has expired' : 'Invalid reset code', result.reason === 'expired' ? 'CODE_EXPIRED' : 'INVALID_CODE');
        }
        await repo.updateById('users', user.id ?? user._id, { passwordHash: await kitHashPassword(newPassword), loginAttempts: 0, lockedUntil: null });
        // revoke all sessions (original deleted rows; the unified ledger marks revoked — same effect, auditable)
        await repo.deleteWhere('sessions', { userId: user.uid, revoked: false }).catch(() => 0);
        return ok(ctx, null, 200, 'Password reset successfully. Please login with your new password.');
      }),
    },

    // ── auth: verify-email (Bearer; most recent email-verification OTP) ──
    {
      method: 'POST', path: '/api/auth/verify-email', auth: 'any', rate: 'auth',
      openapi: { summary: 'Verify email ({code}; single-use email-verification OTP)', tag: 'auth' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const body = await readBody(ctx);
        const code = vStr(body.code, { required: true, max: 10, field: 'code' });
        const result = await consumeOtp(user.email, code, 'email-verification');
        if (!result.ok) {
          throw new AppError(400, result.reason === 'expired' ? 'Verification code has expired' : 'Invalid verification code', result.reason === 'expired' ? 'CODE_EXPIRED' : 'INVALID_CODE');
        }
        await repo.updateById('users', user.id ?? user._id, { emailVerified: true });
        return ok(ctx, null, 200, 'Email verified successfully');
      }),
    },

    // ── auth: resend-otp (Bearer; new verification OTP + email) ──
    {
      method: 'POST', path: '/api/auth/resend-otp', auth: 'any', rate: 'auth',
      openapi: { summary: 'Resend verification OTP (Bearer)', tag: 'auth' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        if (user.emailVerified === true) throw new AppError(400, 'Email already verified', 'ALREADY_VERIFIED');
        const code = await issueOtp(user.email, 'email-verification');
        void sendMail('otp_verification', user.email, { name: user.name, code }).catch(() => undefined);
        return ok(ctx, null, 200, 'Verification code sent successfully');
      }),
    },

    // ── auth: me / logout ──
    {
      method: 'GET', path: '/api/auth/me', auth: 'any', rate: 'auth',
      openapi: { summary: 'Current member profile (sanitized)', tag: 'auth' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        return ok(ctx, { user: sanitizeUser(user) });
      }),
    },
    {
      method: 'POST', path: '/api/auth/logout', auth: 'any', rate: 'auth',
      openapi: { summary: 'Logout (revokes the bearer session row)', tag: 'auth' },
      handler: h(async (ctx) => {
        const bearer = ctx.bearer?.() ?? null;
        const claims = bearer ? verifyGopointJwt(bearer) : null;
        if (claims?.sid) {
          const session = await repo.findOne('sessions', { sessionId: claims.sid }).catch(() => null);
          if (session) await repo.updateById('sessions', session.id ?? session._id, { revoked: true }).catch(() => undefined);
        }
        return ok(ctx, null, 200, 'Logged out successfully');
      }),
    },

    // ── member: profile / password / streak / progress / stats / owned ──
    {
      method: 'PUT', path: '/api/user/profile', auth: 'any', rate: 'public',
      openapi: { summary: 'Update profile (name/academicLevel/fieldOfStudy/avatar)', tag: 'user' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const body = await readBody(ctx);
        const name = sanitizeName(body.name);
        if (!name) throw new AppError(422, 'Name is required', 'VALIDATION');
        const updated = await repo.updateById('users', user.id ?? user._id, {
          name,
          academicLevel: body.academicLevel ?? undefined,
          fieldOfStudy: body.fieldOfStudy ?? undefined,
          avatar: body.avatar ?? undefined,
        });
        return ok(ctx, { user: sanitizeUser(updated ?? user) });
      }),
    },
    {
      method: 'POST', path: '/api/user/change-password', auth: 'any', rate: 'auth',
      openapi: { summary: 'Change password (verify current; policy; scrypt new)', tag: 'user' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const body = await readBody(ctx);
        const { currentPassword, newPassword } = body;
        if (!currentPassword || !newPassword) throw new AppError(422, 'Both current and new passwords are required', 'VALIDATION');
        const valid = vPassword(newPassword);
        const okCurrent = await kitVerifyPassword(String(currentPassword), String(user.passwordHash ?? '')).catch(() => false);
        if (!okCurrent) throw new AppError(400, 'Current password is incorrect', 'INVALID_CREDENTIALS');
        await repo.updateById('users', user.id ?? user._id, { passwordHash: await kitHashPassword(valid) });
        return ok(ctx, null, 200, 'Password changed successfully');
      }),
    },
    {
      method: 'GET', path: '/api/user/streak', auth: 'any', rate: 'public',
      openapi: { summary: 'Study streak (streaks row get-or-create; freezesAvailable 2)', tag: 'user' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const streak = await getOrCreateStreak(user.uid);
        return ok(ctx, streak);
      }),
    },
    {
      method: 'GET', path: '/api/user/progress', auth: 'any', rate: 'public',
      openapi: { summary: 'All user progress (sorted by lastAccessed)', tag: 'user' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const { items } = await repo.list('userProgress', { filter: buildWhereFilter({ userId: user.uid }), sort: 'lastAccessedAt:desc', limit: 500 });
        return ok(ctx, items);
      }),
    },
    {
      method: 'GET', path: '/api/user/stats', auth: 'any', rate: 'public',
      openapi: { summary: 'User stats (owned count, completed count, total study time, certificates)', tag: 'user' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const owned = await repo.list('userMinicourses', { filter: buildWhereFilter({ userId: user.uid }), limit: 1000 });
        const progress = await repo.list('userProgress', { filter: buildWhereFilter({ userId: user.uid }), limit: 1000 });
        const completed = progress.items.filter((p) => Boolean(p.completedAt));
        const totalStudyTime = progress.items.reduce((sum, p) => sum + (Number(p.totalTimeSpent ?? 0) || 0), 0);
        return ok(ctx, {
          totalMinicourses: owned.items.length,
          completedMinicourses: completed.length,
          totalStudyTime,
          certificates: completed.length, // every completed mini-course yields a certificate (CERT-<uid8>-<mcid8>)
        });
      }),
    },
    {
      method: 'GET', path: '/api/user/minicourses', auth: 'any', rate: 'public',
      openapi: { summary: 'Owned mini-courses (enriched with user_progress)', tag: 'user' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const ownership = await repo.list('userMinicourses', { filter: buildWhereFilter({ userId: user.uid }), limit: 500 });
        const minicourseIds = [...new Set(ownership.items.map((o) => String(o.minicourseId)))];
        if (minicourseIds.length === 0) return ok(ctx, []);
        const courses = [];
        for (const id of minicourseIds) {
          const mc = await minicourseById(id);
          if (mc) courses.push(mc);
        }
        const progress = await repo.list('userProgress', { filter: buildWhereFilter({ userId: user.uid }), limit: 500 });
        const progressMap = new Map(progress.items.map((p) => [String(p.minicourseId), p]));
        const enriched = courses.map((course) => ({ ...course, progress: progressMap.get(String(course.uid ?? course.id)) ?? null }));
        return ok(ctx, enriched);
      }),
    },

    // ── member: bookmarks (list/create dedupe/delete ?id=) ──
    {
      method: ['GET', 'POST', 'DELETE'], path: '/api/user/bookmarks', auth: 'any', rate: 'public',
      openapi: { summary: 'Bookmarks (GET list | POST create dedupe | DELETE ?id=)', tag: 'user' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        if (ctx.method === 'GET') {
          const { items } = await repo.list('bookmarks', { filter: buildWhereFilter({ userId: user.uid }), sort: 'createdAt:desc', limit: 500 });
          return ok(ctx, items, 200, 'Bookmarks fetched successfully');
        }
        if (ctx.method === 'POST') {
          const body = await readBody(ctx);
          const { minicourseId, nodeId } = body;
          if (!minicourseId || !nodeId) throw new AppError(422, 'Missing required fields', 'VALIDATION');
          const existing = await repo.findOne('bookmarks', { userId: user.uid, minicourseId: String(minicourseId), nodeId: String(nodeId) });
          if (existing) throw new AppError(400, 'Bookmark already exists', 'CONFLICT');
          const bookmark = await repo.create('bookmarks', { userId: user.uid, minicourseId: String(minicourseId), nodeId: String(nodeId) });
          return ok(ctx, bookmark, 200, 'Bookmark added successfully');
        }
        const bookmarkId = ctx.query.get('id');
        if (!bookmarkId) throw new AppError(422, 'Bookmark ID required', 'VALIDATION');
        const bookmark = await repo.findById('bookmarks', bookmarkId);
        if (!bookmark || bookmark.userId !== user.uid) throw new AppError(404, 'Bookmark not found', 'NOT_FOUND');
        await repo.deleteById('bookmarks', bookmarkId);
        return ok(ctx, null, 200, 'Bookmark removed successfully');
      }),
    },

    // ── member: notes (ownership-checked CRUD) ──
    {
      method: ['GET', 'POST', 'PUT', 'DELETE'], path: '/api/user/notes', auth: 'any', rate: 'public',
      openapi: { summary: 'Notes (GET ?minicourseId= | POST | PUT {noteId,content} | DELETE ?id=; ownership-checked)', tag: 'user' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        if (ctx.method === 'GET') {
          const minicourseId = ctx.query.get('minicourseId');
          const where = minicourseId ? { userId: user.uid, minicourseId } : { userId: user.uid };
          const { items } = await repo.list('notes', { filter: buildWhereFilter(where), sort: 'createdAt:desc', limit: 500 });
          return ok(ctx, items, 200, 'Notes fetched successfully');
        }
        if (ctx.method === 'POST') {
          const body = await readBody(ctx);
          const { minicourseId, nodeId, content } = body;
          if (!minicourseId || !nodeId || !content) throw new AppError(422, 'Missing required fields', 'VALIDATION');
          const note = await repo.create('notes', {
            userId: user.uid,
            minicourseId: String(minicourseId),
            nodeId: String(nodeId),
            content: vStr(content, { required: true, max: 10000, field: 'content' }),
          });
          return ok(ctx, note, 200, 'Note added successfully');
        }
        if (ctx.method === 'PUT') {
          const body = await readBody(ctx);
          const { noteId, content } = body;
          if (!noteId || !content) throw new AppError(422, 'Missing required fields', 'VALIDATION');
          const note = await repo.findById('notes', String(noteId));
          if (!note || note.userId !== user.uid) throw new AppError(404, 'Note not found', 'NOT_FOUND');
          const updated = await repo.updateById('notes', note.id ?? note._id, { content: vStr(content, { required: true, max: 10000, field: 'content' }) });
          return ok(ctx, updated ?? note, 200, 'Note updated successfully');
        }
        const noteId = ctx.query.get('id');
        if (!noteId) throw new AppError(422, 'Note ID required', 'VALIDATION');
        const note = await repo.findById('notes', noteId);
        if (!note || note.userId !== user.uid) throw new AppError(404, 'Note not found', 'NOT_FOUND');
        await repo.deleteById('notes', noteId);
        return ok(ctx, null, 200, 'Note deleted successfully');
      }),
    },

    // ── learning: start (ownership-gated 403) ──
    {
      method: 'POST', path: '/api/minicourses/:id/start', auth: 'any', rate: 'public',
      openapi: { summary: 'Start mini-course (ownership-gated 403; get-or-create user_progress)', tag: 'learning' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const id = String(ctx.params.id);
        const mc = await minicourseById(id);
        if (!mc) throw new AppError(404, 'Mini-course not found', 'NOT_FOUND');
        const ownership = await repo.findOne('userMinicourses', { userId: user.uid, minicourseId: mc.uid ?? mc.id });
        if (!ownership) throw new AppError(403, 'You do not own this mini-course', 'FORBIDDEN');
        let progress = await repo.findOne('userProgress', { userId: user.uid, minicourseId: mc.uid ?? mc.id });
        if (progress) {
          await repo.updateById('userProgress', progress.id ?? progress._id, { lastAccessedAt: nowIso() });
        } else {
          progress = await getOrCreateProgress(user.uid, mc.uid ?? mc.id);
        }
        return ok(ctx, { minicourse: mc, progress });
      }),
    },

    // ── learning: progress GET (empty defaults) / PATCH (ALL actions + completion auto-check) ──
    {
      method: 'GET', path: '/api/minicourses/:id/progress', auth: 'any', rate: 'public',
      openapi: { summary: 'Mini-course progress (empty defaults if none)', tag: 'learning' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const progress = await repo.findOne('userProgress', { userId: user.uid, minicourseId: String(ctx.params.id) });
        if (!progress) {
          return ok(ctx, { viewedNodes: [], flashcardsStudied: [], totalTimeSpent: 0, bookmarks: [], notes: [] });
        }
        return ok(ctx, progress);
      }),
    },
    {
      method: 'PATCH', path: '/api/minicourses/:id/progress', auth: 'any', rate: 'public',
      openapi: { summary: 'Update progress (view_node, study_flashcard, add_time, bookmark ops, note ops, direct writes; completion auto-check)', tag: 'learning' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const body = await readBody(ctx);
        const id = String(ctx.params.id);
        const { viewedNodes, flashcardsStudied, totalTimeSpent, action, data } = body;
        const progress = await repo.findOne('userProgress', { userId: user.uid, minicourseId: id });
        if (!progress) throw new AppError(404, 'Progress not found', 'NOT_FOUND');
        const progressId = progress.id ?? progress._id;
        const updates = { lastAccessedAt: nowIso() };

        if (action === 'view_node' && data?.nodeId) {
          const current = Array.isArray(progress.viewedNodes) ? progress.viewedNodes : [];
          if (!current.includes(String(data.nodeId))) updates.viewedNodes = [...current, String(data.nodeId)];
        } else if (action === 'study_flashcard' && data?.flashcardId) {
          const current = Array.isArray(progress.flashcardsStudied) ? progress.flashcardsStudied : [];
          if (!current.includes(String(data.flashcardId))) updates.flashcardsStudied = [...current, String(data.flashcardId)];
        } else if (action === 'add_time' && data?.timeInSeconds !== undefined) {
          const secs = Number(data.timeInSeconds);
          if (!Number.isFinite(secs) || secs < 0) throw new AppError(422, 'timeInSeconds must be a non-negative number', 'VALIDATION');
          updates.totalTimeSpent = (Number(progress.totalTimeSpent ?? 0) || 0) + secs;
        } else if (action === 'add_bookmark' && data?.nodeId && data?.nodeName) {
          const current = Array.isArray(progress.bookmarks) ? progress.bookmarks : [];
          updates.bookmarks = [...current, { nodeId: String(data.nodeId), nodeName: String(data.nodeName), createdAt: nowIso() }];
        } else if (action === 'remove_bookmark' && data?.nodeId) {
          const current = Array.isArray(progress.bookmarks) ? progress.bookmarks : [];
          updates.bookmarks = current.filter((b) => b?.nodeId !== String(data.nodeId));
        } else if (action === 'add_note' && data?.nodeId && data?.content) {
          const current = Array.isArray(progress.notes) ? progress.notes : [];
          updates.notes = [...current, { id: Date.now().toString(), nodeId: String(data.nodeId), nodeName: data.nodeName ? String(data.nodeName) : '', content: String(data.content), createdAt: nowIso() }];
        } else if (action === 'update_note' && data?.noteId && data?.content) {
          const current = Array.isArray(progress.notes) ? progress.notes : [];
          updates.notes = current.map((n) => (n?.id === String(data.noteId) ? { ...n, content: String(data.content), updatedAt: nowIso() } : n));
        } else if (action === 'delete_note' && data?.noteId) {
          const current = Array.isArray(progress.notes) ? progress.notes : [];
          updates.notes = current.filter((n) => n?.id !== String(data.noteId));
        } else {
          // direct field writes (original contract)
          if (viewedNodes !== undefined) {
            if (!Array.isArray(viewedNodes)) throw new AppError(422, 'viewedNodes must be an array', 'VALIDATION');
            updates.viewedNodes = viewedNodes.map(String);
          }
          if (flashcardsStudied !== undefined) {
            if (!Array.isArray(flashcardsStudied)) throw new AppError(422, 'flashcardsStudied must be an array', 'VALIDATION');
            updates.flashcardsStudied = flashcardsStudied.map(String);
          }
          if (totalTimeSpent !== undefined) {
            const secs = Number(totalTimeSpent);
            if (!Number.isFinite(secs) || secs < 0) throw new AppError(422, 'totalTimeSpent must be a non-negative number', 'VALIDATION');
            updates.totalTimeSpent = secs;
          }
        }

        await repo.updateById('userProgress', progressId, updates);

        // completion auto-check: ALL mindmap nodes viewed + ≥1 flashcard + ≥1200s (original contract)
        if (!progress.completedAt) {
          const minicourse = await minicourseById(id);
          const totalNodes = minicourse?.mindmap?.nodes?.length ?? 0;
          const viewedCount = (updates.viewedNodes ?? progress.viewedNodes ?? []).length;
          const timeSpent = updates.totalTimeSpent ?? progress.totalTimeSpent ?? 0;
          const flashcardCount = (updates.flashcardsStudied ?? progress.flashcardsStudied ?? []).length;
          if (totalNodes > 0 && viewedCount >= totalNodes && flashcardCount > 0 && timeSpent >= COMPLETION_MIN_SECONDS) {
            updates.completedAt = nowIso();
            await repo.updateById('userProgress', progressId, { completedAt: updates.completedAt });
          }
        }

        const updatedProgress = await repo.findOne('userProgress', { userId: user.uid, minicourseId: id });
        return ok(ctx, updatedProgress);
      }),
    },

    // ── flashcards: list (?minicourseId=&nodeId=&dueOnly=true) + create (SM-2 defaults) ──
    {
      method: ['GET', 'POST'], path: '/api/flashcards', auth: 'any', rate: 'public',
      openapi: { summary: 'Flashcards (GET ?minicourseId=&nodeId=&dueOnly=true | POST create with SM-2 defaults)', tag: 'learning' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        if (ctx.method === 'GET') {
          const minicourseId = ctx.query.get('minicourseId');
          const nodeId = ctx.query.get('nodeId');
          const dueOnly = ctx.query.get('dueOnly') === 'true';
          const leaves = [eq('userId', user.uid)];
          if (minicourseId) leaves.push(eq('minicourseId', minicourseId));
          if (nodeId) leaves.push(eq('nodeId', nodeId));
          const { items } = await repo.list('flashcards', { filter: leaves.length === 1 ? leaves[0] : andOf(...leaves), sort: 'createdAt:asc', limit: 500 });
          let cards = items;
          if (dueOnly) {
            const now = new Date();
            cards = cards.filter((card) => !card.nextReviewDate || new Date(card.nextReviewDate) <= now);
          }
          return ok(ctx, cards);
        }
        const body = await readBody(ctx);
        const { minicourseId, nodeId, question, answer, hint } = body;
        if (!minicourseId || !nodeId || !question || !answer) throw new AppError(422, 'Missing required fields', 'VALIDATION');
        const flashcard = await repo.create('flashcards', {
          userId: user.uid,
          minicourseId: String(minicourseId),
          nodeId: String(nodeId),
          question: vStr(question, { required: true, max: 500, field: 'question' }),
          answer: vStr(answer, { required: true, max: 1000, field: 'answer' }),
          hint: hint ? vStr(hint, { max: 500, field: 'hint' }) : '',
          interval: 0,
          repetition: 0,
          easeFactor: 2.5,
          nextReviewDate: nowIso(),
          status: 'new',
          lastReviewedAt: null,
        });
        return ok(ctx, flashcard, 201, 'Flashcard created successfully');
      }),
    },

    // ── flashcards: review (EXACT SM-2 + users.streak/lastStudyDate) ──
    {
      method: 'POST', path: '/api/flashcards/:id/review', auth: 'any', rate: 'public',
      openapi: { summary: 'Review flashcard ({quality 0-4} → SM-2 recompute; EF floor 1.3; streak update)', tag: 'learning' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const body = await readBody(ctx);
        const quality = Number(body.quality);
        if (body.quality === undefined || !Number.isInteger(quality) || quality < 0 || quality > 4) {
          throw new AppError(422, 'Invalid quality value', 'VALIDATION');
        }
        const card = await repo.findById('flashcards', String(ctx.params.id));
        if (!card || card.userId !== user.uid) throw new AppError(404, 'Flashcard not found', 'NOT_FOUND');
        const next = sm2Next(quality, Number(card.repetition ?? 0), Number(card.interval ?? 0), Number(card.easeFactor ?? 2.5));
        const status = quality >= 3 ? (next.repetition >= 3 ? 'mastered' : 'learning') : 'review';
        const updated = await repo.updateById('flashcards', card.id ?? card._id, {
          ...next,
          status,
          lastReviewedAt: nowIso(),
        });
        // users.streak / lastStudyDate (two-streak doctrine — original behavior)
        await touchStudyStreak(user).catch(() => undefined);
        return ok(ctx, updated ?? { ...card, ...next, status });
      }),
    },

    // ── certificates ──
    {
      method: 'GET', path: '/api/certificates/:minicourseId', auth: 'any', rate: 'public',
      openapi: { summary: 'Certificate (requires completed progress; CERT-<userId8>-<minicourseId8>)', tag: 'learning' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const id = String(ctx.params.minicourseId);
        const progress = await repo.findOne('userProgress', { userId: user.uid, minicourseId: id });
        if (!progress || !progress.completedAt) throw new AppError(404, 'Mini-course not completed', 'NOT_FOUND');
        const mc = await minicourseById(id);
        if (!mc) throw new AppError(404, 'Data not found', 'NOT_FOUND');
        const certificateId = `CERT-${String(user.uid).slice(0, 8)}-${String(id).slice(0, 8)}`;
        return ok(ctx, {
          certificateId,
          userName: user.name,
          minicourseTitle: mc.title,
          completedAt: progress.completedAt,
          timeSpent: progress.totalTimeSpent,
        });
      }),
    },

    // ── payments: initialize (server total; free → instant grant) ──
    {
      method: 'POST', path: '/api/payments/initialize', auth: 'any', rate: 'public',
      openapi: { summary: 'Initialize payment (server-computed total; price 0 → instant free grant; FLW test-first; paystack/monnify honest-503 without keys)', tag: 'payments' },
      handler: h(async (ctx) => {
        const user = await requireAuth(ctx);
        const body = await readBody(ctx);
        const minicourseIds = Array.isArray(body.minicourseIds) ? [...new Set(body.minicourseIds.map(String))].slice(0, 50) : null;
        if (!minicourseIds || minicourseIds.length === 0) throw new AppError(422, 'Invalid mini-course IDs', 'VALIDATION');
        const paymentMethod = vEnum(body.paymentMethod, ['flutterwave', 'paystack', 'monnify'], { required: true, field: 'paymentMethod' });
        const courses = [];
        for (const id of minicourseIds) {
          const mc = await minicourseById(id);
          if (!mc) throw new AppError(404, 'Some mini-courses not found', 'NOT_FOUND');
          courses.push(mc);
        }
        // rejects already-owned (original contract)
        for (const id of minicourseIds) {
          const owned = await repo.findOne('userMinicourses', { userId: user.uid, minicourseId: id });
          if (owned) throw new AppError(400, 'You already own some of these mini-courses', 'CONFLICT');
        }
        // SERVER total = Σ price — client amounts are NEVER trusted (money doctrine)
        const totalAmount = courses.reduce((sum, mc) => sum + (Number(mc.price ?? 0) || 0), 0);
        if (totalAmount === 0) {
          // Free courses granted instantly at initialize
          await grantAccess(user.uid, minicourseIds, { amount: 0, paymentMethod: 'free', reference: '' });
          return ok(ctx, { free: true, minicourses: minicourseIds });
        }
        const reference = `TXN-${Date.now()}-${String(user.uid).slice(0, 8)}`;
        const transaction = await repo.create('transactions', {
          userId: user.uid,
          reference,
          amount: totalAmount,
          currency: 'NGN',
          paymentMethod,
          status: 'pending',
          minicourseIds,
          metadata: { email: user.email, name: user.name },
          paidAt: null,
          failureReason: null,
        });
        const callbackUrl = `${PUBLIC_BASE_URL}/payment/callback?reference=${encodeURIComponent(reference)}`;
        if (paymentMethod === 'flutterwave') {
          const provider = flwProvider();
          if (!provider || provider.name !== 'flutterwave') throw new AppError(503, 'payment provider not configured', 'PAY_PROVIDER_DISABLED');
          const res = await provider.createPayment({
            tx_ref: reference,
            amount: totalAmount,
            currency: 'NGN',
            redirect_url: callbackUrl,
            customer: { email: user.email, name: user.name ?? undefined },
            customizations: { title: 'GoPoint Learning', description: `Purchase of ${courses.length} mini-course(s)` },
            meta: { userId: user.uid, minicourseIds },
          }, ctx.signal);
          return ok(ctx, { reference, authorizationUrl: res?.link, amount: totalAmount, minicourseIds, transactionId: transaction.id ?? transaction._id });
        }
        if (paymentMethod === 'paystack') {
          const cfg = paystackConfig();
          if (!cfg) throw new AppError(503, 'provider not configured (paystack keys missing)', 'PAY_PROVIDER_DISABLED');
          const res = await paystackInitialize(cfg, { email: user.email, amount: totalAmount, reference, callbackUrl });
          return ok(ctx, { reference, authorizationUrl: res.authorizationUrl, amount: totalAmount, minicourseIds, transactionId: transaction.id ?? transaction._id });
        }
        // monnify
        const cfg = monnifyConfig();
        if (!cfg) throw new AppError(503, 'provider not configured (monnify keys missing)', 'PAY_PROVIDER_DISABLED');
        const res = await monnifyInitialize(cfg, {
          customerName: user.name ?? user.email,
          customerEmail: user.email,
          amount: totalAmount,
          reference,
          description: `Purchase of ${courses.length} mini-course(s)`,
          redirectUrl: callbackUrl,
        });
        return ok(ctx, {
          reference,
          checkoutUrl: res.checkoutUrl,
          accountNumber: res.accountNumber,
          accountName: res.accountName,
          bankName: res.bankName,
          amount: totalAmount,
          minicourseIds,
          transactionId: transaction.id ?? transaction._id,
        });
      }),
    },

    // ── payments: verify (provider verify → idempotent grant + txn success) ──
    {
      method: 'POST', path: '/api/payments/verify', auth: 'public', rate: 'public',
      openapi: { summary: 'Verify payment ({reference} → provider verify → grant user_minicourses; idempotent)', tag: 'payments' },
      handler: h(async (ctx) => {
        const body = await readBody(ctx);
        const reference = vStr(body.reference, { required: true, max: 100, field: 'reference' });
        const txn = await repo.findOne('transactions', { reference });
        if (!txn) throw new AppError(404, 'Transaction not found', 'NOT_FOUND');
        if (txn.status === 'success') return ok(ctx, { status: 'success', message: 'Payment already verified' });
        let verified = null;
        if (txn.paymentMethod === 'flutterwave') {
          const provider = flwProvider();
          if (!provider || provider.name !== 'flutterwave') throw new AppError(503, 'payment provider not configured', 'PAY_PROVIDER_DISABLED');
          const v = await provider.verify(reference, ctx.signal).catch((e) => { throw new AppError(502, `provider verify failed: ${String(e?.message ?? e).slice(0, 140)}`, 'PAY_PROVIDER_ERROR'); });
          verified = { successful: v.status === 'successful', amount: Number(v.amount ?? 0), raw: v.raw ?? v };
        } else if (txn.paymentMethod === 'paystack') {
          const cfg = paystackConfig();
          if (!cfg) throw new AppError(503, 'provider not configured (paystack keys missing)', 'PAY_PROVIDER_DISABLED');
          const v = await paystackVerify(cfg, reference);
          verified = { successful: v.status === 'success', amount: v.amount, raw: v.raw };
        } else {
          const cfg = monnifyConfig();
          if (!cfg) throw new AppError(503, 'provider not configured (monnify keys missing)', 'PAY_PROVIDER_DISABLED');
          const v = await monnifyVerify(cfg, reference);
          verified = { successful: v.status === 'PAID', amount: v.amount, raw: v.raw };
        }
        // amount honesty — never settle a mismatched amount
        if (verified.successful && Number(verified.amount) !== Number(txn.amount)) {
          await repo.updateById('transactions', txn.id ?? txn._id, { status: 'failed', failureReason: 'amount mismatch — transaction flagged' }).catch(() => undefined);
          throw new AppError(400, 'Payment verification failed', 'AMOUNT_MISMATCH');
        }
        if (!verified.successful) {
          await repo.updateById('transactions', txn.id ?? txn._id, { status: 'failed', failureReason: 'Payment not successful' }).catch(() => undefined);
          throw new AppError(400, 'Payment verification failed', 'NOT_SUCCESSFUL');
        }
        const { grantedTitles } = await grantAccess(txn.userId, Array.isArray(txn.minicourseIds) ? txn.minicourseIds : [], {
          amount: txn.amount, paymentMethod: txn.paymentMethod, reference,
        });
        await settleTransaction(reference, { paymentData: verified.raw });
        void sendMail('payment_confirmation', txn.metadata?.email ?? '', {
          name: txn.metadata?.name ?? '', courses: grantedTitles, reference, amount: txn.amount,
        }).catch(() => undefined);
        return ok(ctx, { status: 'success', message: 'Payment verified successfully', minicourseIds: txn.minicourseIds });
      }),
    },

    // ── payments: webhook flutterwave (verif-hash on RAW body → authoritative re-verify → idempotent grant) ──
    {
      method: 'POST', path: '/api/payments/webhook/flutterwave', auth: 'public', rate: 'public',
      openapi: { summary: 'Flutterwave webhook (verif-hash RAW body; re-verify before any state change; idempotent grant)', tag: 'payments' },
      handler: h(async (ctx) => {
        const provider = flwProvider();
        if (!provider || provider.name !== 'flutterwave') throw new AppError(503, 'payment provider not configured', 'PAY_PROVIDER_DISABLED');
        const raw = await ctx.readRaw(1024 * 1024);
        const rawText = raw.toString('utf8');
        const signature = ctx.headers['verif-hash'];
        const sig = Array.isArray(signature) ? signature[0] : signature;
        if (!provider.verifyWebhook(rawText, sig)) return ctx.json({ success: false, error: 'Invalid signature' }, { status: 401 });
        let event;
        try { event = JSON.parse(rawText); } catch { return ctx.json({ success: false, error: 'Bad payload' }, { status: 400 }); }
        const data = event?.data ?? event;
        const reference = data?.tx_ref ?? data?.reference;
        if (!reference) return ctx.json({ received: true });
        const txn = await repo.findOne('transactions', { reference }).catch(() => null);
        if (!txn) return ctx.json({ received: true });
        if (txn.status === 'success') return ctx.json({ success: true, message: 'Already processed' });
        // Authoritative re-verify before any money state change (webhook payload alone never settles)
        const verified = await provider.verify(reference, ctx.signal).catch(() => null);
        if (verified && Number(verified.amount) !== Number(txn.amount)) {
          return ctx.json({ received: true, flagged: 'amount_mismatch' });
        }
        if (!verified || verified.status !== 'successful') {
          return ctx.json({ received: true, status: verified?.status ?? 'pending' });
        }
        await grantAccess(txn.userId, Array.isArray(txn.minicourseIds) ? txn.minicourseIds : [], {
          amount: txn.amount, paymentMethod: txn.paymentMethod, reference,
        });
        await settleTransaction(reference, { paymentData: verified.raw ?? data, providerReference: String(verified.id ?? verified.flw_ref ?? data?.id ?? '') });
        void sendMail('payment_confirmation', txn.metadata?.email ?? '', {
          name: txn.metadata?.name ?? '', courses: [], reference, amount: txn.amount,
        }).catch(() => undefined);
        return ctx.json({ success: true, message: 'Webhook processed' });
      }),
    },

    // ── payments: webhook paystack (HMAC-SHA512 RAW body; honest-503 without keys) ──
    {
      method: 'POST', path: '/api/payments/webhook/paystack', auth: 'public', rate: 'public',
      openapi: { summary: 'Paystack webhook (HMAC-SHA512 of RAW body; charge.success → idempotent grant)', tag: 'payments' },
      handler: h(async (ctx) => {
        const cfg = paystackConfig();
        if (!cfg) throw new AppError(503, 'provider not configured (paystack keys missing)', 'PAY_PROVIDER_DISABLED');
        const raw = await ctx.readRaw(1024 * 1024);
        const rawText = raw.toString('utf8');
        const signature = ctx.headers['x-paystack-signature'];
        const sig = Array.isArray(signature) ? signature[0] : signature;
        const expected = createHmac('sha512', cfg.secretKey).update(rawText).digest('hex');
        if (!sig || !hexSigEqual(expected, sig)) return ctx.json({ success: false, error: 'Invalid signature' }, { status: 400 });
        let event;
        try { event = JSON.parse(rawText); } catch { return ctx.json({ success: false, error: 'Bad payload' }, { status: 400 }); }
        if (event?.event === 'charge.success') {
          const data = event.data ?? {};
          const reference = data.reference;
          const txn = reference ? await repo.findOne('transactions', { reference }).catch(() => null) : null;
          if (txn) {
            if (txn.status === 'success') return ok(ctx, { message: 'Already processed' });
            if (data.status === 'success') {
              // amount honesty (paystack amounts are kobo)
              if (Number(data.amount ?? 0) !== Math.round(Number(txn.amount ?? 0) * 100)) {
                return ok(ctx, { message: 'Webhook processed', flagged: 'amount_mismatch' });
              }
              await grantAccess(txn.userId, Array.isArray(txn.minicourseIds) ? txn.minicourseIds : [], {
                amount: txn.amount, paymentMethod: 'paystack', reference,
              });
              await settleTransaction(reference, { paymentData: data });
              void sendMail('payment_confirmation', txn.metadata?.email ?? '', { name: txn.metadata?.name ?? '', courses: [], reference, amount: txn.amount }).catch(() => undefined);
            }
          }
        }
        return ok(ctx, { message: 'Webhook processed' });
      }),
    },

    // ── payments: webhook monnify (HMAC-SHA512; SUCCESSFUL_TRANSACTION → idempotent grant) ──
    {
      method: 'POST', path: '/api/payments/webhook/monnify', auth: 'public', rate: 'public',
      openapi: { summary: 'Monnify webhook (HMAC-SHA512; SUCCESSFUL_TRANSACTION/PAID → idempotent grant)', tag: 'payments' },
      handler: h(async (ctx) => {
        const cfg = monnifyConfig();
        if (!cfg) throw new AppError(503, 'provider not configured (monnify keys missing)', 'PAY_PROVIDER_DISABLED');
        const raw = await ctx.readRaw(1024 * 1024);
        const rawText = raw.toString('utf8');
        const signature = ctx.headers['monnify-signature'];
        const sig = Array.isArray(signature) ? signature[0] : signature;
        const expected = createHmac('sha512', cfg.secretKey).update(rawText).digest('hex');
        if (!sig || !hexSigEqual(expected, sig)) return ctx.json({ success: false, error: 'Invalid signature' }, { status: 400 });
        let event;
        try { event = JSON.parse(rawText); } catch { return ctx.json({ success: false, error: 'Bad payload' }, { status: 400 }); }
        if (event?.eventType === 'SUCCESSFUL_TRANSACTION') {
          const data = event.eventData ?? {};
          const reference = data.paymentReference;
          const txn = reference ? await repo.findOne('transactions', { reference }).catch(() => null) : null;
          if (txn) {
            if (txn.status === 'success') return ok(ctx, { message: 'Already processed' });
            if (data.paymentStatus === 'PAID') {
              if (Number(data.amount ?? 0) !== Number(txn.amount ?? 0)) {
                return ok(ctx, { message: 'Webhook processed', flagged: 'amount_mismatch' });
              }
              await grantAccess(txn.userId, Array.isArray(txn.minicourseIds) ? txn.minicourseIds : [], {
                amount: txn.amount, paymentMethod: 'monnify', reference,
              });
              await settleTransaction(reference, { paymentData: data });
              void sendMail('payment_confirmation', txn.metadata?.email ?? '', { name: txn.metadata?.name ?? '', courses: [], reference, amount: txn.amount }).catch(() => undefined);
            }
          }
        }
        return ok(ctx, { message: 'Webhook processed' });
      }),
    },

    // ── admin: stats ──
    {
      method: 'GET', path: '/api/admin/stats', auth: 'any', rate: 'public',
      openapi: { summary: 'Admin stats (totals, monthly revenue, recent 5 users, recent 10 successful txns)', tag: 'admin' },
      handler: h(async (ctx) => {
        await requireAdmin(ctx);
        const totalUsers = await repo.count('users');
        const totalMinicourses = await repo.count('minicourses');
        const totalTracks = await repo.count('tracks');
        const publishedMinicourses = await repo.count('minicourses', { status: 'published' });
        const draftMinicourses = await repo.count('minicourses', { status: 'draft' });
        const txnRes = await repo.list('transactions', { sort: 'createdAt:desc', limit: 1000 });
        const txns = txnRes.items;
        const now = new Date();
        const monthlyRevenue = txns
          .filter((t) => t.status === 'success' && t.paidAt && new Date(t.paidAt).getMonth() === now.getMonth() && new Date(t.paidAt).getFullYear() === now.getFullYear())
          .reduce((sum, t) => sum + (Number(t.amount ?? 0) || 0), 0);
        const recentUsers = (await repo.list('users', { sort: 'createdAt:desc', limit: 5 })).items.map(sanitizeUser);
        const recentTransactions = txns.filter((t) => t.status === 'success').slice(0, 10);
        return ok(ctx, {
          totalUsers,
          totalMinicourses,
          totalTracks,
          monthlyRevenue,
          publishedMinicourses,
          draftMinicourses,
          recentUsers,
          recentTransactions,
        });
      }),
    },

    // ── admin: minicourses CRUD ──
    {
      method: ['GET', 'POST'], path: '/api/admin/minicourses', auth: 'any', rate: 'public',
      openapi: { summary: 'Admin mini-courses (GET ?search=&status= | POST create with mindmap/content/objectives)', tag: 'admin' },
      handler: h(async (ctx) => {
        const admin = await requireAdmin(ctx);
        if (ctx.method === 'GET') {
          const search = ctx.query.get('search');
          const status = ctx.query.get('status');
          const { items } = await repo.list('minicourses', { filter: status ? buildWhereFilter({ status }) : undefined, sort: 'createdAt:desc', limit: 1000 });
          let minicourses = items;
          if (search) {
            const re = new RegExp(escapeRegex(search), 'i');
            minicourses = minicourses.filter((mc) => re.test(String(mc.title ?? '')));
          }
          return ok(ctx, minicourses);
        }
        const body = await readBody(ctx);
        const { title, description, category } = body;
        if (!title || !description || !category) throw new AppError(422, 'Missing required fields', 'VALIDATION');
        const minicourse = await repo.create('minicourses', {
          title: vStr(title, { required: true, max: 200, field: 'title' }),
          description: vStr(description, { required: true, max: 5000, field: 'description' }),
          duration: Number(body.duration ?? 60) || 60,
          category: vStr(category, { required: true, max: 100, field: 'category' }),
          tags: Array.isArray(body.tags) ? body.tags.map(String).slice(0, 30) : [],
          price: Number(body.price ?? 0) || 0,
          difficulty: vEnum(body.difficulty, ['beginner', 'intermediate', 'advanced'], { field: 'difficulty' }) ?? 'beginner',
          coverImage: body.coverImage ? String(body.coverImage).slice(0, 2000) : '',
          status: vEnum(body.status, ['draft', 'published'], { field: 'status' }) ?? 'draft',
          trackIds: Array.isArray(body.trackIds) ? body.trackIds.map(String) : [],
          learningObjectives: Array.isArray(body.learningObjectives) ? body.learningObjectives.map(String).slice(0, 30) : [],
          mindmap: body.mindmap && typeof body.mindmap === 'object' ? body.mindmap : { nodes: [], connections: [] },
          keynoteContent: body.keynoteContent && typeof body.keynoteContent === 'object' ? body.keynoteContent : { sections: [] },
          content: body.content !== undefined ? String(body.content).slice(0, 100000) : '',
          flashcards: Array.isArray(body.flashcards) ? body.flashcards.slice(0, 100) : [],
          enrollmentCount: 0,
          rating: 0,
          reviewCount: 0,
          createdBy: admin.uid,
        });
        return ok(ctx, minicourse, 201, 'Mini-course created successfully');
      }),
    },
    {
      method: ['PATCH', 'DELETE'], path: '/api/admin/minicourses/:id', auth: 'any', rate: 'public',
      openapi: { summary: 'Admin mini-course (PATCH update | DELETE cascade user_minicourses/user_progress/flashcards)', tag: 'admin' },
      handler: h(async (ctx) => {
        await requireAdmin(ctx);
        const id = String(ctx.params.id);
        if (ctx.method === 'PATCH') {
          const body = await readBody(ctx);
          const patch = { ...body, updatedAt: nowIso() };
          delete patch.id;
          delete patch._id;
          delete patch.uid;
          delete patch.createdAt;
          const doc = await repo.findById('minicourses', id);
          if (!doc) throw new AppError(404, 'Mini-course not found', 'NOT_FOUND');
          const updated = await repo.updateById('minicourses', doc.id ?? doc._id, patch);
          return ok(ctx, updated);
        }
        const doc = await repo.findById('minicourses', id);
        if (!doc) throw new AppError(404, 'Mini-course not found', 'NOT_FOUND');
        await repo.deleteById('minicourses', doc.id ?? doc._id);
        await repo.deleteWhere('userMinicourses', { minicourseId: id });
        await repo.deleteWhere('userProgress', { minicourseId: id });
        await repo.deleteWhere('flashcards', { minicourseId: id });
        return ok(ctx, null, 200, 'Mini-course deleted successfully');
      }),
    },

    // ── admin: tracks ──
    {
      method: ['GET', 'POST'], path: '/api/admin/tracks', auth: 'any', rate: 'public',
      openapi: { summary: 'Admin tracks (GET list | POST create)', tag: 'admin' },
      handler: h(async (ctx) => {
        const admin = await requireAdmin(ctx);
        if (ctx.method === 'GET') {
          const { items } = await repo.list('tracks', { sort: 'createdAt:desc', limit: 1000 });
          return ok(ctx, items);
        }
        const body = await readBody(ctx);
        const { code, title, subject } = body;
        if (!code || !title || !subject) throw new AppError(422, 'Missing required fields', 'VALIDATION');
        const track = await repo.create('tracks', {
          code: vStr(code, { required: true, max: 40, field: 'code' }),
          title: vStr(title, { required: true, max: 200, field: 'title' }),
          description: body.description ? vStr(body.description, { max: 5000, field: 'description' }) : '',
          subject: vStr(subject, { required: true, max: 100, field: 'subject' }),
          level: body.level ? String(body.level).slice(0, 20) : '100L',
          minicourseIds: Array.isArray(body.minicourseIds) ? body.minicourseIds.map(String) : [],
          createdBy: admin.uid,
        });
        return ok(ctx, track, 201, 'Track created successfully');
      }),
    },

    // ── admin: users (pagination + owned counts) ──
    {
      method: 'GET', path: '/api/admin/users', auth: 'any', rate: 'public',
      openapi: { summary: 'Admin users (?search= name/email regex, ?page=&limit=20, owned-course counts)', tag: 'admin' },
      handler: h(async (ctx) => {
        await requireAdmin(ctx);
        const search = ctx.query.get('search');
        const page = Math.max(parseInt(ctx.query.get('page') || '1') || 1, 1);
        const limit = Math.min(Math.max(parseInt(ctx.query.get('limit') || String(PAGE_DEFAULT)) || PAGE_DEFAULT, 1), 100);
        const { items } = await repo.list('users', { sort: 'createdAt:desc', limit: 1000 });
        let users = items;
        if (search) {
          const re = new RegExp(escapeRegex(search), 'i');
          users = users.filter((u) => re.test(String(u.name ?? '')) || re.test(String(u.email ?? '')));
        }
        const total = users.length;
        const pages = Math.ceil(total / limit);
        const paginated = users.slice((page - 1) * limit, page * limit);
        const usersWithStats = [];
        for (const u of paginated) {
          const ownedCourses = await repo.count('userMinicourses', { userId: u.uid });
          usersWithStats.push({ ...sanitizeUser(u), minicourseCount: ownedCourses });
        }
        return ok(ctx, { users: usersWithStats, pagination: { page, limit, total, pages } });
      }),
    },
    {
      method: ['GET', 'PATCH', 'DELETE'], path: '/api/admin/users/:id', auth: 'any', rate: 'public',
      openapi: { summary: 'Admin user (GET detail with owned/progress/transactions | PATCH role/status | DELETE cascade)', tag: 'admin' },
      handler: h(async (ctx) => {
        await requireAdmin(ctx);
        const id = String(ctx.params.id);
        const target = await repo.findOne('users', { uid: id }) ?? await repo.findById('users', id);
        if (!target) throw new AppError(404, 'User not found', 'NOT_FOUND');
        if (ctx.method === 'GET') {
          const ownedCourses = await repo.list('userMinicourses', { filter: buildWhereFilter({ userId: target.uid }), limit: 500 });
          const progress = await repo.list('userProgress', { filter: buildWhereFilter({ userId: target.uid }), limit: 500 });
          const transactions = await repo.list('transactions', { filter: buildWhereFilter({ userId: target.uid }), sort: 'createdAt:desc', limit: 200 });
          return ok(ctx, { user: sanitizeUser(target), ownedCourses: ownedCourses.items, progress: progress.items, transactions: transactions.items });
        }
        if (ctx.method === 'PATCH') {
          const body = await readBody(ctx);
          const updates = {};
          if (body.role !== undefined) {
            if (!['user', 'admin', 'super_admin'].includes(body.role)) throw new AppError(422, 'role must be one of: user, admin, super_admin', 'VALIDATION');
            updates.role = body.role;
          }
          if (body.status !== undefined) {
            if (!['active', 'suspended', 'banned'].includes(body.status)) throw new AppError(422, 'status must be one of: active, suspended, banned', 'VALIDATION');
            updates.status = body.status;
          }
          if (Object.keys(updates).length === 0) throw new AppError(422, 'Nothing to update (role/status required)', 'VALIDATION');
          const updated = await repo.updateById('users', target.id ?? target._id, updates);
          return ok(ctx, sanitizeUser(updated ?? target));
        }
        // DELETE — cascade ownership/progress/flashcards (original contract)
        await repo.deleteById('users', target.id ?? target._id);
        await repo.deleteWhere('userMinicourses', { userId: target.uid });
        await repo.deleteWhere('userProgress', { userId: target.uid });
        await repo.deleteWhere('flashcards', { userId: target.uid });
        return ok(ctx, null, 200, 'User deleted successfully');
      }),
    },

    // ── data plane proxy (closed allowlist; users/sessions/otps/transactions EXCLUDED) ──
    ...dataPlaneRoutes({
      lb,
      collections: DATA_PLANE_COLLECTIONS,
      owned: DATA_PLANE_OWNED,
      readOnly: DATA_PLANE_READONLY,
      adminEmails: ADMIN_EMAILS,
      alias: {},
    }),
  ],
  onBoot: async (bctx) => {
    if (!lb) {
      bctx.log.warn('lightbase not configured — honest 503 DATA_PLANE_DISABLED on data routes', { app: NAME });
      return;
    }
    const r = await ensureCollections(lb, ENSURE, (m) => bctx.log.warn(m));
    bctx.log.info(`collections ensured: created ${r.created.length}, existed ${r.existed.length}, failed ${r.failed.length}`, { app: NAME });
    // role-heal: GOPOINT_PLATFORM_ADMIN_EMAILS are admins on the users doc (env-signed, never client-asserted)
    for (const email of ADMIN_EMAILS) {
      try {
        const u = await repo.findOne('users', { email });
        if (u && u.role !== 'admin' && u.role !== 'super_admin') {
          await repo.updateById('users', u.id ?? u._id, { role: 'admin' });
          bctx.log.info(`platform admin role healed`, { email, app: NAME });
        }
      } catch (e) { bctx.log.warn(`admin role-heal skipped: ${String(e?.message ?? e).slice(0, 120)}`, { app: NAME }); }
    }
  },
  health: () => ({
    dataPlane: lb ? 'configured' : 'unconfigured',
    payMode: payMode(),
    mail: mailer ? 'configured' : 'unconfigured',
    adminEmails: ADMIN_EMAILS.length,
    app: NAME,
  }),
});
