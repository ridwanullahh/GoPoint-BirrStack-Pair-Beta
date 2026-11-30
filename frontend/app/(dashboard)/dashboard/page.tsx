// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from 'next/navigation'
import { Button } from "@/components/ui/button"
import { Skeleton, CardSkeleton, CourseCardSkeleton } from "@/components/ui/skeleton"
import { BookOpen, Flame, Play, Award } from "lucide-react"
import { Api, isLoggedIn, type GpUser, type CourseProgress, type UserStreak } from "@/src/lib/api-fleet"

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<GpUser | null>(null)
  const [streak, setStreak] = useState<UserStreak | null>(null)
  const [progress, setProgress] = useState<CourseProgress[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace("/login?redirect=%2Fdashboard")
      return
    }
    fetchDashboardData()
  }, [router])

  const fetchDashboardData = async () => {
    try {
      // Fetch user (also re-validates the client-held token).
      const userData = await Api.me()
      setUser(userData.data?.user || null)

      // Fetch streak + progress in parallel.
      const [streakData, progressData] = await Promise.all([
        Api.streak().catch(() => null),
        Api.progressList().catch(() => null),
      ])
      if (streakData?.data) setStreak(streakData.data)
      if (progressData?.data) setProgress(progressData.data)
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
    } finally {
      setLoading(false)
    }
  }

  const currentProgress = progress.find((p) => !p.completed)

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E9FBF1] pb-20">
        {/* Header Loading */}
        <header className="bg-white border-b border-[#E5E7EB] px-4 py-4">
          <div className="max-w-7xl mx-auto">
            <Skeleton className="h-7 w-48 mb-2" />
            <Skeleton className="h-5 w-32" />
          </div>
        </header>

        <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
          {/* Streak Loading */}
          <CardSkeleton />

          {/* Continue Learning Loading */}
          <CardSkeleton />

          {/* My Mini-Courses Loading */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <Skeleton className="h-6 w-32" />
              <Skeleton className="h-4 w-16" />
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              <CourseCardSkeleton />
              <CourseCardSkeleton />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#E9FBF1] pb-20">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E7EB] px-4 py-4">
        <div className="max-w-7xl mx-auto">
          <h1 className="text-xl font-bold text-[#181F25]">
            Assalamu Alaikum, {user?.name?.split(" ")[0] || "Student"}
          </h1>
          <p className="text-sm text-[#6B7280]">Ready to learn today?</p>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Streak Card */}
        {streak && (
          <div className="bg-gradient-to-br from-[#F2B91C] to-[#F59E0B] rounded-xl shadow-lg p-6 text-white animate-slideUp">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center mb-2">
                  <Flame className="w-6 h-6 mr-2" />
                  <span className="text-3xl font-bold">{streak.currentStreak ?? 0}</span>
                  <span className="ml-2 text-lg">Day Streak</span>
                </div>
                <p className="text-sm opacity-90">Longest: {streak.longestStreak ?? 0} days</p>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90 mb-1">Freezes Available</p>
                <p className="text-2xl font-bold">{streak.freezesAvailable ?? 0}</p>
              </div>
            </div>
          </div>
        )}

        {/* Continue Learning */}
        {currentProgress ? (
          <div className="bg-white rounded-xl shadow-lg p-6 animate-slideUp active:scale-[0.98] transition-all">
            <h2 className="text-lg font-bold text-[#181F25] mb-4">Continue Learning</h2>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-[#E9FBF1] rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-8 h-8 text-[#05B34D]" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-[#181F25] mb-2">Current Course</h3>
                <div className="h-2 bg-[#E5E7EB] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#05B34D] transition-all duration-300"
                    style={{ width: `${Math.min(((currentProgress.viewedNodes?.length || 0) / 10) * 100, 100)}%` }}
                  />
                </div>
              </div>
              <Link href={`/learn/view?id=${currentProgress.minicourseId}`}>
                <Button size="lg" className="h-[60px] px-6">
                  <Play className="w-4 h-4 mr-2" />
                  Resume
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-lg p-6 text-center animate-slideUp">
            <BookOpen className="w-12 h-12 text-[#9CA3AF] mx-auto mb-3" />
            <h3 className="font-semibold text-[#181F25] mb-2">Start Your First Course</h3>
            <p className="text-sm text-[#6B7280] mb-4">Browse our library and begin your learning journey</p>
            <Link href="/browse">
              <Button size="lg" className="h-[60px] px-6">Browse Courses</Button>
            </Link>
          </div>
        )}

        {/* My Mini-Courses */}
        <div className="bg-white rounded-xl shadow-lg p-6 animate-slideUp">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-[#181F25]">My Mini-Courses</h2>
            <Link href="/my-learning" className="text-[#05B34D] text-sm font-semibold">
              View All
            </Link>
          </div>

          {progress.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-[#6B7280]">No courses yet</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {progress.slice(0, 4).map((p) => (
                <Link key={p.minicourseId || p._id} href={`/learn/view?id=${p.minicourseId}`}>
                  <div className="border-2 border-[#E5E7EB] rounded-lg p-4 hover:border-[#05B34D] hover:shadow-md transition-all cursor-pointer active:scale-[0.98]">
                    <h3 className="font-semibold text-[#181F25] mb-2">
                      {p.minicourseId ? `Course ${String(p.minicourseId).slice(0, 8)}…` : "Course"}
                    </h3>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#6B7280]">{p.completed ? "Completed" : "In Progress"}</span>
                      {p.completed && <Award className="w-5 h-5 text-[#F2B91C]" />}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
