'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Api, isLoggedIn, type BookmarkItem } from '@/src/lib/api-fleet';
import toast from 'react-hot-toast';

export default function BookmarksPage() {
  const router = useRouter();
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace('/login?redirect=%2Fbookmarks');
      return;
    }
    loadBookmarks();
  }, [router]);

  const loadBookmarks = async () => {
    try {
      // Fleet bookmark list from the pair backend, enriched with course titles
      // from a single minicourses lookup (no per-bookmark round trips).
      const data = await Api.bookmarks();
      const list = data.data || [];
      const courseIds = Array.from(new Set(list.map((b) => String(b.minicourseId || '')).filter(Boolean)));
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
      setBookmarks(list.map((b) => ({
        ...b,
        minicourseTitle: titles.get(String(b.minicourseId || '')) || '',
      })));
    } catch (error) {
      console.error('Error loading bookmarks:', error);
      toast.error('Failed to load bookmarks');
    } finally {
      setIsLoading(false);
    }
  };

  const handleRemoveBookmark = async (minicourseId: string, nodeId: string) => {
    try {
      // Route the removal through the course progress action so the member's
      // local progress record and the fleet bookmark list stay in sync.
      await Api.progressAction(minicourseId, 'remove_bookmark', { nodeId });
      setBookmarks(bookmarks.filter((b) => String(b.nodeId) !== String(nodeId)));
      toast.success('Bookmark removed');
    } catch (error) {
      console.error('Error removing bookmark:', error);
      toast.error('Failed to remove bookmark');
    }
  };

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
        <h1 className="text-3xl font-bold mb-8">My Bookmarks</h1>

        {bookmarks.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-elevated p-12 text-center">
            <p className="text-muted-foreground mb-4">No bookmarks yet</p>
            <p className="text-sm text-muted-foreground">
              Bookmark concepts while learning to save them here
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookmarks.map((bookmark, i) => (
              <div
                key={`${bookmark.minicourseId}-${bookmark.nodeId}-${i}`}
                className="bg-white rounded-xl shadow-elevated p-6 flex items-start justify-between"
              >
                <div className="flex-1">
                  <h3 className="font-semibold text-lg mb-1">{bookmark.nodeName || bookmark.conceptName}</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {bookmark.minicourseTitle || bookmark.minicourseId}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Saved on {bookmark.createdAt ? new Date(bookmark.createdAt).toLocaleDateString() : '—'}
                  </p>
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={() => router.push(`/learn/view?id=${bookmark.minicourseId}`)}
                    size="sm"
                  >
                    View
                  </Button>
                  <Button
                    onClick={() => handleRemoveBookmark(String(bookmark.minicourseId), String(bookmark.nodeId))}
                    variant="destructive"
                    size="sm"
                  >
                    Remove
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
