// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Search, Filter, Clock, BookOpen } from "lucide-react"
import { formatTime, formatCurrency } from "@/lib/utils"
import { Api, type MiniCourse } from "@/src/lib/api-fleet"

export default function BrowsePage() {
  const [minicourses, setMinicourses] = useState<MiniCourse[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    category: "",
    level: "",
    price: "",
    sort: "newest",
  })

  useEffect(() => {
    fetchMinicourses()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters])

  const fetchMinicourses = async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const data = await Api.minicourses({
        category: filters.category,
        level: filters.level,
        price: filters.price,
        sort: filters.sort,
        search,
      })
      setMinicourses(data.data || [])
    } catch (error) {
      console.error("Failed to fetch mini-courses:", error)
      setLoadError(error instanceof Error ? error.message : "Failed to load mini-courses")
      setMinicourses([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    fetchMinicourses()
  }

  return (
    <div className="min-h-screen bg-[#E9FBF1]">
      {/* Header */}
      <header className="bg-white border-b border-[#E5E7EB] sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link href="/landing" className="flex items-center">
              <div className="w-10 h-10 bg-[#05B34D] rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-xl">P</span>
              </div>
              <span className="ml-3 text-xl font-bold text-[#181F25]">Points</span>
            </Link>
            <Link href="/dashboard">
              <Button size="sm">Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search & Filter Bar */}
        <div className="mb-8">
          <form onSubmit={handleSearch} className="flex gap-3 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#6B7280]" />
              <Input
                type="search"
                placeholder="Search mini-courses..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-12"
              />
            </div>
            <Button type="submit" size="md">
              Search
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => setShowFilters(!showFilters)}>
              <Filter className="w-5 h-5" />
            </Button>
          </form>

          {/* Filters Panel */}
          {showFilters && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-4 animate-slideDown">
              <div className="grid md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-[#181F25] mb-2">Sort By</label>
                  <select
                    value={filters.sort}
                    onChange={(e) => setFilters({ ...filters, sort: e.target.value })}
                    className="w-full h-[44px] px-3 border-2 border-[#E5E7EB] rounded-lg"
                  >
                    <option value="newest">Newest</option>
                    <option value="name">Name (A-Z)</option>
                    <option value="price-low">Price (Low-High)</option>
                    <option value="price-high">Price (High-Low)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#181F25] mb-2">Price</label>
                  <select
                    value={filters.price}
                    onChange={(e) => setFilters({ ...filters, price: e.target.value })}
                    className="w-full h-[44px] px-3 border-2 border-[#E5E7EB] rounded-lg"
                  >
                    <option value="">All</option>
                    <option value="free">Free</option>
                    <option value="paid">Paid</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#181F25] mb-2">Level</label>
                  <select
                    value={filters.level}
                    onChange={(e) => setFilters({ ...filters, level: e.target.value })}
                    className="w-full h-[44px] px-3 border-2 border-[#E5E7EB] rounded-lg"
                  >
                    <option value="">All Levels</option>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                  </select>
                </div>

                <div className="flex items-end">
                  <Button
                    variant="outline"
                    className="w-full bg-transparent"
                    onClick={() => setFilters({ category: "", level: "", price: "", sort: "newest" })}
                  >
                    Clear Filters
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#181F25]">
            {loading ? "Loading..." : `${minicourses.length} Mini-Courses`}
          </h1>
        </div>

        {loadError && (
          <div className="bg-white border-2 border-[#DC2626]/20 rounded-lg p-6 mb-6 text-center">
            <p className="text-[#DC2626] font-semibold mb-2">Failed to load mini-courses</p>
            <p className="text-[#6B7280] text-sm mb-4">{loadError}</p>
            <Button onClick={fetchMinicourses} variant="outline">Try Again</Button>
          </div>
        )}

        {/* Mini-Courses Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
                <div className="h-32 bg-[#E5E7EB] rounded-lg mb-4" />
                <div className="h-6 bg-[#E5E7EB] rounded mb-2" />
                <div className="h-4 bg-[#E5E7EB] rounded mb-4" />
                <div className="flex justify-between">
                  <div className="h-4 w-16 bg-[#E5E7EB] rounded" />
                  <div className="h-4 w-20 bg-[#E5E7EB] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : minicourses.length === 0 && !loadError ? (
          <div className="text-center py-12">
            <BookOpen className="w-16 h-16 text-[#9CA3AF] mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-[#181F25] mb-2">No mini-courses found</h3>
            <p className="text-[#6B7280]">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {minicourses.map((mc) => (
              <Link key={mc.id || mc.uid} href={`/minicourse/view?id=${mc.uid || mc.id}`}>
                <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-all active:scale-[0.98] overflow-hidden h-full">
                  {/* Cover Image */}
                  <div className="h-40 bg-gradient-to-br from-[#E9FBF1] to-[#05B34D]/20 flex items-center justify-center">
                    {mc.coverImage ? (
                      <img
                        src={mc.coverImage || "/placeholder.svg"}
                        alt={mc.title || "Mini-course"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <BookOpen className="w-12 h-12 text-[#05B34D]" />
                    )}
                  </div>

                  <div className="p-6">
                    {/* Price Badge */}
                    <div className="mb-3">
                      {mc.price === 0 ? (
                        <span className="inline-block bg-[#05B34D] text-white text-xs font-semibold px-3 py-1 rounded-full">
                          FREE
                        </span>
                      ) : (
                        <span className="inline-block bg-[#F2B91C] text-white text-xs font-semibold px-3 py-1 rounded-full">
                          {formatCurrency(mc.price || 0)}
                        </span>
                      )}
                      <span className="ml-2 text-xs text-[#6B7280] capitalize">{mc.difficulty}</span>
                    </div>

                    {/* Title */}
                    <h3 className="text-lg font-bold text-[#181F25] mb-2 line-clamp-2">{mc.title}</h3>

                    {/* Description */}
                    <p className="text-sm text-[#6B7280] mb-4 line-clamp-2">{mc.description}</p>

                    {/* Meta */}
                    <div className="flex items-center justify-between text-sm text-[#6B7280]">
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {formatTime(mc.duration || 0)}
                      </div>
                      <div className="text-[#05B34D] font-semibold">View Details →</div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
