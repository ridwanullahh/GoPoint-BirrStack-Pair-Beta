// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { BookOpen, GraduationCap } from "lucide-react"
import { Api, type Track } from "@/src/lib/api-fleet"

export default function TracksPage() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  useEffect(() => {
    fetchTracks()
  }, [])

  const fetchTracks = async () => {
    try {
      const data = await Api.tracks()
      setTracks(data.data || [])
      setLoadError(null)
    } catch (error) {
      console.error("Failed to fetch tracks:", error)
      setLoadError(error instanceof Error ? error.message : "Failed to load tracks")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#E9FBF1]">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/landing" className="flex items-center">
              <div className="w-10 h-10 bg-[#05B34D] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">P</span>
              </div>
              <span className="ml-3 text-xl font-bold text-[#181F25]">Points</span>
            </Link>
            <Link href="/dashboard">
              <Button size="sm">Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-[#181F25] mb-2">Course Tracks</h1>
          <p className="text-[#6B7280]">Explore organized collections of mini-courses for complete subject mastery</p>
        </div>

        {loadError && (
          <div className="bg-white border-2 border-[#DC2626]/20 rounded-lg p-6 mb-6 text-center">
            <p className="text-[#DC2626] font-semibold mb-2">Failed to load tracks</p>
            <p className="text-[#6B7280] text-sm mb-4">{loadError}</p>
            <Button onClick={fetchTracks} variant="outline">Try Again</Button>
          </div>
        )}

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                <div className="h-6 bg-[#E5E7EB] rounded mb-3" />
                <div className="h-4 bg-[#E5E7EB] rounded mb-2" />
                <div className="h-4 bg-[#E5E7EB] rounded mb-4" />
                <div className="h-10 bg-[#E5E7EB] rounded" />
              </div>
            ))}
          </div>
        ) : tracks.length === 0 && !loadError ? (
          <div className="text-center py-12">
            <GraduationCap className="w-16 h-16 text-[#9CA3AF] mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-[#181F25] mb-2">No tracks available yet</h3>
            <p className="text-[#6B7280]">Check back soon for new course tracks</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tracks.map((track) => (
              <Link key={track.id || track.uid} href={`/tracks/view?id=${track.uid || track.id}`}>
                <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all active:scale-[0.98] p-6 h-full">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <div className="inline-block bg-[#05B34D] text-white text-xs font-bold px-3 py-1 rounded-full mb-2">
                        {track.code}
                      </div>
                      <h3 className="text-xl font-bold text-[#181F25]">{track.title}</h3>
                    </div>
                    <GraduationCap className="w-8 h-8 text-[#05B34D]" />
                  </div>

                  <p className="text-sm text-[#6B7280] mb-4 line-clamp-3">{track.description}</p>

                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-[#6B7280]">
                      <BookOpen className="w-4 h-4 mr-1" />
                      {track.minicourseIds?.length || 0} Mini-Courses
                    </div>
                    <span className="text-[#05B34D] font-semibold">View Track →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
