// BismiLLAH — client-side API layer (GoPoint CF Pages static frontend).
// The browser talks ONLY to the BirrStack pair backend (API_BASE from
// app-config.js, injected at build from the CF Pages settings env contract).
// Auth: fleet JWT persisted client-side in localStorage 'gopoint_token'
// (cross-origin Set-Cookie never lands first-party on pages.dev).
// Envelopes: {success:true,data?,...} / {success:false,error?,message?} — 422 validation.

declare global {
  interface Window {
    __APP_CONFIG__?: { API_BASE?: string; SITE_BASE?: string };
  }
}

const TOKEN_KEY = 'gopoint_token';

export function apiBase(): string {
  if (typeof window !== 'undefined') {
    const cfg = window.__APP_CONFIG__?.API_BASE;
    if (cfg) return cfg.replace(/\/+$/, '');
  }
  // Build-time fallback injected by Next (NEXT_PUBLIC_API_BASE via build-pages.mjs).
  const env = (process.env as Record<string, string | undefined>).NEXT_PUBLIC_API_BASE;
  return (env ?? '').replace(/\/+$/, '');
}

export function siteBase(): string {
  if (typeof window !== 'undefined') return (window.__APP_CONFIG__?.SITE_BASE ?? '').replace(/\/+$/, '');
  return ((process.env as Record<string, string | undefined>).NEXT_PUBLIC_SITE_BASE ?? '').replace(/\/+$/, '');
}

export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  try { return localStorage.getItem(TOKEN_KEY); } catch { return null; }
}
export function setToken(token: string | null) {
  if (typeof window === 'undefined') return;
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch { /* private mode */ }
}

export function isLoggedIn(): boolean {
  return Boolean(getToken());
}

// ONE global re-auth path: onUnauthorized() — set by the app shell.
let unauthorizedHandler: (() => void) | null = null;
export function onUnauthorized(fn: () => void) { unauthorizedHandler = fn; }

export class ApiError extends Error {
  constructor(public status: number, message: string, public code = 'ERROR') { super(message); }
}

function authHeaders(extra: Record<string, string> = {}): Record<string, string> {
  const headers: Record<string, string> = { ...extra };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function handle(res: Response) {
  let body: any = null;
  try { body = await res.json(); } catch { body = null; }
  if (res.status === 401 && unauthorizedHandler) {
    setToken(null);
    try { unauthorizedHandler(); } catch { /* handler errors must not mask the API error */ }
  }
  if (!res.ok || body?.success === false) {
    const msg = body?.error ?? body?.message ?? (res.ok ? 'Request failed' : `Request failed (${res.status})`);
    throw new ApiError(res.status, String(msg), body?.code ?? body?.error?.code ?? 'ERROR');
  }
  return body;
}

export async function apiGet<T = any>(path: string): Promise<T> {
  return handle(await fetch(`${apiBase()}${path}`, { headers: authHeaders() }));
}

export async function apiPost<T = any>(path: string, body?: unknown, opts: { auth?: boolean } = {}): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (opts.auth !== false) Object.assign(headers, authHeaders());
  return handle(await fetch(`${apiBase()}${path}`, {
    method: 'POST', headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  }));
}

export async function apiPut<T = any>(path: string, body?: unknown): Promise<T> {
  return handle(await fetch(`${apiBase()}${path}`, { method: 'PUT', headers: authHeaders({ 'Content-Type': 'application/json' }), body: body === undefined ? undefined : JSON.stringify(body) }));
}

export async function apiPatch<T = any>(path: string, body?: unknown): Promise<T> {
  return handle(await fetch(`${apiBase()}${path}`, { method: 'PATCH', headers: authHeaders({ 'Content-Type': 'application/json' }), body: body === undefined ? undefined : JSON.stringify(body) }));
}

export async function apiDelete<T = any>(path: string, body?: unknown): Promise<T> {
  return handle(await fetch(`${apiBase()}${path}`, {
    method: 'DELETE',
    headers: authHeaders(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    body: body === undefined ? undefined : JSON.stringify(body),
  }));
}

// ── shared shape helpers (the fleet stores id + uid side by side) ──
export function recId(rec: any): string {
  return String(rec?.id ?? rec?.uid ?? rec?._id ?? '');
}
export function recKey(rec: any, i = 0): string {
  return String(rec?.id ?? rec?.uid ?? rec?._id ?? `idx-${i}`);
}

// ── render helpers (shared by hydrated pages) ──
export function esc(s: unknown): string {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
export function skeletonCards(n = 6): string {
  let out = '';
  for (let i = 0; i < n; i++) out += `<div class="bg-white rounded-lg shadow-md p-6 animate-pulse" style="min-height:180px"><div class="h-4 bg-gray-200 rounded w-3/4 mb-3"></div><div class="h-3 bg-gray-200 rounded w-full mb-2"></div><div class="h-3 bg-gray-200 rounded w-5/6"></div></div>`;
  return out;
}
export function emptyState(msg: string): string {
  return `<div class="bg-white rounded-lg shadow-md p-12 text-center"><p style="color:#6B7280;">${esc(msg)}</p></div>`;
}
export function errorState(err: unknown): string {
  const msg = err instanceof ApiError && err.status >= 500 ? 'Service temporarily unavailable — please try again shortly.' : (err instanceof ApiError ? err.message : 'Something went wrong loading this content.');
  return `<div class="bg-white rounded-lg shadow-md p-8 text-center" role="alert"><p style="color:#b91c1c;font-weight:600">${esc(msg)}</p></div>`;
}

// ── domain types (client-safe views of the pair backend records) ──
export interface GpUser {
  id?: string; uid?: string; email?: string; name?: string; role?: string;
  academicLevel?: string; fieldOfStudy?: string; avatar?: string;
  emailVerified?: boolean; createdAt?: string; lastLogin?: string;
  streak?: number; lastStudyDate?: string;
  [k: string]: any;
}
export interface MindmapNode {
  id: string; label: string; color?: string; content?: string; x?: number; y?: number;
  children?: MindmapNode[];
}
export interface KeynoteSection {
  id: string; heading: string; level?: number; content: string;
  images?: string[]; formulas?: string[]; children?: KeynoteSection[];
}
export interface CourseFlashcard {
  id: string; conceptId?: string; question: string; answer: string; hint?: string;
  interval?: number; easeFactor?: number; repetitions?: number; nextReview?: string;
}
export interface MiniCourse {
  id?: string; uid?: string; title?: string; description?: string;
  duration?: number; price?: number; category?: string; tags?: string[];
  difficulty?: 'beginner' | 'intermediate' | 'advanced' | string;
  coverImage?: string; status?: 'draft' | 'published' | string;
  trackIds?: string[]; learningObjectives?: string[];
  mindmap?: { nodes?: MindmapNode[]; connections?: any[]; mindmapData?: any };
  keynoteContent?: { sections?: KeynoteSection[] };
  flashcards?: CourseFlashcard[];
  enrollmentCount?: number; rating?: number; reviewCount?: number;
  createdAt?: string; updatedAt?: string; slug?: string;
  owned?: boolean;
  progress?: CourseProgress | null;
  [k: string]: any;
}
export interface Track {
  id?: string; uid?: string; code?: string; title?: string; description?: string;
  category?: string; subject?: string; level?: string; minicourseIds?: string[];
  createdAt?: string; updatedAt?: string; [k: string]: any;
}
export interface CourseProgress {
  minicourseId?: string;
  viewedNodes?: string[];
  flashcardsStudied?: string[];
  totalTimeSpent?: number;
  timeSpent?: number;
  bookmarks?: { nodeId?: string; nodeName?: string; conceptName?: string; createdAt?: string; [k: string]: any }[];
  notes?: { id?: string; nodeId?: string; nodeName?: string; content?: string; createdAt?: string; [k: string]: any }[];
  completed?: boolean;
  completedAt?: string | null;
  [k: string]: any;
}
export interface UserStreak {
  currentStreak?: number; longestStreak?: number;
  freezesAvailable?: number; lastActivityDate?: string; [k: string]: any;
}
export interface UserStats {
  owned?: number; totalMinicourses?: number;
  completed?: number; completedMinicourses?: number;
  totalStudyTime?: number; certificates?: number; [k: string]: any;
}
export interface BookmarkItem {
  nodeId?: string; nodeName?: string; conceptName?: string; minicourseId?: string;
  minicourseTitle?: string; createdAt?: string; [k: string]: any;
}
export interface NoteItem {
  id?: string; nodeId?: string; nodeName?: string; content?: string;
  minicourseId?: string; minicourseTitle?: string; createdAt?: string; [k: string]: any;
}
export interface CertificateRecord {
  certificateId?: string; minicourseId?: string; minicourseTitle?: string;
  userName?: string; completedAt?: string; issuedAt?: string; [k: string]: any;
}
export interface AdminStats {
  totalUsers?: number; totalMinicourses?: number; totalTracks?: number;
  monthlyRevenue?: number; publishedMinicourses?: number; draftMinicourses?: number;
  recentUsers?: GpUser[]; recentTransactions?: any[]; [k: string]: any;
}

// ── convenience endpoints (typed wrappers over the pair backend) ──
export const Api = {
  health: () => apiGet<{ status?: string }>('/api/health'),
  minicourses: (q: { category?: string; search?: string; level?: string; price?: string; sort?: string } = {}) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(q)) if (v) p.set(k, String(v));
    const qs = p.toString();
    return apiGet<{ success: boolean; data: MiniCourse[] }>(`/api/minicourses${qs ? `?${qs}` : ''}`);
  },
  minicourse: (id: string) => apiGet<{ success: boolean; data: { minicourse: MiniCourse; owned?: boolean } }>(`/api/minicourses/${encodeURIComponent(id)}`),
  tracks: () => apiGet<{ success: boolean; data: Track[] }>('/api/tracks'),
  categories: () => apiGet<{ success: boolean; data: { id?: string; name?: string; slug?: string }[] }>('/api/categories'),
  tags: () => apiGet<{ success: boolean; data: { id?: string; name?: string; slug?: string }[] }>('/api/tags'),
  register: (email: string, name: string, password: string) => apiPost<{ success: boolean; data: { user: GpUser; token: string } }>('/api/auth/register', { email, name, password }, { auth: false }),
  login: (email: string, password: string) => apiPost<{ success: boolean; data: { user: GpUser; token: string } }>('/api/auth/login', { email, password }, { auth: false }),
  me: () => apiGet<{ success: boolean; data: { user: GpUser } }>('/api/auth/me'),
  logout: () => apiPost<{ success: boolean }>('/api/auth/logout'),
  forgotPassword: (email: string) => apiPost<{ success: boolean; message?: string }>('/api/auth/forgot-password', { email }, { auth: false }),
  resetPassword: (email: string, code: string, newPassword: string) => apiPost<{ success: boolean }>('/api/auth/reset-password', { email, code, newPassword }, { auth: false }),
  streak: () => apiGet<{ success: boolean; data: UserStreak }>('/api/user/streak'),
  progressList: () => apiGet<{ success: boolean; data: CourseProgress[] }>('/api/user/progress'),
  stats: () => apiGet<{ success: boolean; data: UserStats }>('/api/user/stats'),
  userMinicourses: () => apiGet<{ success: boolean; data: MiniCourse[] }>('/api/user/minicourses'),
  updateProfile: (body: { name?: string; academicLevel?: string; fieldOfStudy?: string; avatar?: string }) => apiPut<{ success: boolean; data: { user: GpUser } }>('/api/user/profile', body),
  changePassword: (currentPassword: string, newPassword: string) => apiPost<{ success: boolean }>('/api/user/change-password', { currentPassword, newPassword }),
  startCourse: (id: string) => apiPost<{ success: boolean; data: { minicourse: MiniCourse; progress?: CourseProgress } }>(`/api/minicourses/${encodeURIComponent(id)}/start`),
  courseProgress: (id: string) => apiGet<{ success: boolean; data: CourseProgress }>(`/api/minicourses/${encodeURIComponent(id)}/progress`),
  progressAction: (id: string, action: string, extra: Record<string, unknown> = {}) => apiPatch<{ success: boolean; data?: CourseProgress }>(`/api/minicourses/${encodeURIComponent(id)}/progress`, { action, ...extra }),
  flashcards: (q: { minicourseId?: string; nodeId?: string; dueOnly?: boolean } = {}) => {
    const p = new URLSearchParams();
    if (q.minicourseId) p.set('minicourseId', q.minicourseId);
    if (q.nodeId) p.set('nodeId', q.nodeId);
    if (q.dueOnly) p.set('dueOnly', 'true');
    const qs = p.toString();
    return apiGet<{ success: boolean; data: CourseFlashcard[] }>(`/api/flashcards${qs ? `?${qs}` : ''}`);
  },
  reviewFlashcard: (id: string, quality: number) => apiPost<{ success: boolean; data?: CourseFlashcard }>(`/api/flashcards/${encodeURIComponent(id)}/review`, { quality }),
  certificate: (minicourseId: string) => apiGet<{ success: boolean; data: CertificateRecord }>(`/api/certificates/${encodeURIComponent(minicourseId)}`),
  initializePayment: (minicourseIds: string[], paymentMethod: 'flutterwave' = 'flutterwave') => apiPost<{ success: boolean; data: { reference?: string; authorizationUrl?: string; amount?: number; free?: boolean; minicourses?: string[] } }>('/api/payments/initialize', { minicourseIds, paymentMethod }),
  verifyPayment: (reference: string) => apiPost<{ success: boolean; data: { status: 'success' | 'pending' | 'failed'; [k: string]: any } }>('/api/payments/verify', { reference }),
  bookmarks: () => apiGet<{ success: boolean; data: BookmarkItem[] }>('/api/user/bookmarks'),
  notes: () => apiGet<{ success: boolean; data: NoteItem[] }>('/api/user/notes'),
  adminStats: () => apiGet<{ success: boolean; data: AdminStats }>('/api/admin/stats'),
  adminMinicourses: (q: { search?: string; status?: string } = {}) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(q)) if (v) p.set(k, String(v));
    const qs = p.toString();
    return apiGet<{ success: boolean; data: MiniCourse[] }>(`/api/admin/minicourses${qs ? `?${qs}` : ''}`);
  },
  adminMinicourse: (id: string) => apiGet<{ success: boolean; data: MiniCourse }>(`/api/admin/minicourses/${encodeURIComponent(id)}`),
  adminCreateMinicourse: (body: Record<string, unknown>) => apiPost<{ success: boolean; data: MiniCourse }>('/api/admin/minicourses', body),
  adminUpdateMinicourse: (id: string, body: Record<string, unknown>) => apiPatch<{ success: boolean; data: MiniCourse }>(`/api/admin/minicourses/${encodeURIComponent(id)}`, body),
  adminDeleteMinicourse: (id: string) => apiDelete<{ success: boolean }>(`/api/admin/minicourses/${encodeURIComponent(id)}`),
  adminTracks: () => apiGet<{ success: boolean; data: Track[] }>('/api/admin/tracks'),
  adminCreateTrack: (body: Record<string, unknown>) => apiPost<{ success: boolean; data: Track }>('/api/admin/tracks', body),
  adminUsers: (q: { search?: string; page?: number; limit?: number } = {}) => {
    const p = new URLSearchParams();
    for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
    const qs = p.toString();
    return apiGet<{ success: boolean; data: GpUser[] | { users?: GpUser[]; total?: number; page?: number; limit?: number; totalPages?: number }; [k: string]: any }>(`/api/admin/users${qs ? `?${qs}` : ''}`);
  },
  adminUser: (id: string) => apiGet<{ success: boolean; data: GpUser }>(`/api/admin/users/${encodeURIComponent(id)}`),
  adminUpdateUser: (id: string, body: Record<string, unknown>) => apiPatch<{ success: boolean; data: GpUser }>(`/api/admin/users/${encodeURIComponent(id)}`, body),
  adminDeleteUser: (id: string) => apiDelete<{ success: boolean }>(`/api/admin/users/${encodeURIComponent(id)}`),
};
