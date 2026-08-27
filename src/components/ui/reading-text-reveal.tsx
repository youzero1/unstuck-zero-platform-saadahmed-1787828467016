"use client";

import React, { useRef, useEffect, useState } from "react";

interface ReadingTextRevealProps {
  segments: string[];
  className?: string;
  revealedClassName?: string;
  unrevealedClassName?: string;
}

export const ReadingTextReveal = ({
  segments,
  className = "",
  revealedClassName = "text-foreground",
  unrevealedClassName = "text-muted-foreground/25",
}: ReadingTextRevealProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const lastParagraphRef = useRef<HTMLParagraphElement>(null);
  const [revealedWordCount, setRevealedWordCount] = useState(0);

  const allWords = segments.flatMap((segment) => segment.split(" "));
  const totalWords = allWords.length;

  useEffect(() => {
    let rafId: number | null = null;
    let targetProgress = 0;
    let currentProgress = 0;

    const smoothScroll = () => {
      const difference = targetProgress - currentProgress;
      currentProgress += difference * 0.5;

      if (Math.abs(targetProgress - currentProgress) > 0.002) {
        const wordsToReveal = Math.floor(currentProgress * totalWords);
        setRevealedWordCount(wordsToReveal);
        rafId = requestAnimationFrame(smoothScroll);
      } else {
        setRevealedWordCount(Math.floor(targetProgress * totalWords));
      }
    };

    const handleScroll = () => {
      if (!containerRef.current) return;

      const container = containerRef.current;
      const rect = container.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Use a mid-viewport eye level so the reveal only begins once the
      // section has scrolled into view, not while it's still above the fold.
      const eyeLevel = windowHeight * 0.4;

      const animationStart = rect.top + window.scrollY - eyeLevel;

      // End the animation when the last paragraph's bottom reaches eye level
      // so the closing statement is fully revealed by the end of the scroll.
      const lastParagraph = lastParagraphRef.current;
      const lastParagraphBottom = lastParagraph
        ? lastParagraph.getBoundingClientRect().bottom + window.scrollY
        : rect.top + window.scrollY + rect.height;
      const animationEnd = lastParagraphBottom - eyeLevel;

      const scrollDistance = animationEnd - animationStart;
      const currentScroll = window.scrollY;

      let progress = scrollDistance > 0 ? (currentScroll - animationStart) / scrollDistance : 1;
      targetProgress = Math.max(0, Math.min(1, progress));

      if (rafId) {
        cancelAnimationFrame(rafId);
      }

      rafId = requestAnimationFrame(smoothScroll);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, [totalWords]);

  let wordIndex = 0;

  return (
    <div ref={containerRef} className={className}>
      <div className="mx-auto max-w-4xl">
        {segments.map((segment, segmentIndex) => {
          const segmentWords = segment.split(" ");
          const segmentStartIndex = wordIndex;
          wordIndex += segmentWords.length;
          const isLast = segmentIndex === segments.length - 1;

          return (
            <p
              key={segmentStartIndex}
              ref={isLast ? lastParagraphRef : undefined}
              className={`font-pixel font-bold leading-relaxed md:leading-relaxed ${
                isLast
                  ? "mt-16 text-3xl md:text-5xl"
                  : "mb-8 text-2xl md:text-4xl"
              }`}
            >
              {segmentWords.map((word, i) => {
                const currentWordIndex = segmentStartIndex + i;
                const isRevealed = currentWordIndex < revealedWordCount;
                return (
                  <span
                    key={currentWordIndex}
                    className={`transition-colors duration-300 ${
                      isRevealed
                        ? isLast
                          ? "text-accent"
                          : revealedClassName
                        : unrevealedClassName
                    }`}
                  >
                    {word}{" "}
                  </span>
                );
              })}
            </p>
          );
        })}
      </div>
      <div className="h-[15vh]" />
    </div>
  );
};

export default ReadingTextReveal;
