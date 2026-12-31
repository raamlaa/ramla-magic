"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./SmallTools.module.scss";

/**
 * Two small tools that used to live in the homepage Lab. Local state only:
 * nothing typed here is stored or sent, and the channel data is made up.
 */
export function SmallTools() {
  return (
    <section className={styles.tools} aria-labelledby="small-tools">
      <h2 id="small-tools">Two small ones you can poke</h2>
      <div className={styles.pair}>
        <TitleCut />
        <Breakout />
      </div>
    </section>
  );
}

const SCREENS = [
  { name: "TV", width: 248, size: 23 },
  { name: "Phone", width: 214, size: 18 },
  { name: "Sidebar", width: 142, size: 15 },
];

function TitleCut() {
  const [title, setTitle] = useState("The most expensive knife in the world, and why nobody is allowed to use it");
  const [cut, setCut] = useState<string[]>([]);
  const box = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    const lines = [...(box.current?.querySelectorAll<HTMLElement>("[data-screen]") ?? [])];
    setCut(lines.filter((l) => l.scrollHeight > l.clientHeight + 2).map((l) => l.dataset.screen ?? ""));
  }, []);
  useEffect(() => {
    const frame = requestAnimationFrame(measure);
    void document.fonts?.ready.then(measure);
    return () => cancelAnimationFrame(frame);
  }, [title, measure]);

  const n = title.trim().length;
  return (
    <div className={styles.tool}>
      <h3>Where does a title get cut off?</h3>
      <label htmlFor="title-cut">Type a video title</label>
      <input id="title-cut" value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} />
      <div ref={box} className={styles.screens}>
        {SCREENS.map((s) => (
          <div key={s.name} style={{ width: s.width }}>
            <span>{s.name}</span>
            <p data-screen={s.name} style={{ fontSize: s.size }}>
              {title.trim() || "Your title"}
            </p>
          </div>
        ))}
      </div>
      <p className={styles.result}>
        {n === 0
          ? "Type a title first."
          : `${n} ${n === 1 ? "character" : "characters"}. ${cut.length ? `Cut off on: ${cut.join(", ")}.` : "It fits everywhere."}`}
      </p>
      <p className={styles.note}>Two lines each, at approximate sizes. Real screens vary.</p>
    </div>
  );
}

const COUNT = 7;
type Channel = { bars: number[]; odd: number };
// The same first channel on the server and in the browser, then a new one each round.
const FIRST: Channel = { bars: [20, 30, 64, 47, 58, 71, 79], odd: 2 };
const deal = (): Channel => {
  const odd = 1 + Math.floor(Math.random() * 4);
  const bars = Array.from({ length: COUNT }, (_, i) => 18 + (i / (COUNT - 1)) * 62 + (Math.random() - 0.5) * 6);
  bars[odd] += 27;
  return { bars, odd };
};

function Breakout() {
  const [channel, setChannel] = useState(FIRST);
  const [picked, setPicked] = useState<number[]>([]);
  const last = picked[picked.length - 1];
  const found = last === channel.odd;

  return (
    <div className={styles.tool}>
      <h3>Which upload beat the channel’s normal?</h3>
      <p>Each bar is an upload. One jumped well above its neighbours, and the tallest is not always it.</p>
      <div className={styles.bars} role="group" aria-label="Uploads, oldest first">
        {channel.bars.map((v, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Upload ${i + 1}, ${Math.round(v * 1.4)} thousand views`}
            data-state={picked.includes(i) ? (i === channel.odd ? "hit" : "miss") : undefined}
            onClick={() => !found && setPicked([...picked, i])}
          >
            <i style={{ height: `${Math.min(98, v)}%` }} />
          </button>
        ))}
      </div>
      <p className={styles.result} role="status">
        {last === undefined
          ? "Pick the one that broke the pattern."
          : found
            ? "That is the one. It beat its own neighbours, and that is what counts."
            : "That one is close to normal for its time. Look at the neighbours."}
      </p>
      {found && (
        <button
          type="button"
          className={styles.again}
          onClick={() => {
            setChannel(deal());
            setPicked([]);
          }}
        >
          Next channel
        </button>
      )}
      <p className={styles.note}>The data is made up.</p>
    </div>
  );
}
