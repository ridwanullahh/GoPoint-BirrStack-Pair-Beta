// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

import { Flashcard, FlashcardReview, QualityRating, CardStatus } from './types'

/**
 * SuperMemo SM-2 Spaced Repetition Algorithm Implementation
 * Based on the original SM-2 algorithm for optimal learning intervals
 */

export class SpacedRepetitionAlgorithm {
  // Default parameters for SM-2 algorithm
  private static readonly DEFAULT_EASE_FACTOR = 2.5
  private static readonly MINIMUM_EASE_FACTOR = 1.3
  private static readonly DEFAULT_INTERVAL = 1 // day

  /**
   * Calculate next review parameters based on SM-2 algorithm
   */
  static calculateNextReview(
    currentReview: FlashcardReview | null,
    quality: QualityRating
  ): Omit<FlashcardReview, 'flashcardId' | 'lastReviewed'> {
    if (!currentReview) {
      // New card
      return {
        nextReview: this.calculateNextDate(1), // Review tomorrow
        interval: 1,
        easeFactor: this.DEFAULT_EASE_FACTOR,
        repetitions: 1,
        quality
      }
    }

    const { interval, easeFactor, repetitions } = currentReview

    if (quality < QualityRating.GOOD) {
      // If quality is below GOOD (3), restart repetitions
      return {
        nextReview: this.calculateNextDate(1), // Review tomorrow
        interval: 1,
        easeFactor: Math.max(this.MINIMUM_EASE_FACTOR, easeFactor - 0.2),
        repetitions: 0,
        quality
      }
    }

    let newInterval: number
    let newEaseFactor: number
    let newRepetitions: number

    if (repetitions === 0) {
      // First successful review
      newInterval = 1
      newRepetitions = 1
    } else if (repetitions === 1) {
      // Second successful review
      newInterval = 6
      newRepetitions = 2
    } else {
      // Subsequent reviews
      newInterval = Math.round(interval * easeFactor)
      newRepetitions = repetitions + 1
    }

    // Update ease factor based on quality
    newEaseFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))
    newEaseFactor = Math.max(this.MINIMUM_EASE_FACTOR, newEaseFactor)

    return {
      nextReview: this.calculateNextDate(newInterval),
      interval: newInterval,
      easeFactor: newEaseFactor,
      repetitions: newRepetitions,
      quality
    }
  }

  /**
   * Calculate the next review date based on interval in days
   */
  private static calculateNextDate(intervalDays: number): string {
    const now = new Date()
    const nextReview = new Date(now.getTime() + (intervalDays * 24 * 60 * 60 * 1000))
    return nextReview.toISOString()
  }

  /**
   * Get card status based on review data
   */
  static getCardStatus(review: FlashcardReview | null): CardStatus {
    if (!review) return CardStatus.NEW
    
    const now = new Date()
    const nextReview = new Date(review.nextReview)
    
    if (review.repetitions >= 6 && review.easeFactor >= 2.5) {
      return CardStatus.MASTERED
    }
    
    if (nextReview <= now) {
      return CardStatus.REVIEW
    }
    
    return CardStatus.LEARNING
  }

  /**
   * Check if a card is due for review
   */
  static isCardDue(review: FlashcardReview | null): boolean {
    if (!review) return true // New cards are always due
    
    const now = new Date()
    const nextReview = new Date(review.nextReview)
    
    return nextReview <= now
  }

  /**
   * Calculate retention rate for a set of reviews
   */
  static calculateRetentionRate(reviews: FlashcardReview[]): number {
    if (reviews.length === 0) return 100
    
    const qualitySum = reviews.reduce((sum, review) => sum + (review.quality || 0), 0)
    return Math.round((qualitySum / (reviews.length * 5)) * 100)
  }

  /**
   * Get optimal study order for cards
   * Prioritizes due cards, then new cards, then future cards
   */
  static getStudyOrder(
    flashcards: Flashcard[],
    reviews: Map<string, FlashcardReview>
  ): Flashcard[] {
    return flashcards.sort((a, b) => {
      const reviewA = reviews.get(a.id)
      const reviewB = reviews.get(b.id)
      
      // Priority 1: Due cards
      const isDueA = this.isCardDue(reviewA)
      const isDueB = this.isCardDue(reviewB)
      
      if (isDueA && !isDueB) return -1
      if (!isDueA && isDueB) return 1
      
      // Priority 2: New cards
      if (!reviewA && !reviewB) return 0
      if (!reviewA) return -1
      if (!reviewB) return 1
      
      // Priority 3: Cards due sooner
      const nextReviewA = new Date(reviewA.nextReview)
      const nextReviewB = new Date(reviewB.nextReview)
      
      return nextReviewA.getTime() - nextReviewB.getTime()
    })
  }

  /**
   * Generate quality rating descriptions
   */
  static getQualityDescription(quality: QualityRating): string {
    switch (quality) {
      case QualityRating.AGAIN:
        return "Complete blackout - forgot everything"
      case QualityRating.HARD:
        return "Correct but with significant difficulty"
      case QualityRating.GOOD:
        return "Correct with slight hesitation"
      case QualityRating.EASY:
        return "Perfect response, very easy"
      default:
        return "Unknown quality rating"
    }
  }

  /**
   * Get quality rating color for UI
   */
  static getQualityColor(quality: QualityRating): string {
    switch (quality) {
      case QualityRating.AGAIN:
        return "#DC2626" // Red
      case QualityRating.HARD:
        return "#F97316" // Orange
      case QualityRating.GOOD:
        return "#05B34D" // Green
      case QualityRating.EASY:
        return "#3B82F6" // Blue
      default:
        return "#6B7280" // Gray
    }
  }

  /**
   * Calculate estimated study time for a deck
   */
  static estimateStudyTime(cardCount: number): number {
    // Average 30 seconds per card including review and rating
    return Math.ceil(cardCount * 0.5) // in minutes
  }
}

/**
 * Utility functions for flashcard management
 */
export class FlashcardUtils {
  /**
   * Get flashcard statistics
   */
  static getStats(
    flashcards: Flashcard[],
    reviews: Map<string, FlashcardReview>
  ): {
    total: number
    new: number
    learning: number
    review: number
    mastered: number
    dueToday: number
  } {
    let stats = {
      total: flashcards.length,
      new: 0,
      learning: 0,
      review: 0,
      mastered: 0,
      dueToday: 0
    }

    flashcards.forEach(card => {
      const review = reviews.get(card.id)
      const status = SpacedRepetitionAlgorithm.getCardStatus(review)
      
      switch (status) {
        case CardStatus.NEW:
          stats.new++
          stats.dueToday++
          break
        case CardStatus.LEARNING:
          stats.learning++
          break
        case CardStatus.REVIEW:
          stats.review++
          stats.dueToday++
          break
        case CardStatus.MASTERED:
          stats.mastered++
          break
      }
    })

    return stats
  }

  /**
   * Create a new flashcard deck from concept data
   */
  static createDeck(
    conceptId: string,
    conceptTitle: string,
    questions: Array<{ question: string; answer: string; hint?: string }>
  ): Flashcard[] {
    return questions.map((q, index) => ({
      id: `${conceptId}-card-${index + 1}`,
      conceptId,
      question: q.question,
      answer: q.answer,
      hint: q.hint,
      difficulty: 2 // Default difficulty
    }))
  }

  /**
   * Validate flashcard content
   */
  static validateFlashcard(flashcard: Partial<Flashcard>): { isValid: boolean; errors: string[] } {
    const errors: string[] = []

    if (!flashcard.question || flashcard.question.trim().length === 0) {
      errors.push("Question is required")
    }

    if (!flashcard.answer || flashcard.answer.trim().length === 0) {
      errors.push("Answer is required")
    }

    if (flashcard.question && flashcard.question.length > 500) {
      errors.push("Question must be less than 500 characters")
    }

    if (flashcard.answer && flashcard.answer.length > 1000) {
      errors.push("Answer must be less than 1000 characters")
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ