// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useEffect, useState, useCallback, Suspense } from "react"
import { useRouter, useSearchParams } from 'next/navigation'
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { InteractiveMindmap } from "@/components/mindmap/interactive-mindmap"
import { FlashcardStudy } from "@/components/flashcard/flashcard-study"
import { CompletionCelebration } from "@/components/completion/completion-celebration"
import { BookOpen, Brain, ChevronLeft, Bookmark, FileText, Lock, ShoppingBag } from 'lucide-react'
import toast from "react-hot-toast"
import { Api, isLoggedIn, type MiniCourse, type CourseProgress, type CompletionData } from "@/src/lib/api-fleet"

function LearnViewContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const id = searchParams.get("id") || ""
  const preview = searchParams.get("preview") === "true"
  const [mode, setMode] = useState<"mindmap" | "normal">("mindmap")
  const [minicourse, setMinicourse] = useState<MiniCourse | null>(null)
  const [progress, setProgress] = useState<CourseProgress | null>(null)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [showFlashcards, setShowFlashcards] = useState(false)
  const [showBottomSheet, setShowBottomSheet] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [notOwned, setNotOwned] = useState(false)
  const [startTime, setStartTime] = useState(Date.now())

  useEffect(() => {
    if (!isLoggedIn()) {
      router.replace(`/login?redirect=${encodeURIComponent(`/learn/view?id=${id}`)}`)
      return
    }
    loadMinicourse()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, router])

  useEffect(() => {
    // Track time spent every minute (add_time heartbeat).
    const interval = setInterval(() => {
      if (!id || notOwned) return
      Api.progressAction(id, "add_time", { timeInSeconds: 60 }).catch(() => { /* silent heartbeat */ })
    }, 60000)

    return () => clearInterval(interval)
  }, [id, notOwned])

  const loadMinicourse = async () => {
    if (!id) {
      setIsLoading(false)
      return
    }
    setStartTime(Date.now())
    try {
      const data = await Api.startCourse(id)
      setMinicourse(data.data?.minicourse || null)
      if (data.data?.progress) {
        setProgress(data.data.progress)
      } else {
        const p = await Api.courseProgress(id).catch(() => null)
        setProgress(p?.data || null)
      }
      setNotOwned(false)
    } catch (error) {
      console.error("Error loading mini-course:", error)
      if (error instanceof Error && /own/i.test(error.message)) {
        setNotOwned(true)
      } else {
        toast.error(error instanceof Error ? error.message : "Failed to load mini-course")
      }
    } finally {
      setIsLoading(false)
    }
  }

  const updateProgress = async (action: string, data: Record<string, unknown>) => {
    try {
      const res = await Api.progressAction(id, action, data)
      if (res?.data) setProgress(res.data)
      return res
    } catch (error) {
      console.error("Error updating progress:", error)
      return null
    }
  }

  const handleNodeClick = async (nodeId: string) => {
    setSelectedNode(nodeId)
    setShowBottomSheet(true)

    // Mark node as viewed (backend may flip completedAt when the last node lands).
    if (progress && !(progress.viewedNodes || []).includes(nodeId)) {
      const res = await updateProgress("view_node", { nodeId })
      setProgress((prev) => {
        const viewed = res?.data?.viewedNodes ?? [...(prev?.viewedNodes || []), nodeId]
        const next = { ...(prev || {}), viewedNodes, completedAt: res?.data?.completedAt ?? prev?.completedAt ?? null }
        if (next.completedAt && !showCelebration) setShowCelebration(true)
        return next
      })
    }
  }

  const handleNodeLongPress = (nodeId: string) => {
    setSelectedNode(nodeId)
    toast("Long press detected - Quick actions available")
  }

  const handleBookmark = async () => {
    if (!selectedNode) return
    const alreadyBookmarked = (progress?.bookmarks || []).some((b) => b.nodeId === selectedNode)
    try {
      if (alreadyBookmarked) {
        await updateProgress("remove_bookmark", { nodeId: selectedNode })
        toast.success("Bookmark removed")
      } else {
        await updateProgress("add_bookmark", { nodeId: selectedNode })
        toast.success("Bookmark added!")
      }
    } catch (error) {
      toast.error("Failed to update bookmark")
    }
  }

  const handleAddNote = async () => {
    if (!selectedNode) return

    const note = prompt("Enter your note:")
    if (!note) return

    try {
      await updateProgress("add_note", { nodeId: selectedNode, content: note })
      toast.success("Note added!")
    } catch (error) {
      toast.error("Failed to add note")
    }
  }

  const handleDeleteNote = async (noteId: string) => {
    try {
      await updateProgress("delete_note", { noteId })
      toast.success("Note deleted")
    } catch (error) {
      toast.error("Failed to delete note")
    }
  }

  const celebrationData: CompletionData | null = (() => {
    if (!progress?.completedAt || !minicourse) return null
    const nodes = minicourse.mindmap?.nodes || []
    return {
      userId: String(minicourse.id || ''),
      minicourseId: String(minicourse.id || minicourse.uid || id),
      minicourseTitle: minicourse.title || 'Mini-course',
      userName: 'Student',
      userEmail: '',
      completionDate: progress.completedAt,
      timeSpent: progress.totalTimeSpent ?? progress.timeSpent ?? 0,
      conceptsLearned: (progress.viewedNodes || []).length || nodes.length,
      flashcardsIntroduced: (progress.flashcardsStudied || []).length,
      flashcardsMastered: 0,
      certificateId: 'PENDING',
    }
  })()

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#E9FBF1]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#05B34D] border-t-transparent"></div>
      </div>
    )
  }

  if (!id || (!minicourse && !notOwned)) {
    return (
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center px-4">
        <div className="text-center">
          <BookOpen className="w-16 h-16 text-[#9CA3AF] mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[#181F25] mb-2">Mini-course not found</h3>
          <Link href="/browse">
            <Button>Browse Courses</Button>
          </Link>
        </div>
      </div>
    )
  }

  if (notOwned) {
    return (
      <div className="min-h-screen bg-[#E9FBF1] flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow-lg p-8 text-center max-w-md w-full">
          <Lock className="w-12 h-12 text-[#F2B91C] mx-auto mb-4" />
          <h2 className="text-xl font-bold text-[#181F25] mb-2">You don't own this mini-course yet</h2>
          <p className="text-sm text-[#6B7280] mb-6">
            Unlock it to start learning — free mini-courses are granted instantly at checkout.
          </p>
          <div className="flex flex-col gap-3">
            <Button size="lg" onClick={() => router.push(`/checkout/view?id=${id}`)} className="w-full h-14 font-semibold">
              <ShoppingBag className="w-5 h-5 mr-2" />
              Get This Course
            </Button>
            <Button size="lg" variant="outline" onClick={() => router.push(`/minicourse/view?id=${id}`)} className="w-full h-14">
              View Course Details
            </Button>
          </div>
        </div>
      </div>
    )
  }

  if (showCelebration && celebrationData) {
    return (
      <CompletionCelebration
        completionData={celebrationData}
        onViewCertificate={() => router.push('/certificates')}
        onDownloadCertificate={() => router.push('/certificates')}
        onShareCertificate={() => {
          if (typeof navigator !== 'undefined' && navigator.share) {
            navigator.share({ title: 'My Points Certificate', text: `I just completed ${minicourse?.title} on Points!` }).catch(() => {})
          } else {
            toast.success('Find your certificate under My Certificates')
          }
        }}
        onContinue={() => setShowCelebration(false)}
      />
    )
  }

  if (showFlashcards) {
    return (
      <FlashcardStudy
        minicourseId={id}
        nodeId={selectedNode || undefined}
        onReviewed={(flashcardId) => {
          // Record study action on the course progress (best effort).
          updateProgress("study_flashcard", { flashcardId })
        }}
        onClose={() => setShowFlashcards(false)}
      />
    )
  }

  const nodes = minicourse?.mindmap?.nodes || []
  const currentNodeData = selectedNode
    ? nodes.find((n) => n.id === selectedNode)
    : null

  return (
    <div className="flex flex-col h-screen bg-[#E9FBF1]">
      {/* Header */}
      <div className="bg-white shadow-md p-4 z-10">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-[#E9FBF1] rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-[#181F25]" />
          </button>

          <h1 className="text-lg font-bold text-[#181F25] flex-1 mx-4 truncate text-center">
            {minicourse?.title}
          </h1>

          <button
            onClick={() => setMode(mode === "mindmap" ? "normal" : "mindmap")}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all min-h-[44px] ${
              mode === "mindmap"
                ? "bg-[#05B34D] text-white"
                : "bg-white border-2 border-[#05B34D] text-[#05B34D]"
            }`}
          >
            {mode === "mindmap" ? (
              <>
                <Brain className="w-5 h-5" />
                <span className="hidden sm:inline">Mindmap</span>
              </>
            ) : (
              <>
                <BookOpen className="w-5 h-5" />
                <span className="hidden sm:inline">Normal</span>
              </>
            )}
          </button>
        </div>

        {/* Progress Bar */}
        {progress && nodes.length > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-sm text-[#6B7280] mb-2">
              <span>Progress</span>
              <span className="font-semibold">
                {progress.viewedNodes?.length || 0} / {nodes.length} concepts
              </span>
            </div>
            <div className="w-full bg-[#E5E7EB] rounded-full h-3">
              <div
                className="bg-[#05B34D] rounded-full h-3 transition-all duration-300"
                style={{
                  width: `${
                    Math.min(((progress.viewedNodes?.length || 0) / nodes.length) * 100, 100)
                  }%`,
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden relative">
        {mode === "mindmap" ? (
          <InteractiveMindmap
            nodes={nodes}
            minicourseId={id}
            currentNodeId={selectedNode || undefined}
            viewedNodes={progress?.viewedNodes || []}
            bookmarks={(progress?.bookmarks || []).map((b) => String(b.nodeId || ''))}
            onNodeClick={handleNodeClick}
            onNodeLongPress={handleNodeLongPress}
          />
        ) : (
          <div className="h-full overflow-y-auto p-6 max-w-4xl mx-auto bg-white">
            <div className="prose prose-lg max-w-none">
              <h1 className="text-3xl font-bold text-[#181F25] mb-4">{minicourse?.title}</h1>
              <p className="text-lg text-[#6B7280] leading-relaxed mb-6">{minicourse?.description}</p>

              {(minicourse?.keynoteContent?.sections || []).length > 0 ? (
                (minicourse?.keynoteContent?.sections || []).map((section) => (
                  <div key={section.id} className="mb-8">
                    <h2 className={`${(section.level || 1) === 1 ? 'text-2xl' : 'text-xl'} font-bold text-[#181F25] mb-3`}>
                      {section.heading}
                    </h2>
                    {section.content && (
                      <p className="text-[#374151] leading-relaxed whitespace-pre-line">{section.content}</p>
                    )}
                  </div>
                ))
              ) : (
                nodes.map((node, index) => (
                  <div key={node.id} className="mb-8">
                    <h2 className="text-2xl font-bold text-[#181F25] mb-3">
                      {index + 1}. {node.label}
                    </h2>
                    {node.content && (
                      <p className="text-[#374151] leading-relaxed whitespace-pre-line">{node.content}</p>
                    )}
                    <button
                      onClick={() => handleNodeClick(node.id)}
                      className="mt-2 text-sm text-[#05B34D] font-semibold hover:underline"
                    >
                      Mark as viewed →
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Bottom Sheet for Node Details */}
        {showBottomSheet && currentNodeData && (
          <div
            className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-2xl p-6 animate-slide-up z-20 max-h-[60vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Handle bar */}
            <div className="w-12 h-1 bg-[#E5E7EB] rounded-full mx-auto mb-4" />

            <h3 className="text-xl font-bold text-[#181F25] mb-2">{currentNodeData.label}</h3>
            {currentNodeData.content && (
              <p className="text-[#6B7280] mb-4 whitespace-pre-line">{currentNodeData.content}</p>
            )}

            {/* Node notes */}
            {(progress?.notes || []).filter((n) => n.nodeId === selectedNode).length > 0 && (
              <div className="mb-4 space-y-2">
                {(progress?.notes || []).filter((n) => n.nodeId === selectedNode).map((n) => (
                  <div key={String(n.id || n.createdAt)} className="bg-[#E9FBF1] rounded-lg p-3 flex items-start justify-between gap-2">
                    <p className="text-sm text-[#181F25] whitespace-pre-line">{n.content}</p>
                    <button
                      onClick={() => n.id && handleDeleteNote(String(n.id))}
                      className="text-xs text-[#DC2626] font-semibold flex-shrink-0"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mt-4">
              <Button
                onClick={() => {
                  setShowBottomSheet(false)
                  setShowFlashcards(true)
                }}
                className="h-14 text-base font-semibold"
              >
                Study Flashcards
              </Button>
              <Button
                onClick={handleBookmark}
                variant="outline"
                className="h-14 text-base font-semibold"
              >
                <Bookmark className="w-5 h-5 mr-2" />
                {(progress?.bookmarks || []).some((b) => b.nodeId === selectedNode) ? 'Unbookmark' : 'Bookmark'}
              </Button>
            </div>

            <Button
              onClick={handleAddNote}
              variant="outline"
              className="w-full h-14 text-base font-semibold mt-3"
            >
              <FileText className="w-5 h-5 mr-2" />
              Add Note
            </Button>

            <button
              onClick={() => setShowBottomSheet(false)}
              className="w-full mt-4 py-3 text-[#6B7280] font-medium"
            >
              Close
            </button>
          </div>
        )}
      </div>

      {/* Bottom Action Bar */}
      <div className="bg-white border-t-2 border-[#E5E7EB] p-4 shadow-lg safe-area-inset-bottom">
        <Button
          onClick={() => setShowFlashcards(true)}
          className="w-full h-16 text-lg font-bold bg-gradient-to-r from-[#05B34D] to-[#04A043]"
          size="lg"
        >
          Study All Flashcards
        </Button>
      </div>
    </div>
  )
}

export default function LearnViewPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-[#E9FBF1]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#05B34D] border-t-transparent"></div>
      </div>
    }>
      <LearnViewContent />
    </Suspense>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
