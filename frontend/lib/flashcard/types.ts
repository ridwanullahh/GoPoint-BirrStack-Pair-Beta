// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

export interface Flashcard {
  id: string
  conceptId: string
  question: string
  answer: string
  hint?: string
  difficulty?: number // 0-5 scale
  tags?: string[]
}

export interface FlashcardReview {
  flashcardId: string
  nextReview: string // ISO date
  interval: number // days
  easeFactor: number
  repetitions: number
  lastReviewed?: string
  quality?: number // 0-5 quality rating
}

export interface FlashcardDeck {
  id: string
  title: string
  description?: string
  flashcards: Flashcard[]
  reviews: FlashcardReview[]
  createdAt: string
  lastStudied?: string
}

export interface StudySession {
  id: string
  deckId: string
  startTime: string
  endTime?: string
  cardsStudied: number
  correctAnswers: number
  totalCards: number
  averageQuality: number
}

export interface FlashcardStats {
  totalCards: number
  newCards: number
  reviewCards: number
  masteredCards: number
  dueToday: number
  averageRetention: number
  streakDays: number
}

// Quality ratings for spaced repetition
export enum QualityRating {
  AGAIN = 0,    // Complete blackout
  HARD = 3,     // Correct response after hesitation
  GOOD = 4,     // Correct response with slight hesitation
  EASY = 5      // Perfect response
}

// Card statuses
export enum CardStatus {
  NEW = 'new',
  LEARNING = 'learning',
  REVIEW = 'review',
  MASTERED = 'mastered'
}