"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { HeroPhaseKey, HeroQuickPrompt } from "@/types/landing";

interface TypingProgress {
  readonly phaseKey: HeroPhaseKey;
  readonly length: number;
}

interface UseHeroChoreographyResult {
  readonly phase: HeroPhaseKey;
  readonly activePromptConfig: HeroQuickPrompt | undefined;
  readonly typedPrompt: string;
  readonly isTyping: boolean;
  readonly cursorStep: number | null;
  readonly selectPhase: (next: Exclude<HeroPhaseKey, "intro">) => void;
}

export function useHeroChoreography(
  prompts: readonly HeroQuickPrompt[],
): UseHeroChoreographyResult {
  const [phase, setPhase] = useState<HeroPhaseKey>("intro");
  const [typingProgress, setTypingProgress] = useState<TypingProgress>({
    phaseKey: "intro",
    length: 0,
  });
  const [cursorStep, setCursorStep] = useState<number | null>(null);
  const userInteractedRef = useRef(false);

  const activePromptConfig = prompts.find((item) => item.key === phase);
  const fullPrompt = activePromptConfig?.prompt ?? "";

  const currentLength =
    typingProgress.phaseKey === phase
      ? Math.min(typingProgress.length, fullPrompt.length)
      : 0;

  const typedPrompt = fullPrompt ? fullPrompt.slice(0, currentLength) : "";
  const isTyping = Boolean(fullPrompt) && currentLength < fullPrompt.length;

  // Asynchronous interval updates only — zero synchronous setState inside effect
  useEffect(() => {
    if (!activePromptConfig) {
      return;
    }

    const targetLength = activePromptConfig.prompt.length;
    let count = 0;

    const interval = window.setInterval(() => {
      count = Math.min(targetLength, count + 2);
      setTypingProgress({ phaseKey: activePromptConfig.key, length: count });
      if (count >= targetLength) {
        window.clearInterval(interval);
      }
    }, 22);

    return () => window.clearInterval(interval);
  }, [activePromptConfig]);

  // Automated 1:1 guided tour across the 3 quick-prompt buttons on initial load
  useEffect(() => {
    if (prompts.length < 3) {
      return;
    }

    const timers: number[] = [];

    const schedule = (ms: number, fn: () => void) => {
      const id = window.setTimeout(() => {
        if (!userInteractedRef.current) {
          fn();
        }
      }, ms);
      timers.push(id);
    };

    schedule(1300, () => {
      setCursorStep(0);
      setPhase(prompts[0].key);
    });

    schedule(4400, () => {
      setCursorStep(1);
      setPhase(prompts[1].key);
    });

    schedule(7500, () => {
      setCursorStep(2);
      setPhase(prompts[2].key);
    });

    schedule(10600, () => {
      setCursorStep(null);
    });

    return () => {
      for (const timer of timers) {
        window.clearTimeout(timer);
      }
    };
  }, [prompts]);

  const selectPhase = useCallback((next: Exclude<HeroPhaseKey, "intro">) => {
    userInteractedRef.current = true;
    setCursorStep(null);
    setPhase(next);
  }, []);

  return {
    phase,
    activePromptConfig,
    typedPrompt,
    isTyping,
    cursorStep,
    selectPhase,
  };
}
