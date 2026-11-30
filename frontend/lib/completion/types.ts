// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

export interface CompletionCriteria {
  viewedNodes: number
  totalNodes: number
  flashcardsStudied: number
  timeSpent: number // in minutes
  minimumTimeRequired: number // in minutes
}

export interface CompletionData {
  userId: string
  minicourseId: string
  minicourseTitle: string
  userName: string
  userEmail: string
  completionDate: string
  timeSpent: number
  conceptsLearned: number
  flashcardsIntroduced: number
  flashcardsMastered: number
  certificateId: string
  score?: number
}

export interface CertificateTemplate {
  id: string
  title: string
  description: string
  backgroundColor: string
  textColor: string
  accentColor: string
  logoUrl?: string
  signatureUrl?: string
}

export interface CompletionStats {
  totalCompleted: number
  totalTimeSpent: number
  averageScore: number
  streakDays: number
  certificatesEarned: number
  currentStreak: number
}

/**
 * Check if mini-course completion criteria are met
 */
export function checkCompletionCriteria(criteria: CompletionCriteria): boolean {
  const { viewedNodes, totalNodes, flashcardsStudied, timeSpent, minimumTimeRequired } = criteria
  
  // Must view at least 80% of nodes
  const nodeCompletionRate = viewedNodes / totalNodes
  if (nodeCompletionRate < 0.8) return false
  
  // Must study at least some flashcards if available
  if (flashcardsStudied === 0) return false
  
  // Must spend minimum required time
  if (timeSpent < minimumTimeRequired) return false
  
  return true
}

/**
 * Generate unique certificate ID
 */
export function generateCertificateId(userId: string, minicourseId: string): string {
  const timestamp = Date.now().toString(36)
  const userHash = userId.slice(-8).toUpperCase()
  const courseHash = minicourseId.slice(-8).toUpperCase()
  
  return `CERT-${userHash}-${courseHash}-${timestamp}`
}

/**
 * Calculate completion score based on performance
 */
export function calculateCompletionScore(
  criteria: CompletionCriteria,
  flashcardAccuracy: number
): number {
  const { viewedNodes, totalNodes, timeSpent, minimumTimeRequired } = criteria
  
  // Node completion score (40% weight)
  const nodeScore = (viewedNodes / totalNodes) * 40
  
  // Time efficiency score (20% weight)
  const timeEfficiency = Math.min(timeSpent / minimumTimeRequired, 2)
  const timeScore = Math.min((2 - timeEfficiency + 1) * 20, 20)
  
  // Flashcard accuracy score (40% weight)
  const flashcardScore = flashcardAccuracy * 40
  
  return Math.round(nodeScore + timeScore + flashcardScore)
}

/**
 * Get certificate template based on performance
 */
export function getCertificateTemplate(score: number): CertificateTemplate {
  if (score >= 90) {
    return {
      id: 'excellent',
      title: 'Certificate of Excellence',
      description: 'Outstanding performance and mastery',
      backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      textColor: '#ffffff',
      accentColor: '#ffd700'
    }
  } else if (score >= 75) {
    return {
      id: 'merit',
      title: 'Certificate of Merit',
      description: 'High achievement and understanding',
      backgroundColor: 'linear-gradient(135deg, #05B34D 0%, #04A043 100%)',
      textColor: '#ffffff',
      accentColor: '#F2B91C'
    }
  } else {
    return {
      id: 'completion',
      title: 'Certificate of Completion',
      description: 'Successfully completed the course',
      backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      textColor: '#ffffff',
      accentColor: '#ffffff'
    }
  }
}

/**
 * Format completion data for display
 */
export function formatCompletionData(data: CompletionData): {
  completionDate: string
  timeSpent: string
  conceptsLearned: string
  flashcardStats: string
} {
  return {
    completionDate: new Date(data.completionDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    timeSpent: `${Math.floor(data.timeSpent / 60)}h ${data.timeSpent % 60}m`,
    conceptsLearned: `${data.conceptsLearned} concepts mastered`,
    flashcardStats: `${data.flashcardsIntroduced} introduced, ${data.flashcardsMastered} mastered`
  }
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ