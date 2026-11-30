'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface FlashcardProps {
  question: string;
  answer: string;
  hint?: string;
  onReview: (quality: number) => void;
  className?: string;
}

export function Flashcard({ question, answer, hint, onReview, className }: FlashcardProps) {
  const [isFlipped, setIsFlipped] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  const handleFlip = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setIsFlipped(!isFlipped);
    setTimeout(() => setIsAnimating(false), 600);
  };

  const handleQuality = (quality: number) => {
    onReview(quality);
    setIsFlipped(false);
  };

  return (
    <div className={cn('w-full', className)}>
      {/* Flashcard */}
      <div
        className="relative w-full h-[400px] cursor-pointer perspective-1000"
        onClick={handleFlip}
      >
        <div
          className={cn(
            'absolute w-full h-full transition-transform duration-600 transform-style-3d',
            isFlipped && 'rotate-y-180'
          )}
        >
          {/* Front */}
          <div className="absolute w-full h-full backface-hidden bg-white rounded-2xl shadow-elevated p-8 flex flex-col items-center justify-center">
            <p className="text-sm text-muted-foreground mb-2">Question</p>
            <p className="text-xl font-semibold text-center">{question}</p>
            {hint && !isFlipped && (
              <p className="mt-4 text-sm text-primary/70 italic">Hint: {hint}</p>
            )}
            <p className="mt-8 text-sm text-muted-foreground">Tap to reveal answer</p>
          </div>

          {/* Back */}
          <div className="absolute w-full h-full backface-hidden bg-primary text-white rounded-2xl shadow-elevated p-8 flex flex-col items-center justify-center rotate-y-180">
            <p className="text-sm opacity-80 mb-2">Answer</p>
            <p className="text-xl font-semibold text-center">{answer}</p>
          </div>
        </div>
      </div>

      {/* Review buttons (only show when flipped) */}
      {isFlipped && (
        <div className="mt-6 space-y-3">
          <Button
            onClick={() => handleQuality(0)}
            className="w-full h-14 bg-destructive hover:bg-destructive/90 text-white font-semibold"
          >
            Again
          </Button>
          <Button
            onClick={() => handleQuality(1)}
            className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-white font-semibold"
          >
            Hard
          </Button>
          <Button
            onClick={() => handleQuality(3)}
            className="w-full h-14 bg-primary hover:bg-primary/90 text-white font-semibold"
          >
            Good
          </Button>
          <Button
            onClick={() => handleQuality(4)}
            className="w-full h-14 bg-blue-500 hover:bg-blue-600 text-white font-semibold"
          >
            Easy
          </Button>
        </div>
      )}
    </div>
  );
}
