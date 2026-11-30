// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ChevronLeft, X } from 'lucide-react'
import toast from "react-hot-toast"
import { Api, type CourseFlashcard } from "@/src/lib/api-fleet"

interface FlashcardStudyProps {
  minicourseId: string
  nodeId?: string
  onClose: () => void
  onReviewed?: (flashcardId: string) => void
}

// SM-2 spaced-repetition study UI — reviews go through the pair backend
// (POST /api/flashcards/:id/review { quality: 0|1|3|4 }).
export function FlashcardStudy({ minicourseId, nodeId, onClose, onReviewed }: FlashcardStudyProps) {
  const [flashcards, setFlashcards] = useState<CourseFlashcard[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ studied: 0, total: 0 })

  useEffect(() => {
    loadFlashcards()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const cardId = (card: CourseFlashcard) => String(card.id ?? card.conceptId ?? '')

  const loadFlashcards = async () => {
    try {
      const data = await Api.flashcards({ minicourseId, nodeId })
      const cards = data.data || []
      setFlashcards(cards)
      setStats({ studied: 0, total: cards.length })
    } catch (error) {
      console.error("Error loading flashcards:", error)
      toast.error("Failed to load flashcards")
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const handleFlip = () => {
    if (isAnimating) return
    setIsAnimating(true)
    setIsFlipped(!isFlipped)
    setTimeout(() => setIsAnimating(false), 600)
  }

  const handleReview = async (quality: number) => {
    const currentCard = flashcards[currentIndex]
    const id = cardId(currentCard)
    if (!id) return

    try {
      await Api.reviewFlashcard(id, quality)
      onReviewed?.(id)

      // Move to next card
      if (currentIndex < flashcards.length - 1) {
        setCurrentIndex(currentIndex + 1)
        setIsFlipped(false)
        setStats({ ...stats, studied: stats.studied + 1 })
      } else {
        // Session complete
        toast.success("🎉 Flashcard session complete!")
        setTimeout(onClose, 1500)
      }
    } catch (error) {
      console.error("Error reviewing flashcard:", error)
      toast.error("Failed to save review")
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#E9FBF1]">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#05B34D] border-t-transparent"></div>
      </div>
    )
  }

  if (flashcards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#E9FBF1] p-6">
        <div className="bg-white rounded-2xl shadow-md p-8 text-center max-w-md">
          <p className="text-xl font-semibold text-[#181F25] mb-4">No flashcards available</p>
          <p className="text-[#6B7280] mb-6">This concept doesn't have any flashcards yet.</p>
          <Button onClick={onClose} size="lg" className="w-full h-14">
            Back to Learning
          </Button>
        </div>
      </div>
    )
  }

  const currentCard = flashcards[currentIndex]

  return (
    <div className="min-h-screen bg-[#E9FBF1] flex flex-col">
      {/* Header */}
      <div className="bg-white shadow-md p-4 z-10">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#E9FBF1] rounded-lg transition-colors"
          >
            <ChevronLeft className="w-6 h-6 text-[#181F25]" />
          </button>

          <div className="text-center flex-1">
            <p className="text-sm text-[#6B7280]">Flashcard Review</p>
            <p className="text-lg font-bold text-[#181F25]">
              {currentIndex + 1} / {flashcards.length}
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-[#E9FBF1] rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-[#6B7280]" />
          </button>
        </div>

        {/* Progress */}
        <div className="w-full bg-[#E5E7EB] rounded-full h-2">
          <div
            className="bg-[#05B34D] rounded-full h-2 transition-all duration-300"
            style={{ width: `${((currentIndex + 1) / flashcards.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-2xl">
          {/* Card Container */}
          <div
            className="relative w-full min-h-[400px] cursor-pointer perspective-1000"
            onClick={handleFlip}
          >
            <div
              className={`absolute w-full h-full transition-transform duration-600 transform-style-3d ${
                isFlipped ? "rotate-y-180" : ""
              }`}
              style={{ transformStyle: "preserve-3d", transition: "transform 0.6s" }}
            >
              {/* Front - Question */}
              <div
                className="absolute w-full h-full backface-hidden bg-white rounded-3xl shadow-2xl p-8 flex flex-col items-center justify-center"
                style={{ backfaceVisibility: "hidden" }}
              >
                <div className="text-sm font-semibold text-[#05B34D] uppercase tracking-wide mb-4">
                  Question
                </div>
                <p className="text-2xl font-bold text-[#181F25] text-center leading-relaxed mb-6">
                  {currentCard.question}
                </p>
                {currentCard.hint && !isFlipped && (
                  <div className="mt-6 p-4 bg-[#E9FBF1] rounded-xl">
                    <p className="text-sm text-[#05B34D] font-medium">
                      <span className="font-bold">Hint:</span> {currentCard.hint}
                    </p>
                  </div>
                )}
                <div className="mt-8 text-sm text-[#6B7280] font-medium">
                  Tap anywhere to reveal answer
                </div>
              </div>

              {/* Back - Answer */}
              <div
                className="absolute w-full h-full backface-hidden bg-gradient-to-br from-[#05B34D] to-[#04A043] text-white rounded-3xl shadow-2xl p-8 flex flex-col items-center justify-center rotate-y-180"
                style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
              >
                <div className="text-sm font-semibold uppercase tracking-wide mb-4 opacity-90">
                  Answer
                </div>
                <p className="text-2xl font-bold text-center leading-relaxed">
                  {currentCard.answer}
                </p>
              </div>
            </div>
          </div>

          {/* Review Buttons (only show when flipped) */}
          {isFlipped && (
            <div className="mt-8 space-y-3 animate-fade-in">
              <p className="text-center text-sm text-[#6B7280] font-medium mb-4">
                How well did you know this?
              </p>

              <Button
                onClick={() => handleReview(0)}
                className="w-full h-16 bg-[#EF4444] hover:bg-[#DC2626] text-white font-bold text-lg shadow-lg"
              >
                Again
              </Button>

              <Button
                onClick={() => handleReview(1)}
                className="w-full h-16 bg-[#F59E0B] hover:bg-[#D97706] text-white font-bold text-lg shadow-lg"
              >
                Hard
              </Button>

              <Button
                onClick={() => handleReview(3)}
                className="w-full h-16 bg-[#05B34D] hover:bg-[#04A043] text-white font-bold text-lg shadow-lg"
              >
                Good
              </Button>

              <Button
                onClick={() => handleReview(4)}
                className="w-full h-16 bg-[#3B82F6] hover:bg-[#2563EB] text-white font-bold text-lg shadow-lg"
              >
                Easy
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
