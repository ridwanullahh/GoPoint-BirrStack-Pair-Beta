'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Api, isLoggedIn, type MiniCourse } from '@/src/lib/api-fleet';
import toast from 'react-hot-toast';

export default function MyLearningPage() {
  const router = useRouter();
  const [minicourses, setMinicourses] = useState<MiniCourse[]>([]);
  const [filter, setFilter] = useState<'all' | 'in-progress' | 'completed'>('all');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace('/login?redirect=%2Fmy-learning');
      return;
    }
    loadMinicourses();
  }, [router]);

  const loadMinicourses = async () => {
    try {
      // Owned mini-courses enriched with the member's progress record.
      const data = await Api.userMinicourses();
      setMinicourses(data.data || []);
    } catch (error) {
      console.error('Error loading mini-courses:', error);
      toast.error('Failed to load mini-courses');
    } finally {
      setIsLoading(false);
    }
  };

  const viewedCount = (c: MiniCourse) => c.progress?.viewedNodes?.length || 0;
  const isCompleted = (c: MiniCourse) => Boolean(c.progress?.completedAt || c.progress?.completed);
  const isInProgress = (c: MiniCourse) => !isCompleted(c) && viewedCount(c) > 0;

  const filteredCourses = minicourses.filter((course) => {
    if (filter === 'all') return true;
    if (filter === 'completed') return isCompleted(course);
    if (filter === 'in-progress') return isInProgress(course);
    return true;
  });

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
        <h1 className="text-3xl font-bold mb-6">My Learning</h1>

        {/* Filter tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          <Button
            onClick={() => setFilter('all')}
            variant={filter === 'all' ? 'default' : 'outline'}
            className="flex-shrink-0"
          >
            All ({minicourses.length})
          </Button>
          <Button
            onClick={() => setFilter('in-progress')}
            variant={filter === 'in-progress' ? 'default' : 'outline'}
            className="flex-shrink-0"
          >
            In Progress ({minicourses.filter(isInProgress).length})
          </Button>
          <Button
            onClick={() => setFilter('completed')}
            variant={filter === 'completed' ? 'default' : 'outline'}
            className="flex-shrink-0"
          >
            Completed ({minicourses.filter(isCompleted).length})
          </Button>
        </div>

        {filteredCourses.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-elevated p-12 text-center">
            <p className="text-muted-foreground mb-4">No courses found</p>
            <Button onClick={() => router.push('/browse')}>Browse Courses</Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredCourses.map((course) => {
              const progress = course.progress;
              const totalNodes = course.mindmap?.nodes?.length || 1;
              const viewedNodes = viewedCount(course);
              const progressPercent = Math.min(Math.round((viewedNodes / totalNodes) * 100), 100);
              const courseId = String(course.id || course.uid || '');

              return (
                <div
                  key={courseId}
                  className="bg-white rounded-xl shadow-elevated overflow-hidden"
                >
                  <div className="h-32 bg-gradient-to-br from-primary to-primary/60"></div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="font-bold text-lg">{course.title}</h3>
                      {isCompleted(course) && (
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded flex-shrink-0">
                          Completed
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {course.description}
                    </p>

                    {/* Progress bar */}
                    <div className="mb-4">
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Progress</span>
                        <span>{progressPercent}%</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className="bg-primary rounded-full h-2 transition-all"
                          style={{ width: `${progressPercent}%` }}
                        />
                      </div>
                    </div>

                    <Button
                      onClick={() => router.push(`/learn/view?id=${course.uid || courseId}`)}
                      className="w-full"
                    >
                      {isCompleted(course) ? 'Review' : viewedNodes > 0 ? 'Continue' : 'Start'}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
