// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useRef, useEffect } from "react"
import { X, Eye, RotateCcw, ChevronUp } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Flashcard, QualityRating } from "@/lib/flashcard/types"
import { SpacedRepetitionAlgorithm } from "@/lib/flashcard/spaced-repetition"
import { cn } from '@/lib/utils'

interface FlashcardViewerProps {
  flashcard: Flashcard
  currentIndex: number
  totalCards: number
  onAnswer: (quality: QualityRating) => void
  onSkip: () => void
  onPrevious: () => void
  onNext: () => void
  showHint?: boolean
  onToggleHint?: () => void
  className?: string
}

export function FlashcardViewer({
  flashcard,
  currentIndex,
  totalCards,
  onAnswer,
  onSkip,
  onPrevious,
  onNext,
  showHint = false,
  onToggleHint,
  className
}: FlashcardViewerProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const [isAnimating, setIsAnimating] = useState(false)
  const [startY, setStartY] = useState(0)
  const [currentY, setCurrentY] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const cardRef = useRef<HTMLDivElement>(null)

  // Handle card flip
  const handleFlip = () => {
    if (isAnimating) return
    
    setIsAnimating(true)
    setIsFlipped(!isFlipped)
    
    setTimeout(() => {
      setIsAnimating(false)
    }, 300) // Match animation duration
  }

  // Handle touch gestures for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    setStartY(e.touches[0].clientY)
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    setCurrentY(e.touches[0].clientY)
  }

  const handleTouchEnd = () => {
    if (!isDragging) return
    
    const deltaY = startY - currentY
    const threshold = 50 // Minimum swipe distance

    if (Math.abs(deltaY) > threshold) {
      if (deltaY > 0 && !isFlipped) {
        // Swipe up - flip card
        handleFlip()
      } else if (deltaY < 0 && isFlipped) {
        // Swipe down - flip back
        handleFlip()
      }
    }

    setIsDragging(false)
    setCurrentY(0)
  }

  // Handle click to flip
  const handleCardClick = () => {
    if (!isDragging) {
      handleFlip()
    }
  }

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      switch (e.key) {
        case ' ':
        e.preventDefault()
          handleFlip()
          break
        case '1':
          onAnswer(QualityRating.AGAIN)
          break
        case '2':
          onAnswer(QualityRating.HARD)
          break
        case '3':
          onAnswer(QualityRating.GOOD)
          break
        case '4':
          onAnswer(QualityRating.EASY)
          break
        case 's':
        case 'S':
          onSkip()
          break
        case 'ArrowLeft':
          onPrevious()
          break
        case 'ArrowRight':
          onNext()
          break
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => window.removeEventListener('keydown', handleKeyPress)
  }, [isFlipped, onAnswer, onSkip, onPrevious, onNext])

  const qualityButtons = [
    { quality: QualityRating.AGAIN, label: "Again", color: "bg-red-500 hover:bg-red-600", description: "Complete blackout" },
    { quality: QualityRating.HARD, label: "Hard", color: "bg-orange-500 hover:bg-orange-600", description: "Correct but difficult" },
    { quality: QualityRating.GOOD, label: "Good", color: "bg-green-500 hover:bg-green-600", description: "Correct with slight hesitation" },
    { quality: QualityRating.EASY, label: "Easy", color: "bg-blue-500 hover:bg-blue-600", description: "Perfect response" }
  ]

  return (
    <div className={cn("relative w-full h-full flex flex-col", className)}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-white border-b border-[#E5E7EB]">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onPrevious}
            disabled={currentIndex === 0}
            className="h-[44px]"
          >
            Previous
          </Button>
          <span className="text-sm font-medium text-[#6B7280]">
            Card {currentIndex + 1} of {totalCards}
          </span>
          <Button
            variant="ghost"
            size="sm"
            onClick={onNext}
            disabled={currentIndex === totalCards - 1}
            className="h-[44px]"
          >
            Next
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {flashcard.hint && (
            <Button
              variant="outline"
              size="sm"
              onClick={onToggleHint}
              className={cn(
                "h-[44px]",
                showHint && "bg-[#E9FBF1] border-[#05B34D] text-[#05B34D]"
              )}
            >
              <Eye className="w-4 h-4 mr-2" />
              Hint
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={onSkip}
            className="h-[44px]"
          >
            Skip
          </Button>
        </div>
      </div>

      {/* Flashcard Container */}
      <div className="flex-1 flex items-center justify-center p-4 bg-[#F8FAFC]">
        <div className="w-full max-w-2xl">
          <div
            ref={cardRef}
            className="relative w-full aspect-[3/2] max-h-96 cursor-pointer"
            onClick={handleCardClick}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{ perspective: "1000px" }}
          >
            <div
              className={cn(
                "absolute inset-0 w-full h-full transition-all duration-300",
                "transform-style-preserve-3d"
              )}
              style={{
                transformStyle: "preserve-3d",
                transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)"
              }}
            >
              {/* Front of card - Question */}
              <div
                className={cn(
                  "absolute inset-0 w-full h-full rounded-xl shadow-xl",
                  "bg-white border-2 border-[#E5E7EB]",
                  "flex flex-col items-center justify-center p-8",
                  "backface-hidden"
                )}
                style={{ backfaceVisibility: "hidden" }}
              >
                <div className="text-center">
                  <div className="mb-4 text-sm font-medium text-[#6B7280] uppercase tracking-wide">
                    Question
                  </div>
                  <div className="text-lg md:text-xl font-semibold text-[#181F25] leading-relaxed">
                    {flashcard.question}
                  </div>
                  {!isFlipped && (
                    <div className="mt-6 flex flex-col items-center gap-2">
                      <ChevronUp className="w-6 h-6 text-[#6B7280] animate-bounce" />
                      <span className="text-sm text-[#6B7280]">Tap or swipe up to reveal answer</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Back of card - Answer */}
              <div
                className={cn(
                  "absolute inset-0 w-full h-full rounded-xl shadow-xl",
                  "bg-gradient-to-br from-[#05B34D] to-[#04A043] border-2 border-[#05B34D]",
                  "flex flex-col items-center justify-center p-8 text-white",
                  "backface-hidden"
                )}
                style={{
                  backfaceVisibility: "hidden",
                  transform: "rotateY(180deg)"
                }}
              >
                <div className="text-center">
                  <div className="mb-4 text-sm font-medium uppercase tracking-wide opacity-90">
                    Answer
                  </div>
                  <div className="text-lg md:text-xl font-semibold leading-relaxed">
                    {flashcard.answer}
                  </div>
                  
                  {/* Hint */}
                  {showHint && flashcard.hint && (
                    <div className="mt-6 p-3 bg-white/20 rounded-lg border border-white/30">
                      <div className="text-sm opacity-90">Hint:</div>
                      <div className="text-sm font-medium">{flashcard.hint}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quality Rating Buttons */}
      {isFlipped && (
        <div className="p-4 bg-white border-t border-[#E5E7EB]">
          <div className="max-w-2xl mx-auto">
            <div className="mb-3 text-center">
              <span className="text-sm font-medium text-[#6B7280]">How well did you know this?</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {qualityButtons.map(({ quality, label, color, description }) => (
                <Button
                  key={quality}
                  onClick={() => onAnswer(quality)}
                  className={cn(
                    "h-[60px] flex-col items-center justify-center text-white font-medium",
                    "hover:scale-105 active:scale-95 transition-all",
                    color
                  )}
                >
                  <span className="text-lg font-bold">{label}</span>
                  <span className="text-xs opacity-90 hidden md:block">{description}</span>
                </Button>
              ))}
            </div>
            
            {/* Keyboard shortcuts hint */}
            <div className="mt-4 text-center text-xs text-[#6B7280]">
              Press 1-4 to rate • Space to flip • S to skip • Arrow keys to navigate
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ