// بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ

"use client"

import { useState, useRef, useCallback, useEffect } from "react"
import { ChevronLeft, ChevronRight, BookOpen, Target, Clock, ArrowLeft } from 'lucide-react'
import { Button } from "@/components/ui/button"
import { cn } from '@/lib/utils'

interface KeynoteContent {
  id: string
  heading: string
  level: number // 1, 2, 3...
  content: string
  images?: string[]
  formulas?: string[]
  children?: KeynoteContent[]
}

interface KeynoteMindmapProps {
  minicourseId: string
  minicourseTitle: string
  rootNode: KeynoteContent
  currentNode?: KeynoteContent
  viewedNodes: string[]
  totalNodes: number
  onNodeClick: (node: KeynoteContent) => void
  onNodeDoubleClick: (node: KeynoteContent) => void
  onBackToPrimary: () => void
  onBreadcrumbClick: (node: KeynoteContent) => void
  className?: string
}

interface BreadcrumbItem {
  node: KeynoteContent
  label: string
}

export function KeynoteMindmap({
  minicourseId,
  minicourseTitle,
  rootNode,
  currentNode,
  viewedNodes,
  totalNodes,
  onNodeClick,
  onNodeDoubleClick,
  onBackToPrimary,
  onBreadcrumbClick,
  className
}: KeynoteMindmapProps) {
  const [scale, setScale] = useState(1)
  const [position, setPosition] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set())
  const [breadcrumb, setBreadcrumb] = useState<BreadcrumbItem[]>([
    { node: rootNode, label: minicourseTitle }
  ])
  const [currentLevel, setCurrentLevel] = useState<KeynoteContent>(rootNode)
  const [lastTap, setLastTap] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)

  // Update breadcrumb when current level changes
  useEffect(() => {
    if (currentNode && currentNode.id !== rootNode.id) {
      const newBreadcrumb = [...breadcrumb]
      const existingIndex = newBreadcrumb.findIndex(item => item.node.id === currentNode.id)
      
      if (existingIndex >= 0) {
        // Navigate back to existing level
        setBreadcrumb(newBreadcrumb.slice(0, existingIndex + 1))
      } else {
        // Navigate to new level
        setBreadcrumb([...newBreadcrumb, { node: currentNode, label: currentNode.heading }])
      }
    }
  }, [currentNode, rootNode, breadcrumb])

  // Pan gesture handlers
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 1 && (e.target === containerRef.current || (e.target as HTMLElement).closest('.keynote-canvas'))) {
      setIsDragging(true)
      setDragStart({ 
        x: e.touches[0].clientX - position.x, 
        y: e.touches[0].clientY - position.y 
      })
    }
  }, [position])

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (isDragging && e.touches.length === 1) {
      e.preventDefault()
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
    if (e.target === containerRef.current || (e.target as HTMLElement).closest('.keynote-canvas')) {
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
  const handleNodeClick = useCallback((node: KeynoteContent, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation()
    
    const currentTime = new Date().getTime()
    const tapLength = currentTime - lastTap
    const isDoubleTap = tapLength < 300 && tapLength > 0

    if (isDoubleTap && node.children && node.children.length > 0) {
      // Double tap to drill deeper
      onNodeDoubleClick(node)
      setCurrentLevel(node)
    } else {
      // Single tap to expand content
      onNodeClick(node)
      setExpandedNodes(prev => {
        const newSet = new Set(prev)
        if (newSet.has(node.id)) {
          newSet.delete(node.id)
        } else {
          newSet.add(node.id)
        }
        return newSet
      })
    }
    
    setLastTap(currentTime)
  }, [lastTap, onNodeClick, onNodeDoubleClick])

  // Breadcrumb navigation
  const handleBreadcrumbClick = useCallback((item: BreadcrumbItem, index: number) => {
    if (index === 0) {
      onBackToPrimary()
    } else {
      onBreadcrumbClick(item.node)
      setCurrentLevel(item.node)
      setBreadcrumb(breadcrumb.slice(0, index + 1))
    }
  }, [breadcrumb, onBackToPrimary, onBreadcrumbClick])

  // Calculate node positions in hierarchical layout
  const calculateNodePositions = useCallback((nodes: KeynoteContent[], level: number = 0) => {
    const positions: Array<{ node: KeynoteContent; x: number; y: number }> = []
    const verticalSpacing = 140
    const horizontalSpacing = 200
    const startY = -((nodes.length - 1) * verticalSpacing) / 2

    nodes.forEach((node, index) => {
      const x = level * horizontalSpacing
      const y = startY + (index * verticalSpacing)
      positions.push({ node, x, y })
    })

    return positions
  }, [])

  // Get node color based on status
  const getNodeColor = useCallback((nodeId: string) => {
    const isViewed = viewedNodes.includes(nodeId)
    return isViewed ? "#05B34D" : "#9CA3AF"
  }, [viewedNodes])

  // Render hierarchical tree
  const renderNodeTree = useCallback((node: KeynoteContent, x: number, y: number, level: number = 0) => {
    const isExpanded = expandedNodes.has(node.id)
    const hasChildren = node.children && node.children.length > 0
    const nodeColor = getNodeColor(node.id)
    const isViewed = viewedNodes.includes(node.id)

    return (
      <g key={node.id}>
        {/* Connection line from parent */}
        {level > 0 && (
          <line
            x1={x - 200}
            y1={y}
            x2={x - 60}
            y2={y}
            stroke="#D1D5DB"
            strokeWidth="2"
            className="transition-all duration-200"
          />
        )}

        {/* Node */}
        <g
          transform={`translate(${x}, ${y})`}
          onClick={(e) => handleNodeClick(node, e)}
          onTouchStart={(e) => handleNodeClick(node, e)}
          className="cursor-pointer touch-manipulation"
        >
          {/* Node shadow */}
          <rect
            x="-58"
            y="-32"
            width="116"
            height="64"
            rx="8"
            fill="black"
            fillOpacity="0.1"
            transform="translate(2, 2)"
          />
          
          {/* Main node */}
          <rect
            x="-56"
            y="-30"
            width="112"
            height="60"
            rx="8"
            fill={nodeColor}
            className="transition-all duration-200 hover:opacity-80"
            stroke="white"
            strokeWidth="3"
          />
          
          {/* Completion indicator */}
          {isViewed && (
            <circle cx="40" cy="-20" r="8" fill="white" />
            <text x="40" y="-16" textAnchor="middle" fill={nodeColor} fontSize="12" fontWeight="bold">
              ✓
            </text>
          )}
          
          {/* Expand/Collapse indicator */}
          {hasChildren && (
            <g transform="translate(40, 20)">
              <circle r="8" fill="white" stroke={nodeColor} strokeWidth="2"/>
              <text x="0" y="4" textAnchor="middle" fill={nodeColor} fontSize="12" fontWeight="bold">
                {isExpanded ? "−" : "+"}
              </text>
            </g>
          )}
          
          {/* Node label */}
          <text
            x="0"
            y="5"
            textAnchor="middle"
            fill="white"
            fontSize="14"
            fontWeight="600"
            pointerEvents="none"
            className="select-none"
          >
            {node.label.length > 12 ? node.label.substring(0, 12) + "..." : node.label}
          </text>
        </g>

        {/* Expanded content */}
        {isExpanded && node.content && (
          <g transform={`translate(${x + 80}, ${y})`}>
            <foreignObject width="300" height="200" className="pointer-events-none">
              <div className="bg-white rounded-lg shadow-lg p-4 border border-[#E5E7EB]">
                <h4 className="font-semibold text-[#181F25] mb-2">{node.heading}</h4>
                <p className="text-sm text-[#6B7280] leading-relaxed">{node.content}</p>
                {node.images && node.images.length > 0 && (
                  <div className="mt-2">
                    <img src={node.images[0]} alt="" className="w-full h-32 object-cover rounded" />
                  </div>
                )}
              </div>
            </foreignObject>
          </g>
        )}

        {/* Render children */}
        {hasChildren && isExpanded && (
          <g transform={`translate(${x + 200}, ${y})`}>
            {node.children!.map((child, index) => 
              renderNodeTree(child, 0, index * 140 - ((node.children!.length - 1) * 70), level + 1)
            )}
          </g>
        )}
      </g>
    )
  }, [expandedNodes, getNodeColor, viewedNodes, handleNodeClick])

  const currentLevelNodes = currentLevel.children || []
  const nodePositions = calculateNodePositions(currentLevelNodes)

  return (
    <div className={cn("relative w-full h-full bg-[#E9FBF1] overflow-hidden touch-none", className)} ref={containerRef}>
      {/* Breadcrumb Navigation */}
      <div className="absolute top-4 left-4 right-4 z-20 bg-white rounded-xl shadow-lg p-4 border border-[#E5E7EB]">
        <div className="flex items-center gap-2 text-sm overflow-x-auto">
          <Button
            variant="ghost"
            size="sm"
            onClick={onBackToPrimary}
            className="h-[44px] px-3 flex items-center gap-2 whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            Primary
          </Button>
          {breadcrumb.slice(1).map((item, index) => (
            <div key={item.node.id} className="flex items-center gap-2">
              <ChevronRight className="w-4 h-4 text-[#6B7280]" />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleBreadcrumbClick(item, index + 1)}
                className="h-[44px] px-3 whitespace-nowrap"
              >
                {item.label}
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="absolute top-20 left-4 z-20 bg-white rounded-xl shadow-lg p-4 border border-[#E5E7EB]">
        <div className="flex items-center gap-3">
          <div className="text-sm font-medium text-[#181F25]">
            Progress
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-[#05B34D]">{viewedNodes.length}</span>
            <span className="text-sm text-[#6B7280]">/ {totalNodes}</span>
          </div>
          <div className="w-24 h-2 bg-[#E5E7EB] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#05B34D] transition-all duration-300"
              style={{ width: `${(viewedNodes.length / totalNodes) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Current Level Title */}
      <div className="absolute top-20 right-4 z-20 bg-white rounded-xl shadow-lg p-4 border border-[#E5E7EB] max-w-xs">
        <h3 className="font-semibold text-[#181F25] mb-1">{currentLevel.heading}</h3>
        <p className="text-sm text-[#6B7280]">
          {currentLevelNodes.length} sub-concepts
        </p>
      </div>

      {/* Keynote Canvas */}
      <div
        className="keynote-canvas absolute inset-0"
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
          viewBox="-400 -300 800 600"
        >
          {/* Central node */}
          <g transform="translate(-200, 0)">
            {/* Central node shadow */}
            <rect
              x="-78"
              y="-42"
              width="156"
              height="84"
              rx="12"
              fill="black"
              fillOpacity="0.1"
              transform="translate(3, 3)"
            />
            
            {/* Central node */}
            <rect
              x="-75"
              y="-40"
              width="150"
              height="80"
              rx="12"
              fill="#3B82F6"
              className="transition-all duration-200"
              stroke="white"
              strokeWidth="4"
            />
            
            {/* Central node icon */}
            <BookOpen className="w-8 h-8 text-white" x="0" y="-15" transform="translate(-15, 0)" />
            
            {/* Central node label */}
            <text
              x="0"
              y="15"
              textAnchor="middle"
              fill="white"
              fontSize="16"
              fontWeight="bold"
              pointerEvents="none"
              className="select-none"
            >
              {currentLevel.heading.length > 15 ? currentLevel.heading.substring(0, 15) + "..." : currentLevel.heading}
            </text>
          </g>

          {/* Render child nodes */}
          {nodePositions.map(({ node, x, y }) => renderNodeTree(node, x, y))}
        </svg>
      </div>

      {/* Zoom Controls */}
      <div className="absolute bottom-24 right-4 z-20 flex flex-col gap-3">
        <Button 
          size="icon" 
          variant="outline" 
          onClick={handleZoomIn} 
          className="w-[52px] h-[52px] bg-white shadow-lg border-2 border-[#E5E7EB] hover:border-[#05B34D] transition-all"
        >
          <ChevronRight className="w-6 h-6 rotate-90" />
        </Button>
        <Button 
          size="icon" 
          variant="outline" 
          onClick={handleZoomOut} 
          className="w-[52px] h-[52px] bg-white shadow-lg border-2 border-[#E5E7EB] hover:border-[#05B34D] transition-all"
        >
          <ChevronRight className="w-6 h-6 -rotate-90" />
        </Button>
        <Button 
          size="icon" 
          variant="outline" 
          onClick={handleResetZoom} 
          className="w-[52px] h-[52px] bg-white shadow-lg border-2 border-[#E5E7EB] hover:border-[#05B34D] transition-all"
        >
          <Target className="w-6 h-6" />
        </Button>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 right-4 z-20">
        <div className="bg-white/90 backdrop-blur rounded-lg p-3 text-center text-sm text-[#6B7280] border border-[#E5E7EB]">
          <p>Tap to expand • Double-tap to drill deeper • Drag to pan • Use buttons to zoom</p>
        </div>
      </div>
    </div>
  )
}

// لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ