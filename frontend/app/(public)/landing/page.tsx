// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Brain, Clock, Target, BookOpen, Zap, Award, ArrowRight } from "lucide-react"

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#E9FBF1]">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <div className="w-10 h-10 bg-[#05B34D] rounded-lg flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-xl">P</span>
              </div>
              <span className="ml-3 text-xl font-bold text-[#181F25]">Points</span>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/browse" className="text-[#6B7280] hover:text-[#181F25] font-medium transition-colors">
                Browse Courses
              </Link>
              <Link href="/tracks" className="text-[#6B7280] hover:text-[#181F25] font-medium transition-colors">
                Tracks
              </Link>
              <Link href="/login">
                <Button variant="ghost" size="sm" className="h-[44px]">
                  Login
                </Button>
              </Link>
              <Link href="/register">
                <Button size="sm" className="h-[44px]">Get Started</Button>
              </Link>
            </nav>
            <div className="md:hidden">
              <Link href="/register">
                <Button size="sm" className="h-[44px]">Start</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-12 md:py-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-3xl md:text-5xl lg:text-6xl font-bold text-[#181F25] mb-6 text-balance leading-tight">
            Master Any Topic in Under 1 Hour
          </h1>
          <p className="text-lg md:text-xl text-[#6B7280] mb-8 max-w-2xl mx-auto text-pretty leading-relaxed">
            Revolutionary mindmap-based learning platform designed for higher education students. Achieve 99% retention
            with visual learning, In sha Allah.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/register">
              <Button size="lg" className="w-full sm:w-auto h-[60px] px-8 text-lg font-semibold shadow-md hover:shadow-lg transition-all">
                Start Learning Free
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
            <Link href="/browse">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto h-[60px] px-8 text-lg font-semibold border-2 border-[#05B34D] text-[#05B34D] hover:bg-[#05B34D] hover:text-white transition-all">
                Browse Courses
              </Button>
            </Link>
          </div>

          {/* Hero Image/Animation Placeholder */}
          <div className="bg-white rounded-2xl shadow-xl p-8 max-w-4xl mx-auto border border-[#E5E7EB]">
            <div className="aspect-video bg-gradient-to-br from-[#E9FBF1] to-[#05B34D]/10 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <Brain className="w-24 h-24 text-[#05B34D] mx-auto mb-4" />
                <p className="text-[#6B7280] text-lg font-medium">Interactive Mindmap Demo</p>
                <p className="text-[#6B7280] text-sm mt-2">Visual learning that sticks, In sha Allah</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-12 md:py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-[#181F25] text-center mb-12">Why Choose Points?</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-[#E9FBF1] rounded-xl p-8 text-center shadow-md hover:shadow-lg transition-all">
              <div className="w-16 h-16 bg-[#05B34D] rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                <Brain className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#181F25] mb-3">Visual Learning</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Master complex concepts through interactive mindmaps that make connections visible and memorable.
              </p>
            </div>

            <div className="bg-[#E9FBF1] rounded-xl p-8 text-center shadow-md hover:shadow-lg transition-all">
              <div className="w-16 h-16 bg-[#05B34D] rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#181F25] mb-3">Fast Mastery</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Complete mini-courses in 20-60 minutes. Learn smarter, not longer with our efficient system.
              </p>
            </div>

            <div className="bg-[#E9FBF1] rounded-xl p-8 text-center shadow-md hover:shadow-lg transition-all">
              <div className="w-16 h-16 bg-[#05B34D] rounded-full flex items-center justify-center mx-auto mb-4 shadow-md">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-[#181F25] mb-3">High Retention</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Spaced repetition flashcards and visual learning boost retention to 99%, In sha Allah.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 md:py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-[#181F25] text-center mb-12">Complete Learning System</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all border border-[#E5E7EB]">
              <BookOpen className="w-10 h-10 text-[#05B34D] mb-4" />
              <h3 className="text-xl font-bold text-[#181F25] mb-2">Dual Mode Learning</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Switch between mindmap view and traditional reading mode. Choose what works best for you.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all border border-[#E5E7EB]">
              <Zap className="w-10 h-10 text-[#05B34D] mb-4" />
              <h3 className="text-xl font-bold text-[#181F25] mb-2">Smart Flashcards</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Spaced repetition algorithm schedules reviews at optimal times for maximum retention.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all border border-[#E5E7EB]">
              <Award className="w-10 h-10 text-[#05B34D] mb-4" />
              <h3 className="text-xl font-bold text-[#181F25] mb-2">Track Progress</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Build study streaks, earn certificates, and visualize your learning journey.
              </p>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all border border-[#E5E7EB]">
              <Target className="w-10 h-10 text-[#05B34D] mb-4" />
              <h3 className="text-xl font-bold text-[#181F25] mb-2">Offline Access</h3>
              <p className="text-[#6B7280] leading-relaxed">
                Download courses and study anywhere, anytime. Progress syncs automatically.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-12 md:py-20 px-4 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-[#181F25] mb-6">Simple, Fair Pricing</h2>
          <p className="text-lg text-[#6B7280] mb-12 leading-relaxed">
            Pay only for what you need. Each mini-course is individually priced. Free courses available to get started.
          </p>
          <div className="bg-[#E9FBF1] rounded-2xl p-8 md:p-12 shadow-lg border border-[#E5E7EB]">
            <div className="text-4xl md:text-5xl font-bold text-[#05B34D] mb-4">Pay Per Topic</div>
            <p className="text-xl text-[#181F25] mb-6 font-semibold">₦500 - ₦2,000 per mini-course</p>
            <ul className="text-left max-w-md mx-auto space-y-3 mb-8">
              <li className="flex items-center text-[#181F25]">
                <div className="w-6 h-6 bg-[#05B34D] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                Own forever after purchase
              </li>
              <li className="flex items-center text-[#181F25]">
                <div className="w-6 h-6 bg-[#05B34D] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                Access to all features
              </li>
              <li className="flex items-center text-[#181F25]">
                <div className="w-6 h-6 bg-[#05B34D] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                Free mini-courses available
              </li>
              <li className="flex items-center text-[#181F25]">
                <div className="w-6 h-6 bg-[#05B34D] rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                  <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                Track bundles with discounts
              </li>
            </ul>
            <Link href="/browse">
              <Button size="lg" className="h-[60px] px-8 text-lg font-semibold shadow-md hover:shadow-lg transition-all">
                Browse All Courses
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 md:py-20 px-4">
        <div className="max-w-4xl mx-auto text-center bg-gradient-to-br from-[#05B34D] to-[#04A043] rounded-2xl p-8 md:p-12 text-white shadow-xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Learning?</h2>
          <p className="text-lg mb-8 opacity-90 leading-relaxed">
            Join thousands of students mastering their courses faster, In sha Allah.
          </p>
          <Link href="/register">
            <Button size="lg" variant="secondary" className="bg-white text-[#05B34D] hover:bg-[#F3F4F6] h-[60px] px-8 text-lg font-semibold shadow-md hover:shadow-lg transition-all">
              Get Started Free
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[#181F25] text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center mb-4">
                <div className="w-10 h-10 bg-[#05B34D] rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">P</span>
                </div>
                <span className="ml-3 text-xl font-bold">Points</span>
              </div>
              <p className="text-[#9CA3AF] text-sm leading-relaxed">Master any topic in under 1 hour with mindmap-based learning.</p>
            </div>

            <div>
              <h3 className="font-bold mb-4">Platform</h3>
              <ul className="space-y-2 text-[#9CA3AF]">
                <li>
                  <Link href="/browse" className="hover:text-white transition-colors">
                    Browse Courses
                  </Link>
                </li>
                <li>
                  <Link href="/tracks" className="hover:text-white transition-colors">
                    Tracks
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4">Support</h3>
              <ul className="space-y-2 text-[#9CA3AF]">
                <li>
                  <Link href="/help" className="hover:text-white transition-colors">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="hover:text-white transition-colors">
                    FAQ
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold mb-4">Legal</h3>
              <ul className="space-y-2 text-[#9CA3AF]">
                <li>
                  <Link href="/terms" className="hover:text-white transition-colors">
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-[#374151] pt-8 text-center text-[#9CA3AF] text-sm">
            <p className="mb-2">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
            <p>&copy; {new Date().getFullYear()} Points Learning Platform. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
