// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect } from "react"
import { Play, Clock, Target, Award, BookOpen, Filter, RotateCcw } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { Flashcard, FlashcardDeck, FlashcardStats, StudySession } from "@/lib/flashcard/types"
import { SpacedRepetitionAlgorithm, FlashcardUtils } from "@/lib/flashcard/spaced-repetition"
import { FlashcardViewer } from "./flashcard-viewer"
import { cn } from '@/lib/utils'

interface FlashcardDeckViewerProps {
  deck: FlashcardDeck
  onBack: () => void
  onStudyComplete: (session: StudySession) => void
  className?: string
}

export function FlashcardDeckViewer({
  deck,
  onBack,
  onStudyComplete,
  className
}: FlashcardDeckViewerProps) {
  const [isStudying, setIsStudying] = useState(false)
  const [currentCardIndex, setCurrentCardIndex] = useState(0)
  const [studySession, setStudySession] = useState<Partial<StudySession> | null>(null)
  const [showHint, setShowHint] = useState(false)
  const [filter, setFilter] = useState<'all' | 'new' | 'due' | 'mastered'>('all')

  // Create reviews map for easier lookup
  const reviewsMap = new Map(
    deck.reviews.map(review => [review.flashcardId, review])
  )

  // Get filtered cards based on filter
  const getFilteredCards = () => {
    const allCards = deck.flashcards
    
    switch (filter) {
      case 'new':
        return allCards.filter(card => !reviewsMap.has(card.id))
      case 'due':
        return allCards.filter(card => SpacedRepetitionAlgorithm.isCardDue(reviewsMap.get(card.id)))
      case 'mastered':
        return allCards.filter(card => {
          const review = reviewsMap.get(card.id)
          return review && SpacedRepetitionAlgorithm.getCardStatus(review) === 'mastered'
        })
      default:
        return allCards
    }
  }

  const filteredCards = getFilteredCards()
  const stats = FlashcardUtils.getStats(deck.flashcards, reviewsMap)

  // Start study session
  const startStudySession = () => {
    const studyCards = SpacedRepetitionAlgorithm.getStudyOrder(filteredCards, reviewsMap)
    
    setStudySession({
      id: `session-${Date.now()}`,
      deckId: deck.id,
      startTime: new Date().toISOString(),
      cardsStudied: 0,
      correctAnswers: 0,
      totalCards: studyCards.length,
      averageQuality: 0
    })
    
    setCurrentCardIndex(0)
    setIsStudying(true)
  }

  // Handle card answer
  const handleCardAnswer = (quality: number) => {
    if (!studySession || currentCardIndex >= filteredCards.length) return

    const currentCard = filteredCards[currentCardIndex]
    const currentReview = reviewsMap.get(currentCard.id)
    
    // Calculate next review parameters
    const nextReview = SpacedRepetitionAlgorithm.calculateNextReview(currentReview, quality)
    
    // Update session statistics
    const updatedSession = {
      ...studySession,
      cardsStudied: studySession.cardsStudied + 1,
      correctAnswers: studySession.correctAnswers + (quality >= 3 ? 1 : 0),
      averageQuality: ((studySession.averageQuality * studySession.cardsStudied) + quality) / (studySession.cardsStudied + 1)
    }
    
    setStudySession(updatedSession)
    
    // Move to next card or complete session
    if (currentCardIndex < filteredCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
      setShowHint(false)
    } else {
      // Complete study session
      const completedSession: StudySession = {
        ...updatedSession,
        endTime: new Date().toISOString()
      }
      
      onStudyComplete(completedSession)
      setIsStudying(false)
      setStudySession(null)
    }
  }

  // Handle navigation
  const handlePrevious = () => {
    if (currentCardIndex > 0) {
      setCurrentCardIndex(currentCardIndex - 1)
      setShowHint(false)
    }
  }

  const handleNext = () => {
    if (currentCardIndex < filteredCards.length - 1) {
      setCurrentCardIndex(currentCardIndex + 1)
      setShowHint(false)
    }
  }

  const handleSkip = () => {
    handleCardAnswer(2) // Skip counts as "Hard" rating
  }

  const handleToggleHint = () => {
    setShowHint(!showHint)
  }

  // Exit study session
  const exitStudySession = () => {
    if (studySession) {
      const completedSession: StudySession = {
        ...studySession,
        endTime: new Date().toISOString()
      }
      onStudyComplete(completedSession)
    }
    
    setIsStudying(false)
    setStudySession(null)
    setCurrentCardIndex(0)
    setShowHint(false)
  }

  // If studying, show the flashcard viewer
  if (isStudying && filteredCards.length > 0) {
    return (
      <div className="h-full flex flex-col bg-white">
        <FlashcardViewer
          flashcard={filteredCards[currentCardIndex]}
          currentIndex={currentCardIndex}
          totalCards={filteredCards.length}
          onAnswer={handleCardAnswer}
          onSkip={handleSkip}
          onPrevious={handlePrevious}
          onNext={handleNext}
          showHint={showHint}
          onToggleHint={handleToggleHint}
        />
        
        {/* Exit session button */}
        <div className="p-4 bg-white border-t border-[#E5E7EB]">
          <Button
            variant="outline"
            onClick={exitStudySession}
            className="w-full h-[44px]"
          >
            Exit Study Session
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Header */}
      <div className="bg-white border-b border-[#E5E7EB] sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                onClick={onBack}
                className="h-[44px]"
              >
                ← Back
              </Button>
              <div>
                <h1 className="text-xl font-bold text-[#181F25]">{deck.title}</h1>
                {deck.description && (
                  <p className="text-sm text-[#6B7280]">{deck.description}</p>
                )}
              </div>
            </div>
            
            <Button
              variant="outline"
              onClick={() => setFilter(filter === 'all' ? 'due' : 'all')}
              className="h-[44px]"
            >
              <Filter className="w-4 h-4 mr-2" />
              {filter === 'all' ? 'Due Cards' : 'All Cards'}
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white rounded-xl p-6 shadow-md border border-[#E5E7EB]">
            <div className="flex items-center justify-between mb-2">
              <BookOpen className="w-8 h-8 text-[#05B34D]" />
              <span className="text-2xl font-bold text-[#181F25]">{stats.total}</span>
            </div>
            <div className="text-sm text-[#6B7280]">Total Cards</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border border-[#E5E7EB]">
            <div className="flex items-center justify-between mb-2">
              <Target className="w-8 h-8 text-[#3B82F6]" />
              <span className="text-2xl font-bold text-[#181F25]">{stats.new}</span>
            </div>
            <div className="text-sm text-[#6B7280]">New Cards</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border border-[#E5E7EB]">
            <div className="flex items-center justify-between mb-2">
              <Clock className="w-8 h-8 text-[#F97316]" />
              <span className="text-2xl font-bold text-[#181F25]">{stats.dueToday}</span>
            </div>
            <div className="text-sm text-[#6B7280]">Due Today</div>
          </div>

          <div className="bg-white rounded-xl p-6 shadow-md border border-[#E5E7EB]">
            <div className="flex items-center justify-between mb-2">
              <Award className="w-8 h-8 text-[#05B34D]" />
              <span className="text-2xl font-bold text-[#181F25]">{stats.mastered}</span>
            </div>
            <div className="text-sm text-[#6B7280]">Mastered</div>
          </div>
        </div>

        {/* Study Options */}
        <div className="bg-white rounded-xl p-6 shadow-md border border-[#E5E7EB] mb-8">
          <h2 className="text-lg font-semibold text-[#181F25] mb-4">Study Options</h2>
          
          <div className="space-y-4">
            {/* Study Due Cards */}
            {stats.dueToday > 0 && (
              <div className="flex items-center justify-between p-4 bg-[#E9FBF1] rounded-lg border border-[#05B34D]/20">
                <div>
                  <div className="font-medium text-[#181F25]">Study Due Cards</div>
                  <div className="text-sm text-[#6B7280]">
                    {stats.dueToday} cards ready for review
                  </div>
                </div>
                <Button
                  onClick={() => { setFilter('due'); startStudySession(); }}
                  className="h-[52px] px-6 bg-[#05B34D] hover:bg-[#04A043]"
                  disabled={filteredCards.length === 0}
                >
                  <Play className="w-5 h-5 mr-2" />
                  Study Now
                </Button>
              </div>
            )}

            {/* Study New Cards */}
            {stats.new > 0 && (
              <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div>
                  <div className="font-medium text-[#181F25]">Learn New Cards</div>
                  <div className="text-sm text-[#6B7280]">
                    {stats.new} new cards to learn
                  </div>
                </div>
                <Button
                  onClick={() => { setFilter('new'); startStudySession(); }}
                  className="h-[52px] px-6 bg-blue-500 hover:bg-blue-600 text-white"
                  disabled={filteredCards.length === 0}
                >
                  <Play className="w-5 h-5 mr-2" />
                  Start Learning
                </Button>
              </div>
            )}

            {/* Study All Cards */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
              <div>
                <div className="font-medium text-[#181F25]">Study All Cards</div>
                <div className="text-sm text-[#6B7280]">
                  {filteredCards.length} cards total
                </div>
              </div>
              <Button
                onClick={() => { setFilter('all'); startStudySession(); }}
                className="h-[52px] px-6"
                variant="outline"
                disabled={filteredCards.length === 0}
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Review All
              </Button>
            </div>
          </div>

          {/* Study time estimate */}
          {filteredCards.length > 0 && (
            <div className="mt-4 p-3 bg-[#F8FAFC] rounded-lg border border-[#E5E7EB]">
              <div className="text-sm text-[#6B7280]">
                Estimated study time: {SpacedRepetitionAlgorithm.estimateStudyTime(filteredCards.length)} minutes
              </div>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        {deck.lastStudied && (
          <div className="bg-white rounded-xl p-6 shadow-md border border-[#E5E7EB]">
            <h2 className="text-lg font-semibold text-[#181F25] mb-4">Recent Activity</h2>
            <div className="text-sm text-[#6B7280]">
              Last studied: {new Date(deck.lastStudied).toLocaleDateString()}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ