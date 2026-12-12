"use client";

import { useEffect, useRef, useState } from "react";
import { cssVar, useLive } from "@/components/site/useLive";

/**
 * A working miniature of the anomaly-detection experiment: a noisy stream, a
 * rolling z-score over the last 40 points, and a ring on anything past the
 * threshold. Like the original's slider, the threshold is adjustable; clicking
 * the chart injects a spike so you can watch it get caught.
 */
const WINDOW = 40;

export function AnomalyPreview() {
  const { ref, live } = useLive<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spike = useRef(0);
  const [flagged, setFlagged] = useState(0);
  const [threshold, setThreshold] = useState(3);
  const thresholdRef = useRef(threshold);
  useEffect(() => {
    thresholdRef.current = threshold;
  }, [threshold]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = ref.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      const r = wrap.getBoundingClientRect();
      w = r.width;
      h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      // Resizing clears the canvas; repaint the still frame if the loop isn't running.
      if (!live && typeof redraw === "function") redraw();
    };
    let redraw: (() => void) | undefined;
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const N = 120;
    const values: number[] = [];
    const flags: boolean[] = [];
    let t = 0;
    let count = 0;
    let primed = false;
    let seed = 3;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };
    const next = () => {
      t += 1;
      let v = Math.sin(t / 14) * 0.6 + Math.sin(t / 5.3) * 0.18 + (rand() - 0.5) * 0.5;
      if (spike.current > 0) {
        v += spike.current;
        spike.current = 0;
      } else if (rand() < 0.012) {
        v += (rand() > 0.5 ? 1 : -1) * (1.6 + rand());
      }
      const recent = values.slice(-WINDOW);
      let isFlag = false;
      if (recent.length >= 10) {
        const mean = recent.reduce((a, b) => a + b, 0) / recent.length;
        const sd = Math.sqrt(recent.reduce((a, b) => a + (b - mean) ** 2, 0) / recent.length) || 1;
        isFlag = Math.abs((v - mean) / sd) > thresholdRef.current;
      }
      values.push(v);
      flags.push(isFlag);
      if (isFlag) {
        count += 1;
        if (primed) setFlagged(count);
      }
      if (values.length > N) {
        values.shift();
        flags.shift();
      }
    };
    for (let i = 0; i < N; i++) next();
    count = 0;
    primed = true;
    const resetCount = requestAnimationFrame(() => setFlagged(0));

    const draw = () => {
      const fg = cssVar("--rz-fg", "#F5F5F5", wrap);
      const line = cssVar("--rz-line", "rgba(255,255,255,0.12)", wrap);
      const volt = cssVar("--rz-lab-hot", "#F5F5F5", wrap);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const pad = 16;
      const step = (w - pad * 2) / (N - 1);
      const y = (v: number) => h / 2 - v * (h * 0.16);

      ctx.strokeStyle = line;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 4]);
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(pad, y(side * 1.9));
        ctx.lineTo(w - pad, y(side * 1.9));
        ctx.stroke();
      });
      ctx.setLineDash([]);

      ctx.beginPath();
      values.forEach((v, i) => {
        const x = pad + i * step;
        if (i === 0) ctx.moveTo(x, y(v));
        else ctx.lineTo(x, y(v));
      });
      ctx.strokeStyle = fg;
      ctx.lineWidth = 1.4;
      ctx.stroke();

      values.forEach((v, i) => {
        if (!flags[i]) return;
        const x = pad + i * step;
        ctx.beginPath();
        ctx.arc(x, y(v), 7, 0, Math.PI * 2);
        ctx.strokeStyle = volt;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x, h - 10);
        ctx.lineTo(x, h - 22);
        ctx.stroke();
      });
    };

    let raf = 0;
    let last = 0;
    if (live) {
      const loop = (now: number) => {
        if (now - last > 70) {
          next();
          last = now;
        }
        draw();
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    } else {
      redraw = () => draw();
      redraw();
    }
    return () => {
      cancelAnimationFrame(resetCount);
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [live, ref]);

  return (
    <div ref={ref} className="rz-preview rz-pv-anomaly" data-live={live || undefined}>
      <canvas ref={canvasRef} className="rz-preview__canvas" aria-hidden="true" />
      <button
        type="button"
        className="rz-preview__hit"
        onClick={() => {
          spike.current = 2.6 + Math.random();
        }}
      >
        <span className="rz-visually-hidden">Inject a spike into the data stream</span>
      </button>
      <span className="rz-preview__readout" aria-hidden="true">
        {flagged} flagged
      </span>
      <label className="rz-preview__slider">
        <span>z &gt; {threshold.toFixed(1)}</span>
        <input
          type="range"
          min={2}
          max={4}
          step={0.1}
          value={threshold}
          onChange={(event) => setThreshold(Number(event.target.value))}
          aria-label="Anomaly threshold, in standard deviations"
        />
      </label>
    </div>
  );
}
