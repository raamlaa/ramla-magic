"use client";

import { useEffect, useState } from "react";
import { useLive } from "@/components/site/useLive";

/**
 * Paint My Mood, replayed. The sentence and the four emotions are the real
 * result shown in the project's screenshot; the timing and colours here are a
 * recreation, not the live model.
 */
const SENTENCE = "I feel like maths is hard for no reason";
const TAGS = [
  { label: "annoyance", emoji: "😒" },
  { label: "disapproval", emoji: "👎" },
  { label: "curiosity", emoji: "🤔" },
  { label: "sadness", emoji: "😢" },
];

type Phase = "typing" | "thinking" | "painted";

export function MoodPreview() {
  const { ref, live, reduced } = useLive<HTMLDivElement>();
  const [typed, setTyped] = useState(SENTENCE.length);
  const [phase, setPhase] = useState<Phase>("painted");
  const [shown, setShown] = useState(TAGS.length);

  useEffect(() => {
    if (!live) return;
    let cancelled = false;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(() => !cancelled && fn(), ms));

    const run = () => {
      setPhase("typing");
      setTyped(0);
      setShown(0);
      for (let i = 1; i <= SENTENCE.length; i++) at(400 + i * 55, () => setTyped(i));
      const typedAt = 400 + SENTENCE.length * 55;
      at(typedAt + 250, () => setPhase("thinking"));
      at(typedAt + 1150, () => setPhase("painted"));
      TAGS.forEach((_, i) => at(typedAt + 1250 + i * 220, () => setShown(i + 1)));
      at(typedAt + 5600, run);
    };
    run();
    return () => {
      cancelled = true;
      timers.forEach(window.clearTimeout);
    };
  }, [live]);

  const painted = phase === "painted" || reduced;

  return (
    <div
      ref={ref}
      className="rz-preview rz-pv-mood"
      data-painted={painted || undefined}
      role="img"
      aria-label={`Paint My Mood: the sentence "${SENTENCE}" is classified as annoyance, disapproval, curiosity and sadness, and the page turns a warm colour.`}
    >
      <div className="rz-preview__stage mood" aria-hidden="true">
        <span className="mood__title">Paint my feelings</span>
        <span className="mood__input">
          {SENTENCE.slice(0, reduced ? SENTENCE.length : typed)}
          <span className="mood__caret" data-on={phase === "typing" || undefined} />
        </span>
        <span className="mood__status">{phase === "thinking" ? "reading your words…" : " "}</span>
        <span className="mood__tags">
          {TAGS.map((tag, i) => (
            <span key={tag.label} className="mood__tag" data-on={reduced || i < shown || undefined}>
              {tag.label} {tag.emoji}
            </span>
          ))}
        </span>
      </div>
      <span className="rz-preview__note" aria-hidden="true">
        Recreated from the project screenshot
      </span>
    </div>
  );
}
