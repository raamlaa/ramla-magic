"use client";

import { useEffect, useState } from "react";
import { useLive } from "@/components/site/useLive";

/**
 * Free Scribe in miniature: record → transcribe (Whisper) → translate (NLLB).
 * The words are an illustrative sample, not output from the real app.
 */
const TRANSCRIPT = "Okay, so I'm testing whether my browser can actually understand me.";
const TRANSLATION = "Bon, je teste si mon navigateur peut vraiment me comprendre.";
const BARS = 28;

export function ScribePreview() {
  const { ref, live, reduced } = useLive<HTMLDivElement>();
  const [playing, setPlaying] = useState(false);
  const [words, setWords] = useState(0);
  const [translated, setTranslated] = useState(false);
  const transcriptWords = TRANSCRIPT.split(" ");

  useEffect(() => {
    if (!playing || !live) return;
    setWords(0);
    setTranslated(false);
    const timers: number[] = [];
    transcriptWords.forEach((_, i) => timers.push(window.setTimeout(() => setWords(i + 1), 500 + i * 230)));
    const done = 500 + transcriptWords.length * 230;
    timers.push(window.setTimeout(() => setTranslated(true), done + 700));
    timers.push(window.setTimeout(() => setPlaying(false), done + 3200));
    return () => timers.forEach(window.clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, live]);

  const showAll = reduced && playing;

  return (
    <div ref={ref} className="rz-preview rz-pv-scribe" data-playing={(playing && !reduced) || undefined}>
      <div className="rz-preview__stage scribe" aria-hidden="true">
        <span className="scribe__wave">
          {Array.from({ length: BARS }, (_, i) => (
            <i key={i} style={{ ["--b" as string]: i }} />
          ))}
        </span>
        <span className="scribe__line">
          <span className="scribe__tag">EN · Whisper</span>
          <span className="scribe__text">
            {showAll ? TRANSCRIPT : transcriptWords.slice(0, words).join(" ")}
            {!showAll && words === 0 && <span className="scribe__placeholder">Press play to transcribe</span>}
          </span>
        </span>
        <span className="scribe__line" data-on={translated || showAll || undefined}>
          <span className="scribe__tag">FR · NLLB</span>
          <span className="scribe__text">{TRANSLATION}</span>
        </span>
      </div>
      <button
        type="button"
        className="rz-preview__play"
        onClick={() => setPlaying((p) => !p)}
        aria-pressed={playing}
      >
        {playing ? "Stop" : "Play"}
        <span className="rz-visually-hidden"> the Free Scribe illustration</span>
      </button>
      <span className="rz-preview__note" aria-hidden="true">
        Illustrative sample
      </span>
    </div>
  );
}
