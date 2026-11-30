// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArrowLeft, BookOpen, Lock, CheckCircle, Clock } from 'lucide-react'
import { formatTime, formatCurrency } from "@/lib/utils"
import { Api, getToken, setToken, isLoggedIn, type Track, type MiniCourse } from "@/src/lib/api-fleet"
import toast from "react-hot-toast"

function TrackViewContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const id = searchParams.get("id") || ""
  const [track, setTrack] = useState<Track | null>(null)
  const [minicourses, setMinicourses] = useState<MiniCourse[]>([])
  const [owned, setOwned] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [buying, setBuying] = useState(false)

  useEffect(() => {
    if (!id) {
      setNotFound(true)
      setLoading(false)
      return
    }
    fetchTrackDetails()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const fetchTrackDetails = async () => {
    try {
      // The pair API exposes only the tracks LIST — resolve the track client-side
      // (matching id or uid), then enrich with the minicourses list.
      const [tracksData, coursesData] = await Promise.all([
        Api.tracks(),
        Api.minicourses(),
      ])
      const found = (tracksData.data || []).find(
        (t) => t.id === id || t.uid === id
      )
      if (!found) {
        setNotFound(true)
        return
      }
      setTrack(found)
      const ids = new Set((found.minicourseIds || []).map(String))
      setMinicourses((coursesData.data || []).filter((mc) => ids.has(String(mc.uid)) || ids.has(String(mc.id))))

      // Owned set (authed users only — silent on failure).
      if (getToken()) {
        try {
          const mine = await Api.userMinicourses()
          setOwned(new Set((mine.data || []).map((mc) => String(mc.uid || mc.id))))
        } catch { /* not signed in or token expired — treat as guest */ }
      }
    } catch (error) {
      console.error("Failed to fetch track:", error)
      toast.error("Failed to load track")
    } finally {
      setLoading(false)
    }
  }

  const calculateBundlePrice = () => {
    const unownedCourses = minicourses.filter((mc) => !owned.has(String(mc.uid || mc.id)) && (mc.price || 0) > 0)
    const total = unownedCourses.reduce((sum, mc) => sum + (mc.price || 0), 0)
    const discounted = Math.floor(total * 0.9) // 10% bundle discount
    return { unownedCourses, total, discounted, count: unownedCourses.length }
  }

  const handleBuyBundle = async () => {
    const bundle = calculateBundlePrice()
    if (bundle.count === 0) return
    if (!isLoggedIn()) {
      toast.error("Please sign in to purchase")
      router.push(`/login?redirect=${encodeURIComponent(`/tracks/view?id=${id}`)}`)
      return
    }
    setBuying(true)
    try {
      const res = await Api.initializePayment(
        bundle.unownedCourses.map((mc) => String(mc.id || mc.uid)),
        'flutterwave'
      )
      const d: any = res.data || {}
      if (d.free || !d.authorizationUrl) {
        toast.success("Access granted — enjoy your bundle!")
        router.push("/my-learning")
        return
      }
      window.location.href = d.authorizationUrl
    } catch (error) {
      console.error("Bundle purchase error:", error)
      toast.error(error instanceof Error ? error.message : "Failed to start bundle purchase")
      setBuying(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-[#05B34D] border-t-transparent rounded-full" />
      </div>
    )
  }

  if (!track || notFound) {
    return (
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-[#9CA3AF] mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[#181F25] mb-2">Track Not Found</h3>
          <Link href="/tracks">
            <Button>Browse Tracks</Button>
          </Link>
        </div>
      </div>
    )
  }

  const bundle = calculateBundlePrice()

  return (
    <div className="min-h-screen bg-[#E9FBF1]">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/tracks" className="flex items-center text-[#6B7280] hover:text-[#181F25]">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Tracks
            </Link>
            <Link href="/dashboard">
              <Button size="sm">Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Track Header */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          <div className="flex items-start justify-between mb-4">
            <div>
              <div className="inline-block bg-[#E9FBF1] text-[#05B34D] text-sm font-semibold px-3 py-1 rounded-full mb-3">
                {track.code}
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-[#181F25] mb-3 text-balance">{track.title}</h1>
              <p className="text-lg text-[#6B7280] text-pretty">{track.description}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm text-[#6B7280] pt-4 border-t border-[#E5E7EB]">
            <div className="flex items-center">
              <BookOpen className="w-4 h-4 mr-1" />
              {minicourses.length} Mini-Courses
            </div>
            <div className="flex items-center">
              <CheckCircle className="w-4 h-4 mr-1" />
              {owned.size} Owned
            </div>
            <div className="text-[#05B34D] font-semibold">
              {owned.size === minicourses.length ? "Track Complete!" : `${Math.max(minicourses.length - owned.size, 0)} remaining`}
            </div>
          </div>

          {/* Bundle Purchase */}
          {bundle.count > 0 && (
            <div className="mt-6 p-6 bg-[#E9FBF1] rounded-xl">
              <h3 className="text-lg font-bold text-[#181F25] mb-2">Buy All Remaining Mini-Courses</h3>
              <p className="text-sm text-[#6B7280] mb-4">
                Save 10% when you purchase all {bundle.count} remaining courses together
              </p>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-[#6B7280] line-through">{formatCurrency(bundle.total)}</p>
                  <p className="text-2xl font-bold text-[#05B34D]">{formatCurrency(bundle.discounted)}</p>
                </div>
                <Button size="lg" onClick={handleBuyBundle} loading={buying}>Buy Bundle</Button>
              </div>
            </div>
          )}
        </div>

        {/* Mini-Courses List */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-[#181F25]">Mini-Courses in This Track</h2>

          {minicourses.map((mc, index) => {
            const isOwned = owned.has(String(mc.uid || mc.id))

            return (
              <div key={mc.id || mc.uid} className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    {/* Number Badge */}
                    <div className="w-12 h-12 bg-[#E9FBF1] rounded-lg flex items-center justify-center font-bold text-[#05B34D] flex-shrink-0">
                      {index + 1}
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1">
                          <h3 className="text-lg font-bold text-[#181F25] mb-1">{mc.title}</h3>
                          <p className="text-sm text-[#6B7280] line-clamp-2">{mc.description}</p>
                        </div>
                        <div className="ml-4 text-right flex-shrink-0">
                          {isOwned ? (
                            <span className="inline-flex items-center bg-[#10B981] text-white text-xs font-semibold px-3 py-1 rounded-full">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              Owned
                            </span>
                          ) : (mc.price || 0) === 0 ? (
                            <span className="inline-block bg-[#05B34D] text-white text-xs font-semibold px-3 py-1 rounded-full">
                              FREE
                            </span>
                          ) : (
                            <div>
                              <Lock className="w-4 h-4 text-[#9CA3AF] mx-auto mb-1" />
                              <span className="text-sm font-bold text-[#F2B91C]">{formatCurrency(mc.price || 0)}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-xs text-[#6B7280] mb-4">
                        <div className="flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatTime(mc.duration || 0)}
                        </div>
                        <span className="capitalize">{mc.difficulty}</span>
                      </div>

                      <Link href={isOwned ? `/learn/view?id=${mc.uid || mc.id}` : `/minicourse/view?id=${mc.uid || mc.id}`}>
                        <Button size="sm" variant={isOwned ? "default" : "outline"} className="w-full sm:w-auto">
                          {isOwned ? "Continue Learning" : (mc.price || 0) === 0 ? "Start Free" : "View Details"}
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default function TrackViewPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-[#05B34D] border-t-transparent rounded-full" />
      </div>
    }>
      <TrackViewContent />
    </Suspense>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
