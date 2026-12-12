"use client";

import { useEffect, useRef } from "react";
import { cssVar, useLive } from "@/components/site/useLive";

/**
 * A miniature of "What does your voice look like?" driven by a synthetic
 * spectrum. It never asks for the microphone: that only happens on the full
 * experiment page, after the visitor presses Start.
 */
export function VoicePreview() {
  const { ref, live, reduced } = useLive<HTMLDivElement>();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = ref.current;
    if (!canvas || !wrap) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const bins = 64;
    const spectrum = new Float32Array(bins);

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

    // Syllable-like bursts: a voice is mostly low and mid energy that comes and goes.
    const synth = (t: number) => {
      const syllable = Math.max(0, Math.sin(t * 5.3) * Math.sin(t * 1.7 + 1)) ** 0.6;
      const pitch = 0.18 + Math.sin(t * 0.9) * 0.06;
      for (let i = 0; i < bins; i++) {
        const f = i / bins;
        const formant =
          Math.exp(-((f - pitch) ** 2) / 0.004) + 0.6 * Math.exp(-((f - pitch * 2.6) ** 2) / 0.01);
        const target = syllable * formant * (0.8 + 0.2 * Math.sin(t * 13 + i));
        spectrum[i] += (target - spectrum[i]) * 0.25;
      }
      return syllable;
    };

    const draw = (now: number) => {
      const t = now / 1000;
      const level = reduced ? 0.4 : synth(t);
      if (reduced) synth(1.2);
      const fg = cssVar("--rz-fg", "#F5F5F5", wrap);
      const volt = cssVar("--rz-volt", "#1642FF", wrap);
      const volt2 = cssVar("--rz-volt-2", "#6691FF", wrap);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const base = Math.min(w, h) * 0.17;
      const rings = [
        { from: 0, to: 22, gain: 1, color: volt, width: 2.2 },
        { from: 16, to: 40, gain: 0.8, color: volt2, width: 1.4 },
        { from: 30, to: 64, gain: 0.6, color: fg, width: 1 },
      ];
      rings.forEach((ring, r) => {
        ctx.beginPath();
        const points = 120;
        for (let k = 0; k <= points; k++) {
          const a = (k / points) * Math.PI * 2;
          const mirror = k <= points / 2 ? k : points - k;
          const bin = ring.from + Math.floor((mirror / (points / 2)) * (ring.to - ring.from - 1));
          const v = spectrum[bin] || 0;
          const radius = base * (1 + r * 0.42) + v * base * 0.9 * ring.gain + level * base * 0.25;
          const x = cx + Math.cos(a - Math.PI / 2) * radius;
          const y = cy + Math.sin(a - Math.PI / 2) * radius;
          if (k === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = ring.color;
        ctx.lineWidth = ring.width;
        ctx.stroke();
      });
      ctx.beginPath();
      ctx.arc(cx, cy, base * 0.22 + level * base * 0.35, 0, Math.PI * 2);
      ctx.fillStyle = volt;
      ctx.fill();
    };

    if (live) {
      const loop = (now: number) => {
        draw(now);
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    } else {
      redraw = () => draw(1200);
      redraw();
    }
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [live, reduced, ref]);

  return (
    <div
      ref={ref}
      className="rz-preview rz-pv-voice"
      data-live={live || undefined}
      role="img"
      aria-label="Three rings of lines bending and swelling to a simulated voice, a miniature of the voice experiment."
    >
      <canvas ref={canvasRef} className="rz-preview__canvas" aria-hidden="true" />
      <span className="rz-preview__note" aria-hidden="true">
        Simulated audio · no microphone
      </span>
    </div>
  );
}
