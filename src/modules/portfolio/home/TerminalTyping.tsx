"use client";

import { useEffect, useState } from "react";
import styles from "./TerminalTyping.module.css";

interface TerminalTypingProps {
  phrases: string[];
}

export function TerminalTyping({ phrases }: TerminalTypingProps) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(phrases[0]?.length ?? 0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (phrases.length === 0) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      return;
    }

    const currentPhrase = phrases[phraseIndex] ?? "";

    const timeout = window.setTimeout(
      () => {
        if (!isDeleting) {
          if (charCount < currentPhrase.length) {
            setCharCount((prev) => prev + 1);
          } else {
            setIsDeleting(true);
          }
        } else if (charCount > 0) {
          setCharCount((prev) => prev - 1);
        } else {
          setIsDeleting(false);
          setPhraseIndex((prev) => (prev + 1) % phrases.length);
        }
      },
      !isDeleting && charCount === currentPhrase.length
        ? 1800
        : isDeleting
          ? 38
          : 72,
    );

    return () => window.clearTimeout(timeout);
  }, [charCount, isDeleting, phraseIndex, phrases]);

  const activeText = (phrases[phraseIndex] ?? "").slice(0, charCount);

  return (
    <span className={styles.typing} aria-live="polite">
      <span className={styles.prompt}>$</span>
      <span>{activeText}</span>
      <span className={styles.cursor} aria-hidden="true" />
    </span>
  );
}
