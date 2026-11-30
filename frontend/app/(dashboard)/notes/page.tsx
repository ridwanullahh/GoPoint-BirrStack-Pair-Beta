'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Api, isLoggedIn, type NoteItem } from '@/src/lib/api-fleet';
import toast from 'react-hot-toast';

export default function NotesPage() {
  const router = useRouter();
  const [notes, setNotes] = useState<NoteItem[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace('/login?redirect=%2Fnotes');
      return;
    }
    loadNotes();
  }, [router]);

  const loadNotes = async () => {
    try {
      // Fleet note list from the pair backend, enriched with course titles.
      const data = await Api.notes();
      const list = data.data || [];
      const courseIds = Array.from(new Set(list.map((n) => String(n.minicourseId || '')).filter(Boolean)));
      const titles = new Map<string, string>();
      await Promise.all(
        courseIds.map(async (cid) => {
          try {
            const res = await Api.minicourse(cid);
            const mc = res.data?.minicourse;
            if (mc) titles.set(cid, mc.title || '');
          } catch { /* skip missing course */ }
        })
      );
      setNotes(list.map((n) => ({
        ...n,
        minicourseTitle: titles.get(String(n.minicourseId || '')) || '',
      })));
    } catch (error) {
      console.error('Error loading notes:', error);
      toast.error('Failed to load notes');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteNote = async (minicourseId: string, noteId: string) => {
    try {
      // Route the deletion through the course progress action so the member's
      // progress record and the fleet note list stay in sync.
      await Api.progressAction(minicourseId, 'delete_note', { noteId });
      setNotes(notes.filter((n) => String(n.id) !== String(noteId)));
      toast.success('Note deleted');
    } catch (error) {
      console.error('Error deleting note:', error);
      toast.error('Failed to delete note');
    }
  };

  const filteredNotes = notes.filter(
    (note) =>
      (note.content || '').toLowerCase().includes(search.toLowerCase()) ||
      (note.nodeName || '').toLowerCase().includes(search.toLowerCase()) ||
      (note.minicourseTitle || '').toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">My Notes</h1>

        <Input
          placeholder="Search notes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="mb-6"
        />

        {filteredNotes.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-elevated p-12 text-center">
            <p className="text-muted-foreground mb-4">
              {search ? 'No notes found' : 'No notes yet'}
            </p>
            <p className="text-sm text-muted-foreground">
              {search ? 'Try a different search term' : 'Add notes while learning to save them here'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredNotes.map((note, i) => (
              <div
                key={String(note.id || note.createdAt || i)}
                className="bg-white rounded-xl shadow-elevated p-6"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-lg mb-1">{note.nodeName || 'Note'}</h3>
                    <p className="text-sm text-muted-foreground">{note.minicourseTitle || note.minicourseId}</p>
                  </div>
                  <Button
                    onClick={() => handleDeleteNote(String(note.minicourseId), String(note.id))}
                    variant="destructive"
                    size="sm"
                  >
                    Delete
                  </Button>
                </div>

                <p className="text-sm mb-3 whitespace-pre-line">{note.content}</p>

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{note.createdAt ? new Date(note.createdAt).toLocaleDateString() : ''}</span>
                  <Button
                    onClick={() => router.push(`/learn/view?id=${note.minicourseId}`)}
                    variant="link"
                    size="sm"
                  >
                    View in Course
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
