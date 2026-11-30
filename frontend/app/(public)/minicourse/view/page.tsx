// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect, Suspense } from "react"
import { useSearchParams, useRouter } from 'next/navigation'
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Clock, BookOpen, Target, Tag, ArrowLeft, Eye, Lock, Brain, Layers, HelpCircle } from 'lucide-react'
import { formatTime, formatCurrency } from "@/lib/utils"
import { Api, type MiniCourse } from "@/src/lib/api-fleet"
import toast from "react-hot-toast"

function MiniCourseViewContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const id = searchParams.get("id") || ""
  const [minicourse, setMinicourse] = useState<MiniCourse | null>(null)
  const [owned, setOwned] = useState(false)
  const [loading, setLoading] = useState(true)
  const [purchasing, setPurchasing] = useState(false)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }
    fetchMiniCourseDetails()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const fetchMiniCourseDetails = async () => {
    try {
      const data = await Api.minicourse(id)
      setMinicourse(data.data?.minicourse || null)
      setOwned(Boolean(data.data?.owned))
    } catch (error) {
      console.error("Failed to fetch mini-course:", error)
      toast.error("Failed to load mini-course")
      setMinicourse(null)
    } finally {
      setLoading(false)
    }
  }

  const handlePurchase = async () => {
    if (!minicourse) return
    // All purchases (including free instant grants) flow through the checkout
    // shell so the pair backend's initialize endpoint stays the single source.
    router.push(`/checkout/view?id=${minicourse.uid || minicourse.id || id}`)
  }

  const handlePreview = () => {
    router.push(`/learn/view?id=${minicourse?.uid || minicourse?.id || id}&preview=true`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#05B34D] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-[#6B7280]">Loading...</p>
        </div>
      </div>
    )
  }

  if (!minicourse || !id) {
    return (
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-[#9CA3AF] mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[#181F25] mb-2">Mini-Course Not Found</h3>
          <Link href="/browse">
            <Button>Browse Courses</Button>
          </Link>
        </div>
      </div>
    )
  }

  const nodes = minicourse.mindmap?.nodes || []
  const keynoteSections = minicourse.keynoteContent?.sections || []
  const flashcards = minicourse.flashcards || []

  return (
    <div className="min-h-screen bg-[#E9FBF1]">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/browse" className="flex items-center text-[#6B7280] hover:text-[#181F25]">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back to Browse
            </Link>
            <Link href="/dashboard">
              <Button size="sm">Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Cover Image */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
          <div className="h-64 bg-gradient-to-br from-[#E9FBF1] to-[#05B34D]/20 flex items-center justify-center">
            {minicourse.coverImage ? (
              <img src={minicourse.coverImage || "/placeholder.svg"} alt={minicourse.title || "Mini-course"} className="w-full h-full object-cover" />
            ) : (
              <BookOpen className="w-24 h-24 text-[#05B34D]" />
            )}
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6">
          {/* Price Badge */}
          <div className="mb-4">
            {(minicourse.price || 0) === 0 ? (
              <span className="inline-block bg-[#05B34D] text-white text-sm font-semibold px-4 py-2 rounded-full">
                FREE
              </span>
            ) : (
              <span className="inline-block bg-[#F2B91C] text-white text-sm font-semibold px-4 py-2 rounded-full">
                {formatCurrency(minicourse.price || 0)}
              </span>
            )}
            {owned && (
              <span className="ml-3 inline-block bg-[#10B981] text-white text-sm font-semibold px-4 py-2 rounded-full">
                Owned
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl md:text-4xl font-bold text-[#181F25] mb-4 text-balance">{minicourse.title}</h1>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-[#6B7280] mb-6">
            <div className="flex items-center">
              <Clock className="w-4 h-4 mr-1" />
              {formatTime(minicourse.duration || 0)}
            </div>
            <div className="flex items-center">
              <Target className="w-4 h-4 mr-1" />
              <span className="capitalize">{minicourse.difficulty}</span>
            </div>
            <div className="flex items-center">
              <BookOpen className="w-4 h-4 mr-1" />
              {minicourse.category}
            </div>
          </div>

          {/* Description */}
          <p className="text-lg text-[#6B7280] mb-8 text-pretty leading-relaxed">{minicourse.description}</p>

          {/* Learning Objectives */}
          {minicourse.learningObjectives && minicourse.learningObjectives.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-[#181F25] mb-4">What You'll Learn</h2>
              <ul className="space-y-3">
                {minicourse.learningObjectives.map((objective, index) => (
                  <li key={index} className="flex items-start text-[#181F25]">
                    <div className="w-6 h-6 bg-[#05B34D] rounded-full flex items-center justify-center mr-3 flex-shrink-0 mt-0.5">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <span className="leading-relaxed">{objective}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Mindmap Preview */}
          {nodes.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-[#181F25] mb-4 flex items-center">
                <Brain className="w-5 h-5 mr-2 text-[#05B34D]" />
                Mindmap — {nodes.length} Concepts
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {nodes.map((node) => (
                  <div key={node.id} className="border-2 border-[#E5E7EB] rounded-lg p-4">
                    <p className="font-semibold text-[#181F25]">{node.label}</p>
                    {node.content && (
                      <p className="text-sm text-[#6B7280] line-clamp-2 mt-1">{node.content}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Keynote Sections Preview */}
          {keynoteSections.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-[#181F25] mb-4 flex items-center">
                <Layers className="w-5 h-5 mr-2 text-[#05B34D]" />
                Course Content — {keynoteSections.length} Sections
              </h2>
              <div className="space-y-2">
                {keynoteSections.slice(0, 6).map((section) => (
                  <div key={section.id} className="flex items-start border-b border-[#E5E7EB] pb-2">
                    <span className="text-[#05B34D] font-bold mr-3">{section.level === 1 ? '▸' : '•'}</span>
                    <div>
                      <p className="font-medium text-[#181F25]">{section.heading}</p>
                      {section.content && (
                        <p className="text-sm text-[#6B7280] line-clamp-1">{section.content}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Flashcards Preview */}
          {flashcards.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-[#181F25] mb-4 flex items-center">
                <HelpCircle className="w-5 h-5 mr-2 text-[#05B34D]" />
                Flashcards — {flashcards.length} Cards
              </h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {flashcards.slice(0, 4).map((card) => (
                  <div key={card.id} className="bg-[#E9FBF1] rounded-lg p-4">
                    <p className="font-medium text-[#181F25] text-sm">{card.question}</p>
                    <p className="text-xs text-[#6B7280] mt-2">Answer revealed while studying</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tags */}
          {minicourse.tags && minicourse.tags.length > 0 && (
            <div className="mb-8">
              <h2 className="text-xl font-bold text-[#181F25] mb-4">Tags</h2>
              <div className="flex flex-wrap gap-2">
                {minicourse.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center bg-[#E9FBF1] text-[#05B34D] text-sm font-medium px-3 py-1 rounded-full"
                  >
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4">
            {owned ? (
              <Link href={`/learn/view?id=${minicourse.uid || minicourse.id || id}`} className="flex-1">
                <Button size="lg" className="w-full">
                  Continue Learning
                </Button>
              </Link>
            ) : (
              <>
                <Button
                  size="lg"
                  className="flex-1"
                  onClick={handlePurchase}
                  disabled={purchasing}
                >
                  {(minicourse.price || 0) === 0 ? (
                    <>
                      <BookOpen className="w-5 h-5 mr-2" />
                      Start Free
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5 mr-2" />
                      Buy Now - {formatCurrency(minicourse.price || 0)}
                    </>
                  )}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={handlePreview}
                  className="flex-1"
                >
                  <Eye className="w-5 h-5 mr-2" />
                  Preview First Concept
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function MiniCourseViewPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center">
        <div className="w-16 h-16 border-4 border-[#05B34D] border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <MiniCourseViewContent />
    </Suspense>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
