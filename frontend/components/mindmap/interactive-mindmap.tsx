// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { ZoomIn, ZoomOut, Home, ChevronLeft, Bookmark, Note, Layers } from 'lucide-react'
import { Button } from "@/components/ui/button"
import type { MindmapNode } from "@/src/lib/api-fleet"

interface InteractiveMindmapProps {
  nodes: MindmapNode[]
  minicourseId: string
  currentNodeId?: string
  onNodeClick: (nodeId: string) => void
  onNodeLongPress: (nodeId: string) => void
  onNodeDoubleClick?: (nodeId: string) => void
  mode?: "primary" | "keynote"
  breadcrumb?: string[]
  viewedNodes?: string[]
  bookmarks?: string[]
}

export function InteractiveMindmap({
  nodes,
  minicourseId,
  currentNodeId,
  onNodeClick,
  onNodeLongPress,
  onNodeDoubleClick,
  mode = "primary",
  breadcrumb = [],
  viewedNodes = [],
  bookmarks = [],
}: InteractiveMindmapProps) {
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null)
  const [lastTap, setLastTap] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  // Pan gesture handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      setIsDragging(true)
      setDragStart({ 
        x: e.touches[0].clientX - position.x, 
        y: e.touches[0].clientY - position.y 
      })
    }
  }, [position])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (isDragging && e.touches.length === 1) {
      e.preventDefault() // Prevent scrolling while dragging
      setPosition({
        x: e.touches[0].clientX - dragStart.x,
        y: e.touches[0].clientY - dragStart.y,
      })
    }
  }, [isDragging, dragStart])

  const handleTouchEnd = useCallback(() => {
    setIsDragging(false)
  }, [])

  // Mouse handlers for desktop
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (e.target === containerRef.current || (e.target as HTMLElement).closest('svg')) {
      setIsDragging(true)
      setDragStart({ 
        x: e.clientX - position.x, 
        y: e.clientY - position.y 
      })
    }
  }, [position])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging) {
      e.preventDefault()
      setPosition({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      })
    }
  }, [isDragging, dragStart])

  const handleMouseUp = useCallback(() => {
    setIsDragging(false)
  }, [])

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.25, 3))
  }, [])

  const handleZoomOut = useCallback(() => {
    setScale((prev) => Math.max(prev - 0.25, 0.5))
  }, [])

  const handleResetZoom = useCallback(() => {
    setScale(1)
    setPosition({ x: 0, y: 0 })
  }, [])

  // Node interaction handlers
  const handleNodeTouchStart = useCallback((nodeId: string, e: React.TouchEvent) => {
    e.stopPropagation() // Prevent triggering pan gesture
    
    const timer = setTimeout(() => {
      onNodeLongPress(nodeId)
    }, 500) // 500ms for long press
    setLongPressTimer(timer)
  }, [onNodeLongPress])

  const handleNodeTouchEnd = useCallback((nodeId: string, e: React.TouchEvent) => {
    e.stopPropagation()
    
    const currentTime = new Date().getTime()
    const tapLength = currentTime - lastTap
    const isDoubleTap = tapLength < 300 && tapLength > 0

    if (longPressTimer) {
      clearTimeout(longPressTimer)
      setLongPressTimer(null)
      
      if (isDoubleTap && onNodeDoubleClick) {
        onNodeDoubleClick(nodeId)
      } else {
        onNodeClick(nodeId)
      }
    }
    
    setLastTap(currentTime)
  }, [longPressTimer, lastTap, onNodeClick, onNodeDoubleClick])

  // Mouse handlers for desktop nodes
  const handleNodeClick = useCallback((nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    onNodeClick(nodeId)
  }, [onNodeClick])

  const handleNodeDoubleClick = useCallback((nodeId: string, e: React.MouseEvent) => {
    e.stopPropagation()
    if (onNodeDoubleClick) {
      onNodeDoubleClick(nodeId)
    }
  }, [onNodeDoubleClick])

  // Calculate node positions with better spacing for mobile
  const getNodePosition = useCallback((index: number, total: number) => {
    if (mode === "primary") {
      // Circular layout for primary mindmap
      const radius = Math.min(300, window.innerWidth * 0.35) // Responsive radius
      const angle = (index / total) * 2 * Math.PI - Math.PI / 2
      return {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
      }
    } else {
      // Hierarchical layout for keynote mindmap
      const level = Math.floor(index / 4)
      const posInLevel = index % 4
      const xSpacing = 180
      const ySpacing = 120
      return {
        x: posInLevel * xSpacing - (xSpacing * 1.5),
        y: level * ySpacing - 100,
      }
    }
  }, [mode])

  // Get node color based on status
  const getNodeColor = useCallback((nodeId: string) => {
    const isViewed = viewedNodes.includes(nodeId)
    const isCurrent = nodeId === currentNodeId
    const isBookmarked = bookmarks.includes(nodeId)
    
    if (isCurrent) return "#3B82F6" // Blue for current
    if (isViewed) return "#05B34D" // Green for viewed
    return "#9CA3AF" // Grey for unviewed
  }, [currentNodeId, viewedNodes, bookmarks])

  return (
    <div className="relative w-full h-full bg-[#E9FBF1] overflow-hidden touch-none" ref={containerRef}>
      {/* Breadcrumb */}
      {breadcrumb.length > 0 && (
        <div className="absolute top-4 left-4 right-4 z-20 bg-white rounded-xl shadow-lg p-4 flex items-center gap-2 text-sm border border-[#E5E7EB]">
          <ChevronLeft className="w-4 h-4 text-[#6B7280]" />
          {breadcrumb.map((crumb, i) => (
            <span key={i} className="text-[#6B7280]">
              {crumb}
              {i < breadcrumb.length - 1 && <span className="mx-2">›</span>}
            </span>
          ))}
        </div>
      )}

      {/* Mindmap Canvas */}
      <div
        className="absolute inset-0"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        style={{ cursor: isDragging ? "grabbing" : "grab" }}
      >
        <svg
          className="w-full h-full select-none"
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: "center",
            transition: isDragging ? "none" : "transform 0.2s ease-out",
          }}
        >
          {/* Connection Lines */}
          {nodes.map((node, i) => {
            const pos = getNodePosition(i, nodes.length)
            return node.children?.map((childId) => {
              const childIndex = nodes.findIndex((n) => n.id === childId)
              if (childIndex === -1) return null
              const childPos = getNodePosition(childIndex, nodes.length)
              return (
                <line
                  key={`${node.id}-${childId}`}
                  x1={pos.x}
                  y1={pos.y}
                  x2={childPos.x}
                  y2={childPos.y}
                  stroke="#D1D5DB"
                  strokeWidth="2"
                  className="transition-all duration-200"
                />
              )
            })
          })}

          {/* Nodes */}
          {nodes.map((node, i) => {
            const pos = getNodePosition(i, nodes.length)
            const nodeColor = getNodeColor(node.id)
            const isViewed = viewedNodes.includes(node.id)
            const isCurrent = node.id === currentNodeId
            const isBookmarked = bookmarks.includes(node.id)

            return (
              <g
                key={node.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                onTouchStart={(e) => handleNodeTouchStart(node.id, e)}
                onTouchEnd={(e) => handleNodeTouchEnd(node.id, e)}
                onClick={(e) => handleNodeClick(node.id, e)}
                onDoubleClick={(e) => handleNodeDoubleClick(node.id, e)}
                style={{ cursor: "pointer" }}
                className="touch-manipulation"
              >
                {/* Node shadow */}
                <circle
                  r="52"
                  fill="black"
                  fillOpacity="0.1"
                  transform="translate(2, 2)"
                />
                
                {/* Main node circle */}
                <circle
                  r="50"
                  fill={nodeColor}
                  className="transition-all duration-200 hover:opacity-80"
                  stroke="white"
                  strokeWidth="3"
                />
                
                {/* Completion indicator */}
                {isViewed && (
                  <>
                    <circle
                      r="20"
                      fill="white"
                      opacity="0.9"
                    />
                    <text x="0" y="5" textAnchor="middle" fill={nodeColor} fontSize="16" fontWeight="bold">
                      ✓
                    </text>
                  </>
                )}
                
                {/* Bookmark indicator */}
                {isBookmarked && (
                  <g transform="translate(35, -35)">
                    <circle r="12" fill="#F2B91C" stroke="white" strokeWidth="2"/>
                    <Bookmark x="0" y="0" width="16" height="16" fill="white" transform="translate(-8, -8)"/>
                  </g>
                )}
                
                {/* Node label */}
                <text
                  x="0"
                  y={isViewed ? "30" : "5"}
                  textAnchor="middle"
                  fill="white"
                  fontSize="14"
                  fontWeight="600"
                  pointerEvents="none"
                  className="select-none"
                >
                  {node.label.length > 12 ? node.label.substring(0, 12) + "..." : node.label}
                </text>
                
                {/* Progress indicator for current node */}
                {isCurrent && (
                  <circle
                    r="54"
                    fill="none"
                    stroke={nodeColor}
                    strokeWidth="2"
                    strokeDasharray="4 4"
                    className="animate-spin"
                    style={{ transformOrigin: "center", animationDuration: "8s" }}
                  />
                )}
              </g>
            )
          })}
        </svg>
      </div>

      {/* Zoom Controls - positioned for easy thumb access */}
      <div className="absolute bottom-24 right-4 z-20 flex flex-col gap-3">
        <Button 
          size="icon" 
          variant="outline" 
          onClick={handleZoomIn} 
          className="w-[52px] h-[52px] bg-white shadow-lg border-2 border-[#E5E7EB] hover:border-[#05B34D] transition-all"
        >
          <ZoomIn className="w-6 h-6" />
        </Button>
        <Button 
          size="icon" 
          variant="outline" 
          onClick={handleZoomOut} 
          className="w-[52px] h-[52px] bg-white shadow-lg border-2 border-[#E5E7EB] hover:border-[#05B34D] transition-all"
        >
          <ZoomOut className="w-6 h-6" />
        </Button>
        <Button 
          size="icon" 
          variant="outline" 
          onClick={handleResetZoom} 
          className="w-[52px] h-[52px] bg-white shadow-lg border-2 border-[#E5E7EB] hover:border-[#05B34D] transition-all"
        >
          <Home className="w-6 h-6" />
        </Button>
      </div>

      {/* Mode Toggle */}
      <div className="absolute top-20 right-4 z-20">
        <Button 
          variant="outline" 
          size="sm"
          className="bg-white shadow-lg border-2 border-[#E5E7EB] px-4 py-2 h-[44px]"
        >
          <Layers className="w-4 h-4 mr-2" />
          {mode === "primary" ? "🧠 Mindmap" : "📄 Normal"}
        </Button>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ
