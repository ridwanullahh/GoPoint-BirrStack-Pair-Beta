// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useEffect, useRef } from "react"
import { Brain, ChevronDown, ChevronUp, ArrowLeft, BookOpen, Target, Clock } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { cn } from '@/lib/utils'

interface ContentSection {
  id: string
  heading: string
  level: number // 1, 2, 3...
  content: string
  images?: string[]
  formulas?: string[]
  lists?: string[]
  examples?: string[]
  children?: ContentSection[]
}

interface NormalModeReaderProps {
  minicourseId: string
  minicourseTitle: string
  content: ContentSection[]
  viewedNodes: string[]
  totalNodes: number
  onSwitchToMindmap: () => void
  onNodeView: (nodeId: string) => void
  className?: string
}

interface TableOfContentsItem {
  id: string
  heading: string
  level: number
  children?: TableOfContentsItem[]
}

export function NormalModeReader({
  minicourseId,
  minicourseTitle,
  content,
  viewedNodes,
  totalNodes,
  onSwitchToMindmap,
  onNodeView,
  className
}: NormalModeReaderProps) {
  const [scrollProgress, setScrollProgress] = useState(0)
  const [isTocExpanded, setIsTocExpanded] = useState(false)
  const [activeSection, setActiveSection] = useState<string>("")
  const contentRef = useRef<HTMLDivElement>(null)
  const sectionRefs = useRef<Map<string, HTMLDivElement>>(new Map())

  // Generate table of contents from content structure
  const generateTableOfContents = (sections: ContentSection[]): TableOfContentsItem[] => {
    return sections.map(section => ({
      id: section.id,
      heading: section.heading,
      level: section.level,
      children: section.children ? generateTableOfContents(section.children) : undefined
    }))
  }

  const tableOfContents = generateTableOfContents(content)

  // Handle scroll events for progress tracking and active section detection
  useEffect(() => {
    const handleScroll = () => {
      if (contentRef.current) {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop
        const scrollHeight = contentRef.current.scrollHeight - window.innerHeight
        const progress = Math.min((scrollTop / scrollHeight) * 100, 100)
        setScrollProgress(progress)

        // Detect active section based on scroll position
        let currentSection = ""
        sectionRefs.current.forEach((element, id) => {
          const rect = element.getBoundingClientRect()
          if (rect.top <= 100 && rect.bottom > 100) {
            currentSection = id
          }
        })
        setActiveSection(currentSection)
      }
    }

    window.addEventListener('scroll', handleScroll)
    handleScroll() // Initial call

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Scroll to specific section
  const scrollToSection = (sectionId: string) => {
    const element = sectionRefs.current.get(sectionId)
    if (element) {
      const offset = 80 // Account for sticky header
      const elementPosition = element.getBoundingClientRect().top + window.pageYOffset
      window.scrollTo({
        top: elementPosition - offset,
        behavior: 'smooth'
      })
      setIsTocExpanded(false)
      onNodeView(sectionId)
    }
  }

  // Render table of contents recursively
  const renderTableOfContents = (items: TableOfContentsItem[], level: number = 0) => {
    return (
      <ul className={cn("space-y-1", level > 0 && "ml-4")}>
        {items.map(item => (
          <li key={item.id}>
            <button
              onClick={() => scrollToSection(item.id)}
              className={cn(
                "w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition-all",
                "hover:bg-[#E9FBF1] hover:text-[#05B34D]",
                activeSection === item.id && "bg-[#05B34D] text-white",
                level === 0 && "font-semibold",
                level === 1 && "text-sm",
                level === 2 && "text-xs"
              )}
            >
              {item.heading}
            </button>
            {item.children && (
              <div className="mt-1">
                {renderTableOfContents(item.children, level + 1)}
              </div>
            )}
          </li>
        ))}
      </ul>
    )
  }

  // Render content sections recursively
  const renderContentSection = (section: ContentSection, depth: number = 0) => {
    const HeadingTag = `h${Math.min(section.level + 1, 6)}` as keyof JSX.IntrinsicElements
    const isViewed = viewedNodes.includes(section.id)

    return (
      <div
        key={section.id}
        ref={el => {
          if (el) sectionRefs.current.set(section.id, el)
        }}
        className={cn(
          "mb-8 scroll-mt-20",
          "animate-fadeIn"
        )}
      >
        {/* Section heading */}
        <HeadingTag className={cn(
          "font-bold mb-4 flex items-center gap-3",
          section.level === 0 && "text-2xl md:text-3xl text-[#181F25]",
          section.level === 1 && "text-xl md:text-2xl text-[#181F25]",
          section.level === 2 && "text-lg md:text-xl text-[#181F25]",
          section.level >= 3 && "text-base md:text-lg text-[#181F25]"
        )}>
          <span className="flex-1">{section.heading}</span>
          {isViewed && (
            <div className="w-6 h-6 bg-[#05B34D] rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          )}
        </HeadingTag>

        {/* Section content */}
        {section.content && (
          <div className="prose prose-lg max-w-none mb-6">
            <p className="text-[#6B7280] leading-relaxed text-base md:text-lg">
              {section.content}
            </p>
          </div>
        )}

        {/* Images */}
        {section.images && section.images.length > 0 && (
          <div className="mb-6">
            <h4 className="font-semibold text-[#181F25] mb-3 flex items-center gap-2">
              <Target className="w-5 h-5" />
              Visual Examples
            </h4>
            <div className="grid md:grid-cols-2 gap-4">
              {section.images.map((image, index) => (
                <div key={index} className="relative group">
                  <img
                    src={image}
                    alt={`${section.heading} - Example ${index + 1}`}
                    className="w-full h-48 md:h-64 object-cover rounded-lg shadow-md"
                  />
                  <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-10 transition-all rounded-lg" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Formulas */}
        {section.formulas && section.formulas.length > 0 && (
          <div className="mb-6">
            <h4 className="font-semibold text-[#181F25] mb-3 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Key Formulas
            </h4>
            <div className="space-y-3">
              {section.formulas.map((formula, index) => (
                <div key={index} className="bg-[#F8FAFC] border border-[#E5E7EB] rounded-lg p-4">
                  <code className="text-sm md:text-base text-[#181F25] font-mono">
                    {formula}
                  </code>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Lists */}
        {section.lists && section.lists.length > 0 && (
          <div className="mb-6">
            <h4 className="font-semibold text-[#181F25] mb-3">Key Points</h4>
            <ul className="space-y-2">
              {section.lists.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-[#05B34D] rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-sm font-bold">{index + 1}</span>
                  </div>
                  <span className="text-[#6B7280] leading-relaxed">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Examples */}
        {section.examples && section.examples.length > 0 && (
          <div className="mb-6">
            <h4 className="font-semibold text-[#181F25] mb-3">Examples</h4>
            <div className="space-y-4">
              {section.examples.map((example, index) => (
                <div key={index} className="bg-[#E9FBF1] border border-[#05B34D]/20 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-[#05B34D] rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm font-bold">E{index + 1}</span>
                    </div>
                    <p className="text-[#181F25] leading-relaxed">{example}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Render nested sections */}
        {section.children && section.children.map(child => renderContentSection(child, depth + 1))}
      </div>
    )
  }

  return (
    <div className={cn("min-h-screen bg-white", className)}>
      {/* Sticky Header */}
      <div className="sticky top-0 z-50 bg-white border-b border-[#E5E7EB] shadow-sm">
        {/* Mode Toggle and Progress */}
        <div className="flex items-center justify-between px-4 py-3">
          <Button
            variant="outline"
            onClick={onSwitchToMindmap}
            className="h-[44px] px-4 flex items-center gap-2 border-2 border-[#05B34D] text-[#05B34D] hover:bg-[#05B34D] hover:text-white"
          >
            <Brain className="w-5 h-5" />
            Switch to Mindmap
          </Button>

          <div className="flex items-center gap-4">
            {/* Progress indicator */}
            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm text-[#6B7280]">Progress</span>
              <div className="w-32 h-2 bg-[#E5E7EB] rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#05B34D] transition-all duration-300"
                  style={{ width: `${scrollProgress}%` }}
                />
              </div>
              <span className="text-sm font-medium text-[#05B34D]">
                {Math.round(scrollProgress)}%
              </span>
            </div>

            {/* Reading stats */}
            <div className="hidden md:flex items-center gap-2 text-sm text-[#6B7280]">
              <Clock className="w-4 h-4" />
              <span>{viewedNodes.length}/{totalNodes} sections</span>
            </div>
          </div>
        </div>

        {/* Mobile Progress Bar */}
        <div className="md:hidden h-1 bg-[#E5E7EB]">
          <div 
            className="h-full bg-[#05B34D] transition-all duration-300"
            style={{ width: `${scrollProgress}%` }}
          />
        </div>
      </div>

      {/* Table of Contents */}
      <div className="sticky top-16 z-40 bg-white border-b border-[#E5E7EB]">
        <div className="px-4 py-3">
          <Button
            variant="outline"
            onClick={() => setIsTocExpanded(!isTocExpanded)}
            className="w-full h-[44px] flex items-center justify-between px-4 border-2 border-[#E5E7EB]"
          >
            <span className="font-medium text-[#181F25]">Table of Contents</span>
            {isTocExpanded ? (
              <ChevronUp className="w-5 h-5" />
            ) : (
              <ChevronDown className="w-5 h-5" />
            )}
          </Button>

          {isTocExpanded && (
            <div className="mt-3 p-4 bg-[#F8FAFC] rounded-lg border border-[#E5E7EB] max-h-64 overflow-y-auto">
              {renderTableOfContents(tableOfContents)}
            </div>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-8" ref={contentRef}>
        {/* Course Title */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-[#181F25] mb-4">
            {minicourseTitle}
          </h1>
          <div className="flex items-center gap-4 text-sm text-[#6B7280]">
            <div className="flex items-center gap-1">
              <BookOpen className="w-4 h-4" />
              <span>{content.length} sections</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>~{Math.ceil(content.length * 5)} min read</span>
            </div>
          </div>
        </div>

        {/* Render all content sections */}
        {content.map(section => renderContentSection(section))}

        {/* Section Navigation */}
        <div className="mt-12 mb-8 p-6 bg-[#E9FBF1] rounded-xl border border-[#05B34D]/20">
          <h3 className="font-semibold text-[#181F25] mb-4">Quick Navigation</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {content.map(section => (
              <Button
                key={section.id}
                variant="outline"
                onClick={() => scrollToSection(section.id)}
                className="h-[44px] justify-start text-left border border-[#E5E7EB] hover:border-[#05B34D] hover:text-[#05B34D]"
              >
                {section.heading}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Floating Action Button for mobile */}
      <div className="md:hidden fixed bottom-6 right-6 z-30">
        <Button
          onClick={onSwitchToMindmap}
          className="w-14 h-14 rounded-full shadow-lg bg-[#05B34D] hover:bg-[#04A043]"
        >
          <Brain className="w-6 h-6" />
        </Button>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ