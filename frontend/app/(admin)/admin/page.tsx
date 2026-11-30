// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BarChart3, BookOpen, GraduationCap, Users, ArrowLeft, RefreshCw, Plus, Pencil, Trash2 } from 'lucide-react';
import { Api, getToken, setToken, type GpUser, type MiniCourse, type Track, type AdminStats, type CourseFlashcard, type KeynoteSection } from '@/src/lib/api-fleet';
import toast from 'react-hot-toast';

type Section = 'dashboard' | 'minicourses' | 'tracks' | 'users';

// ── minicourse edit/create modal ─────────────────────────────────────────────
type Tab = 'basics' | 'mindmap' | 'keynote' | 'flashcards' | 'objectives';

interface McForm {
  title: string; description: string; duration: number; price: number;
  category: string; difficulty: string; status: string; coverImage: string; tags: string;
  trackIds: string; learningObjectives: string;
  mindmapJson: string; keynoteJson: string; flashcards: CourseFlashcard[];
}

function emptyForm(): McForm {
  return {
    title: '', description: '', duration: 60, price: 0, category: 'Mathematics',
    difficulty: 'beginner', status: 'draft', coverImage: '', tags: '',
    trackIds: '', learningObjectives: '',
    mindmapJson: JSON.stringify({ nodes: [], connections: [] }, null, 2),
    keynoteJson: JSON.stringify({ sections: [] }, null, 2),
    flashcards: [],
  };
}

function formFromCourse(mc: MiniCourse): McForm {
  const f = emptyForm();
  f.title = mc.title || '';
  f.description = mc.description || '';
  f.duration = mc.duration || 60;
  f.price = mc.price || 0;
  f.category = mc.category || 'Mathematics';
  f.difficulty = mc.difficulty || 'beginner';
  f.status = mc.status || 'draft';
  f.coverImage = mc.coverImage || '';
  f.tags = (mc.tags || []).join(', ');
  f.trackIds = (mc.trackIds || []).join(', ');
  f.learningObjectives = (mc.learningObjectives || []).join('\n');
  try { f.mindmapJson = JSON.stringify(mc.mindmap ?? { nodes: [], connections: [] }, null, 2); } catch { /* keep default */ }
  try { f.keynoteJson = JSON.stringify(mc.keynoteContent ?? { sections: [] }, null, 2); } catch { /* keep default */ }
  f.flashcards = (mc.flashcards || []).map((c) => ({ ...c }));
  return f;
}

function validateJson(label: string, text: string): { ok: boolean; value?: any; error?: string } {
  try {
    const v = JSON.parse(text);
    return { ok: true, value: v };
  } catch (e: any) {
    return { ok: false, error: `${label}: invalid JSON — ${e?.message || 'parse error'}` };
  }
}

function MinicourseModal({ courseId, onClose, onSaved }: { courseId: string | null; onClose: () => void; onSaved: () => void }) {
  const isEdit = Boolean(courseId);
  const [tab, setTab] = useState<Tab>('basics');
  const [form, setForm] = useState<McForm>(emptyForm());
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [validation, setValidation] = useState<string[]>([]);

  useEffect(() => {
    if (isEdit && courseId) {
      setLoading(true);
      Api.adminMinicourse(courseId)
        .then((res) => setForm(formFromCourse(res.data || {})))
        .catch((e) => { toast.error(e.message || 'Failed to load mini-course'); onClose(); })
        .finally(() => setLoading(false));
    }
  }, [courseId, isEdit, onClose]);

  const runValidation = (): boolean => {
    const errs: string[] = [];
    if (!form.title.trim()) errs.push('Title is required');
    if (!form.description.trim()) errs.push('Description is required');
    const mm = validateJson('Mindmap', form.mindmapJson);
    if (!mm.ok) errs.push(mm.error!);
    else if (mm.value && mm.value.nodes && !Array.isArray(mm.value.nodes)) errs.push('Mindmap: "nodes" must be an array');
    const kn = validateJson('Keynote', form.keynoteJson);
    if (!kn.ok) errs.push(kn.error!);
    else if (kn.value && kn.value.sections && !Array.isArray(kn.value.sections)) errs.push('Keynote: "sections" must be an array');
    setValidation(errs);
    return errs.length === 0;
  };

  const buildPayload = (): Record<string, unknown> => {
    const mm = validateJson('Mindmap', form.mindmapJson);
    const kn = validateJson('Keynote', form.keynoteJson);
    return {
      title: form.title,
      description: form.description,
      duration: Number(form.duration) || 60,
      price: Number(form.price) || 0,
      category: form.category,
      difficulty: form.difficulty,
      status: form.status,
      coverImage: form.coverImage,
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
      trackIds: form.trackIds.split(',').map((t) => t.trim()).filter(Boolean),
      learningObjectives: form.learningObjectives.split('\n').map((o) => o.trim()).filter(Boolean),
      mindmap: mm.ok ? mm.value : undefined,
      keynoteContent: kn.ok ? kn.value : undefined,
      flashcards: form.flashcards.filter((c) => c.question.trim() || c.answer.trim()),
    };
  };

  const handleSave = async () => {
    if (!runValidation()) return;
    setSaving(true);
    try {
      if (isEdit && courseId) {
        await Api.adminUpdateMinicourse(courseId, buildPayload());
        toast.success('Mini-course updated');
      } else {
        await Api.adminCreateMinicourse(buildPayload());
        toast.success('Mini-course created');
      }
      onSaved();
    } catch (e: any) {
      toast.error(e.message || 'Failed to save mini-course');
    } finally {
      setSaving(false);
    }
  };

  const tabs: { id: Tab; label: string }[] = [
    { id: 'basics', label: 'Basics' },
    { id: 'mindmap', label: 'Mindmap' },
    { id: 'keynote', label: 'Keynote' },
    { id: 'flashcards', label: 'Flashcards' },
    { id: 'objectives', label: 'Objectives' },
  ];

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-y-auto p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl my-8">
        <div className="border-b p-4 flex items-center justify-between sticky top-0 bg-white rounded-t-xl">
          <h2 className="text-xl font-bold">{isEdit ? 'Edit Mini-Course' : 'Create Mini-Course'}</h2>
          <Button onClick={onClose} variant="outline" size="sm">Close</Button>
        </div>

        {loading ? (
          <div className="p-12 text-center text-muted-foreground">Loading mini-course…</div>
        ) : (
          <>
            {/* Tabs */}
            <div className="flex gap-1 p-3 border-b overflow-x-auto">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                    tab === t.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/70'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="p-6 space-y-5">
              {tab === 'basics' && (
                <>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Title</label>
                    <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Introduction to Calculus" />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Description</label>
                    <textarea className="w-full min-h-[100px] px-4 py-3 border rounded-lg" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe what students will learn…" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold mb-2">Duration (minutes)</label>
                      <Input type="number" value={form.duration} onChange={(e) => setForm({ ...form, duration: parseInt(e.target.value) || 0 })} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Price (₦, 0 = free)</label>
                      <Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: parseInt(e.target.value) || 0 })} />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Category</label>
                      <select className="w-full px-4 py-3 border rounded-lg" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                        {['Mathematics', 'Physics', 'Chemistry', 'Biology', 'Engineering', 'Computer Science', 'Computing', 'Business', 'Languages'].map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Difficulty</label>
                      <select className="w-full px-4 py-3 border rounded-lg" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })}>
                        <option value="beginner">Beginner</option>
                        <option value="intermediate">Intermediate</option>
                        <option value="advanced">Advanced</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Status</label>
                      <select className="w-full px-4 py-3 border rounded-lg" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                        <option value="draft">Draft</option>
                        <option value="published">Published</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Cover Image URL</label>
                      <Input value={form.coverImage} onChange={(e) => setForm({ ...form, coverImage: e.target.value })} placeholder="https://…" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Tags (comma-separated)</label>
                      <Input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="calculus, limits" />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold mb-2">Track IDs (comma-separated)</label>
                      <Input value={form.trackIds} onChange={(e) => setForm({ ...form, trackIds: e.target.value })} placeholder="uuid, uuid" />
                    </div>
                  </div>
                </>
              )}

              {tab === 'mindmap' && (
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Mindmap JSON — shape: {'{ "nodes": [{ "id", "label", "content", "x", "y" }], "connections": [...] }'}
                  </label>
                  <textarea
                    className="w-full min-h-[320px] px-4 py-3 border rounded-lg font-mono text-sm"
                    value={form.mindmapJson}
                    onChange={(e) => setForm({ ...form, mindmapJson: e.target.value })}
                    spellCheck={false}
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Simple per-node fields: each entry in "nodes" needs at least id + label.
                  </p>
                </div>
              )}

              {tab === 'keynote' && (
                <div>
                  <label className="block text-sm font-semibold mb-2">
                    Keynote sections JSON — shape: {'{ "sections": [{ "id", "heading", "level", "content" }] }'}
                  </label>
                  <textarea
                    className="w-full min-h-[320px] px-4 py-3 border rounded-lg font-mono text-sm"
                    value={form.keynoteJson}
                    onChange={(e) => setForm({ ...form, keynoteJson: e.target.value })}
                    spellCheck={false}
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Validation runs on save — malformed JSON blocks the save with a clear error.
                  </p>
                </div>
              )}

              {tab === 'flashcards' && (
                <div className="space-y-3">
                  {form.flashcards.map((card, i) => (
                    <div key={card.id || `new-${i}`} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-muted-foreground">Card {i + 1}</span>
                        <Button
                          variant="destructive" size="sm"
                          onClick={() => setForm({ ...form, flashcards: form.flashcards.filter((_, j) => j !== i) })}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      <Input
                        placeholder="Question" value={card.question}
                        onChange={(e) => {
                          const next = [...form.flashcards];
                          next[i] = { ...next[i], question: e.target.value };
                          setForm({ ...form, flashcards: next });
                        }}
                      />
                      <Input
                        placeholder="Answer" value={card.answer}
                        onChange={(e) => {
                          const next = [...form.flashcards];
                          next[i] = { ...next[i], answer: e.target.value };
                          setForm({ ...form, flashcards: next });
                        }}
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          placeholder="Hint (optional)" value={card.hint || ''}
                          onChange={(e) => {
                            const next = [...form.flashcards];
                            next[i] = { ...next[i], hint: e.target.value };
                            setForm({ ...form, flashcards: next });
                          }}
                        />
                        <Input
                          placeholder="Concept/Node ID (optional)" value={card.conceptId || ''}
                          onChange={(e) => {
                            const next = [...form.flashcards];
                            next[i] = { ...next[i], conceptId: e.target.value };
                            setForm({ ...form, flashcards: next });
                          }}
                        />
                      </div>
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    onClick={() => setForm({ ...form, flashcards: [...form.flashcards, { id: `new-${Date.now()}`, conceptId: '', question: '', answer: '', hint: '' }] })}
                  >
                    <Plus className="w-4 h-4 mr-2" /> Add Flashcard
                  </Button>
                </div>
              )}

              {tab === 'objectives' && (
                <div>
                  <label className="block text-sm font-semibold mb-2">Learning Objectives (one per line)</label>
                  <textarea
                    className="w-full min-h-[240px] px-4 py-3 border rounded-lg"
                    value={form.learningObjectives}
                    onChange={(e) => setForm({ ...form, learningObjectives: e.target.value })}
                    placeholder={'Understand the concept of limits\nMaster differentiation techniques'}
                  />
                </div>
              )}

              {validation.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  {validation.map((v, i) => (
                    <p key={i} className="text-sm text-red-700">{v}</p>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t p-4 flex gap-3 sticky bottom-0 bg-white rounded-b-xl">
              <Button onClick={onClose} variant="outline" className="flex-1">Cancel</Button>
              <Button onClick={handleSave} className="flex-1" loading={saving}>
                {isEdit ? 'Save Changes' : 'Create Mini-Course'}
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── the admin SPA ─────────────────────────────────────────────────────────────
export default function AdminPage() {
  const router = useRouter();
  const [user, setUser] = useState<GpUser | null>(null);
  const [gate, setGate] = useState<'checking' | 'allowed' | 'denied' | 'signed-out'>('checking');
  const [section, setSection] = useState<Section>('dashboard');

  // minicourses
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [minicourses, setMinicourses] = useState<MiniCourse[]>([]);
  const [mcSearch, setMcSearch] = useState('');
  const [mcModal, setMcModal] = useState<{ open: boolean; id: string | null }>({ open: false, id: null });
  // tracks
  const [tracks, setTracks] = useState<Track[]>([]);
  const [trackForm, setTrackForm] = useState({ code: '', title: '', description: '', category: '', level: '100L', minicourseIds: '' });
  // users
  const [users, setUsers] = useState<GpUser[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [userPage, setUserPage] = useState(1);
  const [userTotal, setUserTotal] = useState(0);
  const [userDetail, setUserDetail] = useState<GpUser | null>(null);
  const [loadingSection, setLoadingSection] = useState(false);

  useEffect(() => {
    const checkGate = async () => {
      if (!getToken()) {
        setGate('signed-out');
        return;
      }
      try {
        const res = await Api.me();
        const role = res.data?.user?.role;
        setUser(res.data?.user || null);
        if (role === 'admin' || role === 'super_admin') setGate('allowed');
        else setGate('denied');
      } catch {
        setGate('signed-out');
      }
    };
    checkGate();
  }, []);

  const loadStats = useCallback(async () => {
    setLoadingSection(true);
    try {
      const res = await Api.adminStats();
      setStats(res.data || null);
    } catch (e: any) {
      toast.error(e.message || 'Failed to load stats');
    } finally {
      setLoadingSection(false);
    }
  }, []);

  const loadMinicourses = useCallback(async (search = '') => {
    setLoadingSection(true);
    try {
      const res = await Api.adminMinicourses({ search });
      setMinicourses(res.data || []);
    } catch (e: any) {
      toast.error(e.message || 'Failed to load mini-courses');
    } finally {
      setLoadingSection(false);
    }
  }, []);

  const loadTracks = useCallback(async () => {
    setLoadingSection(true);
    try {
      const res = await Api.adminTracks();
      setTracks(res.data || []);
    } catch (e: any) {
      toast.error(e.message || 'Failed to load tracks');
    } finally {
      setLoadingSection(false);
    }
  }, []);

  const loadUsers = useCallback(async (search = '', page = 1) => {
    setLoadingSection(true);
    try {
      const res: any = await Api.adminUsers({ search, page, limit: 10 });
      const d = res.data ?? res;
      if (Array.isArray(d)) {
        setUsers(d);
        setUserTotal(d.length);
      } else {
        setUsers(d.users || d.items || []);
        setUserTotal(d.total ?? (d.users || []).length);
      }
    } catch (e: any) {
      toast.error(e.message || 'Failed to load users');
    } finally {
      setLoadingSection(false);
    }
  }, []);

  useEffect(() => {
    if (gate !== 'allowed') return;
    if (section === 'dashboard') loadStats();
    if (section === 'minicourses') loadMinicourses(mcSearch);
    if (section === 'tracks') loadTracks();
    if (section === 'users') loadUsers(userSearch, userPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gate, section]);

  const handleDeleteMinicourse = async (id: string) => {
    if (!confirm('Are you sure you want to delete this mini-course?')) return;
    try {
      await Api.adminDeleteMinicourse(id);
      toast.success('Mini-course deleted successfully');
      loadMinicourses(mcSearch);
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete mini-course');
    }
  };

  const toggleStatus = async (course: MiniCourse) => {
    const newStatus = course.status === 'published' ? 'draft' : 'published';
    try {
      await Api.adminUpdateMinicourse(String(course.id || course.uid), { status: newStatus });
      toast.success(`Mini-course ${newStatus}`);
      loadMinicourses(mcSearch);
    } catch (e: any) {
      toast.error(e.message || 'Failed to update status');
    }
  };

  const handleCreateTrack = async () => {
    if (!trackForm.code || !trackForm.title) {
      toast.error('Code and title are required');
      return;
    }
    try {
      await Api.adminCreateTrack({
        code: trackForm.code,
        title: trackForm.title,
        description: trackForm.description,
        category: trackForm.category,
        level: trackForm.level,
        minicourseIds: trackForm.minicourseIds.split(',').map((t) => t.trim()).filter(Boolean),
      });
      toast.success('Track created');
      setTrackForm({ code: '', title: '', description: '', category: '', level: '100L', minicourseIds: '' });
      loadTracks();
    } catch (e: any) {
      toast.error(e.message || 'Failed to create track');
    }
  };

  const handleRolePatch = async (id: string, role: string) => {
    try {
      await Api.adminUpdateUser(id, { role });
      toast.success(`Role updated to ${role}`);
      if (userDetail?.id === id) setUserDetail({ ...userDetail, role });
      loadUsers(userSearch, userPage);
    } catch (e: any) {
      toast.error(e.message || 'Failed to update role');
    }
  };

  const handleDeleteUser = async (id: string) => {
    if (!confirm('Delete this user? Their purchases, progress and certificates cascade with them.')) return;
    try {
      await Api.adminDeleteUser(id);
      toast.success('User deleted (cascade)');
      setUserDetail(null);
      loadUsers(userSearch, userPage);
    } catch (e: any) {
      toast.error(e.message || 'Failed to delete user');
    }
  };

  // ── gates ──
  if (gate === 'checking') {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (gate === 'signed-out' || gate === 'denied') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-elevated p-8 text-center max-w-md w-full">
          <h2 className="text-xl font-bold mb-2">
            {gate === 'denied' ? 'Admin access required' : 'Sign in required'}
          </h2>
          <p className="text-muted-foreground mb-6 text-sm">
            {gate === 'denied'
              ? 'Your account does not have the admin role. Ask a super admin to promote you.'
              : 'Sign in with an admin account to open the admin panel.'}
          </p>
          <div className="flex gap-3">
            <Button variant="outline" className="flex-1" onClick={() => router.push('/dashboard')}>Back to App</Button>
            <Button className="flex-1" onClick={() => router.push('/login?redirect=%2Fadmin')}>
              {gate === 'denied' ? 'Switch Account' : 'Sign In'}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const sections: { id: Section; label: string; icon: any }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'minicourses', label: 'Mini-Courses', icon: BookOpen },
    { id: 'tracks', label: 'Tracks', icon: GraduationCap },
    { id: 'users', label: 'Users', icon: Users },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar */}
      <div className="border-b bg-white sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Button onClick={() => router.push('/dashboard')} variant="outline" size="sm">
                <ArrowLeft className="w-4 h-4 mr-1" /> Back to App
              </Button>
              <h1 className="text-2xl font-bold">Admin Panel</h1>
              {user && <span className="text-sm text-muted-foreground">({user.email})</span>}
            </div>
            <Button onClick={() => setToken(null) || router.push('/login')} variant="ghost" size="sm">Sign Out</Button>
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {sections.map((s) => (
              <button
                key={s.id}
                onClick={() => setSection(s.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap ${
                  section === s.id ? 'bg-primary text-white' : 'bg-muted text-muted-foreground hover:bg-muted/70'
                }`}
              >
                <s.icon className="w-4 h-4" />
                {s.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loadingSection && <p className="text-sm text-muted-foreground mb-4 flex items-center gap-2"><RefreshCw className="w-4 h-4 animate-spin" /> Loading…</p>}

        {/* ── DASHBOARD ── */}
        {section === 'dashboard' && stats && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-xl shadow-elevated p-6">
                <p className="text-sm text-muted-foreground mb-1">Total Users</p>
                <p className="text-3xl font-bold text-primary">{stats.totalUsers ?? 0}</p>
              </div>
              <div className="bg-white rounded-xl shadow-elevated p-6">
                <p className="text-sm text-muted-foreground mb-1">Mini-Courses</p>
                <p className="text-3xl font-bold text-primary">{stats.totalMinicourses ?? 0}</p>
                <p className="text-xs text-muted-foreground mt-2">
                  {stats.publishedMinicourses ?? 0} published, {stats.draftMinicourses ?? 0} drafts
                </p>
              </div>
              <div className="bg-white rounded-xl shadow-elevated p-6">
                <p className="text-sm text-muted-foreground mb-1">Tracks</p>
                <p className="text-3xl font-bold text-primary">{stats.totalTracks ?? 0}</p>
              </div>
              <div className="bg-white rounded-xl shadow-elevated p-6">
                <p className="text-sm text-muted-foreground mb-1">Revenue (This Month)</p>
                <p className="text-3xl font-bold text-accent">₦{(stats.monthlyRevenue ?? 0).toLocaleString()}</p>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-elevated p-6 mb-6">
              <h2 className="text-xl font-bold mb-4">Recent Users</h2>
              <div className="space-y-3">
                {(stats.recentUsers || []).map((u, i) => (
                  <div key={String(u.id || u.uid || i)} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-semibold">{u.name}</p>
                      <p className="text-sm text-muted-foreground">{u.email}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : ''}</p>
                      <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">{u.role || 'user'}</span>
                    </div>
                  </div>
                ))}
                {(stats.recentUsers || []).length === 0 && <p className="text-muted-foreground text-sm">No recent users</p>}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-elevated p-6">
              <h2 className="text-xl font-bold mb-4">Recent Transactions</h2>
              <div className="space-y-3">
                {(stats.recentTransactions || []).map((txn, i) => (
                  <div key={String(txn.id || txn._id || i)} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-semibold">₦{(txn.amount ?? 0).toLocaleString()}</p>
                      <p className="text-sm text-muted-foreground">{txn.reference}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-muted-foreground">{txn.createdAt ? new Date(txn.createdAt).toLocaleDateString() : ''}</p>
                      <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded">{txn.status}</span>
                    </div>
                  </div>
                ))}
                {(stats.recentTransactions || []).length === 0 && <p className="text-muted-foreground text-sm">No recent transactions</p>}
              </div>
            </div>
          </>
        )}

        {/* ── MINICOURSES ── */}
        {section === 'minicourses' && (
          <>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Manage Mini-Courses</h2>
              <Button onClick={() => setMcModal({ open: true, id: null })}>
                <Plus className="w-4 h-4 mr-2" /> Create New
              </Button>
            </div>
            <div className="flex gap-2 mb-6">
              <Input
                placeholder="Search mini-courses…"
                value={mcSearch}
                onChange={(e) => setMcSearch(e.target.value)}
                className="max-w-md"
              />
              <Button onClick={() => loadMinicourses(mcSearch)}>Search</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {minicourses.map((course) => (
                <div key={String(course.id || course.uid)} className="bg-white rounded-xl shadow-elevated overflow-hidden">
                  <div className="h-24 bg-gradient-to-br from-primary to-primary/60"></div>
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-bold">{course.title}</h3>
                      <span className={`text-xs px-2 py-1 rounded flex-shrink-0 ${
                        course.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {course.status}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{course.description}</p>
                    <div className="flex items-center justify-between text-sm mb-4">
                      <span className="text-muted-foreground">{course.category}</span>
                      <span className="font-semibold text-accent">
                        {(course.price || 0) === 0 ? 'Free' : `₦${(course.price || 0).toLocaleString()}`}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={() => setMcModal({ open: true, id: String(course.id || course.uid) })}
                        variant="outline" className="flex-1" size="sm"
                      >
                        <Pencil className="w-4 h-4 mr-1" /> Edit
                      </Button>
                      <Button onClick={() => toggleStatus(course)} variant="outline" size="sm">
                        {course.status === 'published' ? 'Unpublish' : 'Publish'}
                      </Button>
                      <Button
                        onClick={() => handleDeleteMinicourse(String(course.id || course.uid))}
                        variant="destructive" size="sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {!loadingSection && minicourses.length === 0 && (
              <div className="text-center py-12">
                <p className="text-muted-foreground mb-4">No mini-courses found</p>
                <Button onClick={() => setMcModal({ open: true, id: null })}>Create Your First Mini-Course</Button>
              </div>
            )}
          </>
        )}

        {/* ── TRACKS ── */}
        {section === 'tracks' && (
          <>
            <h2 className="text-xl font-bold mb-4">Manage Tracks</h2>
            <div className="bg-white rounded-xl shadow-elevated p-6 mb-6 space-y-4">
              <h3 className="font-semibold">Create Track</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Input placeholder="Code (e.g. MTS102)" value={trackForm.code} onChange={(e) => setTrackForm({ ...trackForm, code: e.target.value })} />
                <Input placeholder="Title" value={trackForm.title} onChange={(e) => setTrackForm({ ...trackForm, title: e.target.value })} />
                <Input placeholder="Category" value={trackForm.category} onChange={(e) => setTrackForm({ ...trackForm, category: e.target.value })} />
              </div>
              <textarea className="w-full min-h-[80px] px-4 py-3 border rounded-lg" placeholder="Description" value={trackForm.description} onChange={(e) => setTrackForm({ ...trackForm, description: e.target.value })} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select className="w-full px-4 py-3 border rounded-lg" value={trackForm.level} onChange={(e) => setTrackForm({ ...trackForm, level: e.target.value })}>
                  {['100L', '200L', '300L', '400L', '500L'].map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
                <Input placeholder="Mini-course IDs (comma-separated)" value={trackForm.minicourseIds} onChange={(e) => setTrackForm({ ...trackForm, minicourseIds: e.target.value })} />
              </div>
              <Button onClick={handleCreateTrack}><Plus className="w-4 h-4 mr-2" /> Create Track</Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {tracks.map((t) => (
                <div key={String(t.id || t.uid)} className="bg-white rounded-xl shadow-elevated p-6">
                  <div className="inline-block bg-primary text-white text-xs font-bold px-3 py-1 rounded-full mb-2">{t.code}</div>
                  <h3 className="font-bold mb-1">{t.title}</h3>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{t.description}</p>
                  <p className="text-xs text-muted-foreground">{t.minicourseIds?.length || 0} mini-courses • {t.level}</p>
                </div>
              ))}
            </div>
          </>
        )}

        {/* ── USERS ── */}
        {section === 'users' && (
          <>
            <h2 className="text-xl font-bold mb-4">Manage Users</h2>
            <div className="flex gap-2 mb-6">
              <Input
                placeholder="Search users (name or email)…"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                className="max-w-md"
              />
              <Button onClick={() => { setUserPage(1); loadUsers(userSearch, 1); }}>Search</Button>
            </div>

            {userDetail ? (
              <div className="bg-white rounded-xl shadow-elevated p-6 mb-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold">{userDetail.name}</h3>
                  <Button variant="outline" size="sm" onClick={() => setUserDetail(null)}>Close</Button>
                </div>
                <div className="grid md:grid-cols-2 gap-4 text-sm mb-4">
                  <p><span className="text-muted-foreground">Email:</span> {userDetail.email}</p>
                  <p><span className="text-muted-foreground">Role:</span> {userDetail.role}</p>
                  <p><span className="text-muted-foreground">Level:</span> {userDetail.academicLevel || '—'}</p>
                  <p><span className="text-muted-foreground">Field:</span> {userDetail.fieldOfStudy || '—'}</p>
                  <p><span className="text-muted-foreground">Joined:</span> {userDetail.createdAt ? new Date(userDetail.createdAt).toLocaleDateString() : '—'}</p>
                  <p><span className="text-muted-foreground">ID:</span> {String(userDetail.id || userDetail.uid)}</p>
                </div>
                <div className="flex gap-3">
                  <Button size="sm" onClick={() => handleRolePatch(String(userDetail.id || userDetail.uid), 'admin')} variant="outline">Make Admin</Button>
                  <Button size="sm" onClick={() => handleRolePatch(String(userDetail.id || userDetail.uid), 'user')} variant="outline">Make User</Button>
                  <Button size="sm" onClick={() => handleRolePatch(String(userDetail.id || userDetail.uid), 'super_admin')} variant="outline">Make Super Admin</Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDeleteUser(String(userDetail.id || userDetail.uid))}>Delete User</Button>
                </div>
              </div>
            ) : null}

            <div className="bg-white rounded-xl shadow-elevated overflow-hidden">
              <div className="grid grid-cols-12 p-4 border-b text-sm font-semibold text-muted-foreground">
                <p className="col-span-4">Name</p>
                <p className="col-span-4">Email</p>
                <p className="col-span-2">Role</p>
                <p className="col-span-2 text-right">Actions</p>
              </div>
              {users.map((u) => (
                <div key={String(u.id || u.uid)} className="grid grid-cols-12 p-4 border-b text-sm items-center">
                  <p className="col-span-4 font-medium">{u.name}</p>
                  <p className="col-span-4 text-muted-foreground truncate">{u.email}</p>
                  <p className="col-span-2">
                    <span className="text-xs px-2 py-1 bg-primary/10 text-primary rounded">{u.role || 'user'}</span>
                  </p>
                  <p className="col-span-2 text-right">
                    <Button size="sm" variant="outline" onClick={() => setUserDetail(u)}>Details</Button>
                  </p>
                </div>
              ))}
              {users.length === 0 && <p className="p-8 text-center text-muted-foreground">No users found</p>}
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-center gap-3 mt-6">
              <Button
                variant="outline" size="sm"
                disabled={userPage <= 1}
                onClick={() => { const p = userPage - 1; setUserPage(p); loadUsers(userSearch, p); }}
              >
                Previous
              </Button>
              <span className="text-sm text-muted-foreground">Page {userPage}{userTotal > 0 ? ` • ${userTotal} total` : ''}</span>
              <Button
                variant="outline" size="sm"
                disabled={users.length === 0}
                onClick={() => { const p = userPage + 1; setUserPage(p); loadUsers(userSearch, p); }}
              >
                Next
              </Button>
            </div>
          </>
        )}
      </div>

      {mcModal.open && (
        <MinicourseModal
          courseId={mcModal.id}
          onClose={() => setMcModal({ open: false, id: null })}
          onSaved={() => {
            setMcModal({ open: false, id: null });
            loadMinicourses(mcSearch);
          }}
        />
      )}
    </div>
  );
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
