"use client";

import React from "react";
import type { CSSProperties } from "react";
import { motion, useTransform } from "framer-motion";
import type { MotionValue } from "framer-motion";

interface AnimatedWordsProps {
  readonly text: string;
  readonly startIndex?: number;
  readonly duration?: number;
  readonly stagger?: number;
  readonly className?: string;
  readonly as?: "h1" | "h2" | "p" | "span";
}

export function AnimatedWords({
  text,
  startIndex = 0,
  duration = 0.55,
  stagger = 0.025,
  className = "",
  as: Tag = "span",
}: AnimatedWordsProps) {
  const words = text.split(" ");

  return (
    <Tag className={className}>
      {words.map((word, index) => (
        <React.Fragment key={`${word}-${index}`}>
          <span
            className="animate-word-reveal"
            style={
              {
                "--word-index": startIndex + index,
                "--word-duration": `${duration}s`,
                "--word-stagger": `${stagger}s`,
              } as CSSProperties
            }
          >
            {word}
          </span>
          {index < words.length - 1 ? " " : null}
        </React.Fragment>
      ))}
    </Tag>
  );
}

interface ScrollWordItemProps {
  readonly word: string;
  readonly index: number;
  readonly total: number;
  readonly scrollProgress: MotionValue<number>;
  readonly startProgress: number;
  readonly spreadRange: number;
  readonly wordDuration?: number;
  readonly opacityMin?: number;
}

function ScrollWordItem({
  word,
  index,
  total,
  scrollProgress,
  startProgress,
  spreadRange,
  wordDuration = 0.06,
  opacityMin = 0.15,
}: ScrollWordItemProps) {
  const start = startProgress + (index / Math.max(total, 1)) * spreadRange;
  const end = Math.min(1, start + wordDuration);
  const opacity = useTransform(scrollProgress, [start, end], [opacityMin, 1]);

  return (
    <motion.span style={{ opacity }} className="inline-block">
      {word}
    </motion.span>
  );
}

interface ScrollRevealWordsProps {
  readonly text: string;
  readonly scrollProgress: MotionValue<number>;
  readonly startProgress?: number;
  readonly spreadRange?: number;
  readonly className?: string;
}

export function ScrollRevealWords({
  text,
  scrollProgress,
  startProgress = 0.2,
  spreadRange = 0.35,
  className = "",
}: ScrollRevealWordsProps) {
  const words = text.split(" ");

  return (
    <span className={`inline-flex flex-wrap justify-center gap-x-[0.28em] ${className}`}>
      {words.map((word, idx) => (
        <ScrollWordItem
          key={`${word}-${idx}`}
          word={word}
          index={idx}
          total={words.length}
          scrollProgress={scrollProgress}
          startProgress={startProgress}
          spreadRange={spreadRange}
        />
      ))}
    </span>
  );
}
