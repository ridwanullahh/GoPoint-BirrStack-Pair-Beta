'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface MindmapNode {
  id: string;
  label: string;
  x: number;
  y: number;
  color: string;
  children?: string[];
  content?: string;
}

interface MindmapViewerProps {
  nodes: MindmapNode[];
  viewedNodes: string[];
  currentNode?: string;
  onNodeClick: (nodeId: string) => void;
  onNodeLongPress?: (nodeId: string) => void;
  className?: string;
}

export function MindmapViewer({
  nodes,
  viewedNodes,
  currentNode,
  onNodeClick,
  onNodeLongPress,
  className
}: MindmapViewerProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [startPos, setStartPos] = useState({ x: 0, y: 0 });
  const [longPressTimer, setLongPressTimer] = useState<NodeJS.Timeout | null>(null);
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  const handleTouchStart = (e: React.TouchEvent, nodeId: string) => {
    if (e.touches.length === 1) {
      const timer = setTimeout(() => {
        if (onNodeLongPress) {
          onNodeLongPress(nodeId);
        }
      }, 500);
      setLongPressTimer(timer);
    }
  };

  const handleTouchEnd = (nodeId: string) => {
    if (longPressTimer) {
      clearTimeout(longPressTimer);
      setLongPressTimer(null);
      onNodeClick(nodeId);
    }
  };

  const handlePanStart = (clientX: number, clientY: number) => {
    setIsPanning(true);
    setStartPos({ x: clientX - position.x, y: clientY - position.y });
  };

  const handlePanMove = (clientX: number, clientY: number) => {
    if (isPanning) {
      setPosition({
        x: clientX - startPos.x,
        y: clientY - startPos.y
      });
    }
  };

  const handlePanEnd = () => {
    setIsPanning(false);
  };

  const handlePinch = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const distance = Math.hypot(
        touch2.clientX - touch1.clientX,
        touch2.clientY - touch1.clientY
      );
      // Implement pinch zoom logic
    }
  };

  const resetZoom = () => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  };

  const getNodeStatus = (nodeId: string) => {
    if (nodeId === currentNode) return 'current';
    if (viewedNodes.includes(nodeId)) return 'viewed';
    return 'unviewed';
  };

  return (
    <div className={cn('relative w-full h-full overflow-hidden touch-none', className)}>
      <div
        ref={canvasRef}
        className="w-full h-full"
        style={{
          transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
          transformOrigin: 'center'
        }}
        onTouchStart={(e) => {
          if (e.touches.length === 1) {
            handlePanStart(e.touches[0].clientX, e.touches[0].clientY);
          } else if (e.touches.length === 2) {
            handlePinch(e);
          }
        }}
        onTouchMove={(e) => {
          if (e.touches.length === 1) {
            handlePanMove(e.touches[0].clientX, e.touches[0].clientY);
          } else if (e.touches.length === 2) {
            handlePinch(e);
          }
        }}
        onTouchEnd={handlePanEnd}
        onMouseDown={(e) => handlePanStart(e.clientX, e.clientY)}
        onMouseMove={(e) => handlePanMove(e.clientX, e.clientY)}
        onMouseUp={handlePanEnd}
        onMouseLeave={handlePanEnd}
      >
        <svg className="w-full h-full">
          {/* Draw connections */}
          {nodes.map((node) =>
            node.children?.map((childId) => {
              const child = nodes.find((n) => n.id === childId);
              if (!child) return null;
              return (
                <line
                  key={`${node.id}-${childId}`}
                  x1={node.x}
                  y1={node.y}
                  x2={child.x}
                  y2={child.y}
                  stroke="#05B34D"
                  strokeWidth="2"
                  opacity="0.3"
                />
              );
            })
          )}
        </svg>

        {/* Render nodes */}
        {nodes.map((node) => {
          const status = getNodeStatus(node.id);
          return (
            <div
              key={node.id}
              className={cn(
                'absolute rounded-full flex items-center justify-center text-sm font-medium cursor-pointer transition-all',
                'min-w-[80px] min-h-[80px] px-4 shadow-lg',
                status === 'current' && 'bg-primary text-white ring-4 ring-primary/30',
                status === 'viewed' && 'bg-primary/20 text-primary',
                status === 'unviewed' && 'bg-muted text-muted-foreground'
              )}
              style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
                transform: 'translate(-50%, -50%)'
              }}
              onTouchStart={(e) => handleTouchStart(e, node.id)}
              onTouchEnd={() => handleTouchEnd(node.id)}
              onClick={() => onNodeClick(node.id)}
            >
              {node.label}
              {status === 'viewed' && (
                <div className="absolute -top-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center text-white text-xs">
                  ✓
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Reset zoom button */}
      <button
        onClick={resetZoom}
        className="absolute bottom-4 left-4 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center text-primary"
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </button>
    </div>
  );
}
