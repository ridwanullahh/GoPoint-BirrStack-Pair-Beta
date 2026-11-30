// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useRef, useState } from "react"
import { Download, Share2, ArrowLeft, Award, Calendar, User } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { CompletionData } from "@/lib/completion/types"
import { getCertificateTemplate } from "@/lib/completion/types"
import { cn } from '@/lib/utils'

interface CertificateViewerProps {
  completionData: CompletionData
  onBack: () => void
  onShare: () => void
  className?: string
}

export function CertificateViewer({
  completionData,
  onBack,
  onShare,
  className
}: CertificateViewerProps) {
  const certificateRef = useRef<HTMLDivElement>(null)
  const [isDownloading, setIsDownloading] = useState(false)
  
  const template = getCertificateTemplate(completionData.score || 0)
  const completionDate = new Date(completionData.completionDate).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })

  // Download certificate as PDF
  const handleDownload = async () => {
    if (!certificateRef.current) return
    
    setIsDownloading(true)
    
    try {
      // For now, we'll use html2canvas or similar library to convert to PDF
      // In production, you'd use a proper PDF generation library
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      
      // This is a simplified implementation
      // In production, use libraries like jspdf, html2canvas, or Puppeteer
      const dataUrl = canvas.toDataURL('image/png')
      
      const link = document.createElement('a')
      link.download = `certificate-${completionData.certificateId}.png`
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error('Error downloading certificate:', error)
    } finally {
      setIsDownloading(false)
    }
  }

  // Share certificate
  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Certificate: ${completionData.minicourseTitle}`,
        text: `I've successfully completed ${completionData.minicourseTitle}!`,
        url: window.location.href
      })
    } else {
      // Fallback to copying link
      navigator.clipboard.writeText(window.location.href)
      onShare()
    }
  }

  return (
    <div className={cn("min-h-screen bg-gray-50 flex flex-col", className)}>
      {/* Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={onBack}
              className="h-[44px]"
            >
              <ArrowLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
            
            <div className="flex items-center gap-3">
              <Button
                onClick={handleShare}
                variant="outline"
                className="h-[44px]"
              >
                <Share2 className="w-4 h-4 mr-2" />
                Share
              </Button>
              
              <Button
                onClick={handleDownload}
                disabled={isDownloading}
                className="h-[44px]"
              >
                <Download className="w-4 h-4 mr-2" />
                {isDownloading ? 'Downloading...' : 'Download PDF'}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Certificate Container */}
      <div className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-4xl">
          {/* Certificate */}
          <div
            ref={certificateRef}
            className="bg-white rounded-lg shadow-2xl overflow-hidden"
            style={{
              background: template.backgroundColor
            }}
          >
            {/* Certificate Header */}
            <div className="p-8 md:p-12">
              {/* Logo and Title */}
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full mb-4 shadow-lg">
                  <Award className="w-10 h-10 text-[#05B34D]" />
                </div>
                
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-2">
                  {template.title}
                </h1>
                
                <p className="text-lg text-white/80 italic">
                  {template.description}
                </p>
              </div>

              {/* Certificate Content */}
              <div className="bg-white/10 backdrop-blur rounded-lg p-6 md:p-8 border border-white/20">
                {/* Recipient */}
                <div className="text-center mb-6">
                  <p className="text-lg text-white/80 mb-2">This is to certify that</p>
                  <h2 className="text-2xl md:text-3xl font-bold text-white">
                    {completionData.userName}
                  </h2>
                  <p className="text-white/60">{completionData.userEmail}</p>
                </div>

                {/* Course Details */}
                <div className="text-center mb-6">
                  <p className="text-lg text-white/80 mb-2">has successfully completed</p>
                  <h3 className="text-xl md:text-2xl font-semibold text-white">
                    {completionData.minicourseTitle}
                  </h3>
                </div>

                {/* Achievement Details */}
                <div className="grid md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-2 mx-auto">
                      <Calendar className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-white font-semibold">{completionDate}</p>
                    <p className="text-white/60 text-sm">Completion Date</p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-2 mx-auto">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-white font-semibold">{completionData.conceptsLearned}</p>
                    <p className="text-white/60 text-sm">Concepts Learned</p>
                  </div>

                  <div className="text-center">
                    <div className="flex items-center justify-center w-12 h-12 bg-white/20 rounded-full mb-2 mx-auto">
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <p className="text-white font-semibold">{completionData.score || 'N/A'}</p>
                    <p className="text-white/60 text-sm">Score</p>
                  </div>
                </div>

                {/* Certificate ID */}
                <div className="text-center">
                  <p className="text-white/60 text-sm">
                    Certificate ID: {completionData.certificateId}
                  </p>
                </div>
              </div>

              {/* Signature Area */}
              <div className="mt-8 pt-6 border-t border-white/20">
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <div className="w-32 h-1 bg-white/40 mb-2"></div>
                    <p className="text-white font-semibold">Points Learning Platform</p>
                    <p className="text-white/60 text-sm">Verified Certificate</p>
                  </div>
                  
                  <div className="text-right">
                    <div className="w-32 h-1 bg-white/40 mb-2 ml-auto"></div>
                    <p className="text-white font-semibold">Authorized Signature</p>
                    <p className="text-white/60 text-sm">Digital Certificate</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="bg-black/10 px-8 py-4 text-center">
              <p className="text-white/60 text-sm">
                بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
              </p>
              <p className="text-white/40 text-xs mt-1">
                This certificate can be verified online at: points.example.com/verify/{completionData.certificateId}
              </p>
            </div>
          </div>

          {/* Certificate Information */}
          <div className="mt-8 p-6 bg-white rounded-lg shadow-md">
            <h3 className="text-lg font-semibold text-[#181F25] mb-4">Certificate Information</h3>
            
            <div className="space-y-3">
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-[#6B7280]">Certificate Type</span>
                <span className="font-medium text-[#181F25]">{template.title}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-[#6B7280]">Completion Date</span>
                <span className="font-medium text-[#181F25]">{completionDate}</span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-[#6B7280]">Time Spent</span>
                <span className="font-medium text-[#181F25]">
                  {Math.floor(completionData.timeSpent / 60)}h {completionData.timeSpent % 60}m
                </span>
              </div>
              
              <div className="flex justify-between py-2 border-b border-gray-100">
                <span className="text-[#6B7280]">Concepts Learned</span>
                <span className="font-medium text-[#181F25]">{completionData.conceptsLearned}</span>
              </div>
              
              <div className="flex justify-between py-2">
                <span className="text-[#6B7280]">Certificate ID</span>
                <span className="font-medium text-[#181F25]">{completionData.certificateId}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ