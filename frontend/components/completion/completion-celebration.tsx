// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect } from "react"
import { CheckCircle, Download, Share2, Award, Clock, Target, BookOpen, Sparkles } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { CompletionData } from "@/lib/completion/types"
import { formatCompletionData } from "@/lib/completion/types"
import { cn } from '@/lib/utils'

interface CompletionCelebrationProps {
  completionData: CompletionData
  onViewCertificate: () => void
  onDownloadCertificate: () => void
  onShareCertificate: () => void
  onContinue: () => void
  className?: string
}

export function CompletionCelebration({
  completionData,
  onViewCertificate,
  onDownloadCertificate,
  onShareCertificate,
  onContinue,
  className
}: CompletionCelebrationProps) {
  const [showConfetti, setShowConfetti] = useState(false)
  const [animateStats, setAnimateStats] = useState(false)

  useEffect(() => {
    // Trigger confetti animation after component mounts
    const timer = setTimeout(() => {
      setShowConfetti(true)
    }, 300)

    // Animate stats after confetti
    const statsTimer = setTimeout(() => {
      setAnimateStats(true)
    }, 1000)

    return () => {
      clearTimeout(timer)
      clearTimeout(statsTimer)
    }
  }, [])

  const formattedData = formatCompletionData(completionData)

  return (
    <div className={cn("min-h-screen bg-gradient-to-br from-[#05B34D] to-[#04A043] flex flex-col", className)}>
      {/* Confetti Animation */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(50)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-bounce"
                style={{
                  left: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${2 + Math.random() * 2}s`
                }}
              >
                <div className="text-4xl">
                  {['🎉', '🎊', '✨', '🌟', '⭐', '🏆', '🎯', '🎓'][Math.floor(Math.random() * 8)]}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <div className="max-w-2xl w-full text-center">
          {/* Success Icon */}
          <div className={cn(
            "mb-8 inline-flex items-center justify-center w-24 h-24 bg-white rounded-full shadow-2xl",
            "transform transition-all duration-700",
            showConfetti ? "scale-110" : "scale-0"
          )}>
            <CheckCircle className="w-16 h-16 text-[#05B34D]" />
          </div>

          {/* Main Message */}
          <div className={cn(
            "mb-8 transition-all duration-700 delay-300",
            showConfetti ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              Mini-Course Complete!
            </h1>
            <p className="text-xl md:text-2xl text-white/90 leading-relaxed">
              Congratulations, {completionData.userName}!
            </p>
            <p className="text-lg text-white/80 mt-2">
              You've successfully completed <span className="font-semibold">{completionData.minicourseTitle}</span>
            </p>
          </div>

          {/* Stats Cards */}
          <div className={cn(
            "grid md:grid-cols-3 gap-4 mb-8 transition-all duration-700 delay-500",
            animateStats ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
              <Clock className="w-8 h-8 text-white mb-3 mx-auto" />
              <div className="text-2xl font-bold text-white mb-1">
                {formattedData.timeSpent}
              </div>
              <div className="text-sm text-white/80">Time Spent</div>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
              <Target className="w-8 h-8 text-white mb-3 mx-auto" />
              <div className="text-2xl font-bold text-white mb-1">
                {completionData.conceptsLearned}
              </div>
              <div className="text-sm text-white/80">Concepts Learned</div>
            </div>

            <div className="bg-white/10 backdrop-blur rounded-xl p-6 border border-white/20">
              <BookOpen className="w-8 h-8 text-white mb-3 mx-auto" />
              <div className="text-2xl font-bold text-white mb-1">
                {formattedData.flashcardStats}
              </div>
              <div className="text-sm text-white/80">Flashcards</div>
            </div>
          </div>

          {/* Score Display */}
          {completionData.score && (
            <div className={cn(
              "mb-8 transition-all duration-700 delay-700",
              animateStats ? "opacity-100 scale-100" : "opacity-0 scale-95"
            )}>
              <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur rounded-full px-6 py-3 border border-white/20">
                <Award className="w-6 h-6 text-yellow-400" />
                <span className="text-lg font-semibold text-white">
                  Score: {completionData.score}/100
                </span>
              </div>
            </div>
          )}

          {/* Certificate Preview */}
          <div className={cn(
            "mb-8 transition-all duration-700 delay-900",
            animateStats ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <div className="bg-white rounded-xl p-6 shadow-2xl border border-white/20">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-5 h-5 text-[#05B34D]" />
                <h3 className="text-lg font-semibold text-[#181F25]">Certificate Earned</h3>
              </div>
              <div className="text-sm text-[#6B7280] mb-4">
                Certificate ID: {completionData.certificateId}
              </div>
              <div className="text-sm text-[#6B7280] mb-4">
                Completed on: {formattedData.completionDate}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className={cn(
            "flex flex-col sm:flex-row gap-4 justify-center transition-all duration-700 delay-1100",
            animateStats ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          )}>
            <Button
              onClick={onViewCertificate}
              className="h-[60px] px-8 bg-white text-[#05B34D] hover:bg-gray-50 font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
            >
              <Award className="w-5 h-5 mr-2" />
              View Certificate
            </Button>

            <Button
              onClick={onDownloadCertificate}
              variant="outline"
              className="h-[60px] px-8 bg-transparent border-2 border-white text-white hover:bg-white hover:text-[#05B34D] font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
            >
              <Download className="w-5 h-5 mr-2" />
              Download PDF
            </Button>

            <Button
              onClick={onShareCertificate}
              variant="outline"
              className="h-[60px] px-8 bg-transparent border-2 border-white text-white hover:bg-white hover:text-[#05B34D] font-semibold text-lg shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
            >
              <Share2 className="w-5 h-5 mr-2" />
              Share
            </Button>
          </div>

          {/* Continue Button */}
          <div className={cn(
            "mt-8 transition-all duration-700 delay-1300",
            animateStats ? "opacity-100" : "opacity-0"
          )}>
            <Button
              onClick={onContinue}
              variant="ghost"
              className="h-[52px] px-8 text-white hover:bg-white/10 font-medium"
            >
              Continue Learning →
            </Button>
          </div>
        </div>
      </div>

      {/* Footer Message */}
      <div className="text-center pb-8">
        <p className="text-white/80 text-sm">
          بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
        </p>
        <p className="text-white/60 text-xs mt-1">
          Points Learning Platform • Certificate of Achievement
        </p>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ