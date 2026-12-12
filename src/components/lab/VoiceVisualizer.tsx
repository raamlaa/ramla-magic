"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Column, Flex, Text } from "@once-ui-system/core";

/**
 * "What does your voice look like?"
 *
 * Reads the microphone with the Web Audio API (AnalyserNode), turns the frequency
 * spectrum into a ring that bends with pitch and swells with loudness, and draws
 * it on a canvas. Everything happens in the browser: no audio is recorded,
 * stored or sent anywhere. A simulated mode produces a synthetic spectrum
 * without touching the microphone at all.
 */

type Mode = "idle" | "mic" | "demo";
type Problem = "denied" | "unsupported" | "no-device" | "other" | null;

const BINS = 128; // half of fftSize 256

function readColor(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}

export default function VoiceVisualizer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const frameRef = useRef<number | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [problem, setProblem] = useState<Problem>(null);
  const [readout, setReadout] = useState({ level: 0, freq: 0 });

  const stop = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current = null;
    if (ctxRef.current && ctxRef.current.state !== "closed") void ctxRef.current.close();
    ctxRef.current = null;
    setMode("idle");
    setReadout({ level: 0, freq: 0 });
  }, []);

  // Always release the microphone when the component goes away.
  useEffect(() => stop, [stop]);

  const draw = useCallback((source: Mode) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const brand = readColor("--brand-solid-strong", "#3b82f6");
    const accent = readColor("--accent-solid-strong", "#06b6d4");
    const bg = readColor("--page-background", "#ffffff");
    const data = new Uint8Array(BINS);
    const sampleRate = ctxRef.current?.sampleRate ?? 44100;
    let lastPaint = 0;
    let lastReadout = 0;
    let t = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const { width, height } = canvas.getBoundingClientRect();
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const frame = (now: number) => {
      frameRef.current = requestAnimationFrame(frame);
      // With reduced motion, update a few times a second instead of every frame.
      if (reduceMotion && now - lastPaint < 250) return;
      lastPaint = now;
      t += reduceMotion ? 0 : 0.01;

      if (source === "mic" && analyserRef.current) {
        analyserRef.current.getByteFrequencyData(data);
      } else {
        // Simulated voice: a few drifting harmonics with a slow "syllable" envelope.
        const env = 0.55 + 0.45 * Math.sin(now / 420) * Math.sin(now / 1300);
        const f0 = 6 + 4 * Math.sin(now / 2100);
        for (let i = 0; i < BINS; i++) {
          let v = 0;
          for (let h = 1; h <= 4; h++) v += Math.exp(-((i - f0 * h) ** 2) / (6 * h)) / h;
          data[i] = Math.min(255, Math.max(0, (v * 230 + Math.random() * 12) * env));
        }
      }

      const { width, height } = canvas.getBoundingClientRect();
      const cx = width / 2;
      const cy = height / 2;
      const base = Math.min(width, height) * 0.22;

      let sum = 0;
      let peak = 0;
      for (let i = 0; i < BINS; i++) {
        sum += data[i];
        if (data[i] > data[peak]) peak = i;
      }
      const level = sum / (BINS * 255);

      // Trails: paint the page colour over the last frame instead of clearing it.
      g.globalAlpha = reduceMotion ? 1 : 0.22;
      g.fillStyle = bg;
      g.fillRect(0, 0, width, height);
      g.globalAlpha = 1;

      // Three rings: the outer ones react to higher frequencies.
      const rings = [
        { color: brand, from: 0, to: 48, gain: 1, width: 3 },
        { color: accent, from: 16, to: 80, gain: 0.7, width: 2 },
        { color: brand, from: 40, to: 128, gain: 0.5, width: 1 },
      ];
      rings.forEach((ring, r) => {
        g.beginPath();
        const points = 96;
        for (let p = 0; p <= points; p++) {
          const angle = (p / points) * Math.PI * 2 + t * (r % 2 ? -1 : 1);
          // Mirror the spectrum so the shape is symmetrical and the seam disappears.
          const k = p <= points / 2 ? p : points - p;
          const bin = ring.from + Math.floor((k / (points / 2)) * (ring.to - ring.from - 1));
          const v = data[bin] / 255;
          const radius = base * (1 + r * 0.35) + v * base * 1.1 * ring.gain + level * base * 0.4;
          const x = cx + Math.cos(angle) * radius;
          const y = cy + Math.sin(angle) * radius;
          if (p === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.closePath();
        g.strokeStyle = ring.color;
        g.lineWidth = ring.width;
        g.stroke();
      });

      // Core: grows with loudness.
      g.beginPath();
      g.arc(cx, cy, base * 0.25 + level * base * 0.9, 0, Math.PI * 2);
      g.fillStyle = accent;
      g.globalAlpha = 0.25 + level * 0.6;
      g.fill();
      g.globalAlpha = 1;

      if (now - lastReadout > 200) {
        lastReadout = now;
        setReadout({
          level: Math.round(level * 100),
          freq: source === "mic" ? Math.round((peak * sampleRate) / (BINS * 2)) : 0,
        });
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    frameRef.current = requestAnimationFrame(frame);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (mode === "idle") return;
    return draw(mode);
  }, [mode, draw]);

  const startMic = async () => {
    setProblem(null);
    if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
      setProblem("unsupported");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true },
        video: false,
      });
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = BINS * 2;
      analyser.smoothingTimeConstant = 0.8;
      // Analyse only: the source is never connected to the speakers or a recorder.
      ctx.createMediaStreamSource(stream).connect(analyser);
      streamRef.current = stream;
      ctxRef.current = ctx;
      analyserRef.current = analyser;
      setMode("mic");
    } catch (err) {
      const name = (err as DOMException)?.name;
      setProblem(
        name === "NotAllowedError" || name === "SecurityError"
          ? "denied"
          : name === "NotFoundError"
            ? "no-device"
            : "other",
      );
    }
  };

  const startDemo = () => {
    setProblem(null);
    setMode("demo");
  };

  const problemText: Record<Exclude<Problem, null>, string> = {
    denied:
      "Microphone access was blocked. You can allow it from your browser's site settings, or try the simulated voice instead.",
    unsupported:
      "This browser can't share a microphone with the page. The simulated voice still works.",
    "no-device": "I couldn't find a microphone. Try the simulated voice instead.",
    other: "Something went wrong starting the microphone. Try the simulated voice instead.",
  };

  return (
    <Column
      fillWidth
      gap="m"
      padding="m"
      radius="l"
      border="neutral-alpha-medium"
      background="surface"
      marginTop="16"
      marginBottom="24"
    >
      <div
        style={{
          position: "relative",
          width: "100%",
          aspectRatio: "4 / 3",
          borderRadius: "var(--radius-m)",
          overflow: "hidden",
          background: "var(--page-background)",
        }}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            mode === "idle"
              ? "Visualiser, waiting to start"
              : "Rings of colour that grow with loudness and ripple with the frequencies of the sound"
          }
          style={{ width: "100%", height: "100%", display: "block" }}
        />
        {mode === "idle" && (
          <Flex
            position="absolute"
            top="0"
            left="0"
            fill
            center
            padding="l"
            style={{ inset: 0 }}
          >
            <Text variant="body-default-s" onBackground="neutral-weak" align="center" wrap="balance">
              Press start, then talk, hum or clap.
            </Text>
          </Flex>
        )}
      </div>

      {mode === "idle" ? (
        <Column gap="12">
          <Text variant="body-default-s" onBackground="neutral-weak">
            The microphone is only used to draw the picture. The sound is analysed in your
            browser, frame by frame, and nothing is recorded, saved or uploaded. It stops the
            moment you press stop or leave the page.
          </Text>
          <Flex gap="8" wrap>
            <Button size="s" prefixIcon="microphone" onClick={startMic} data-border="rounded">
              Use my microphone
            </Button>
            <Button
              size="s"
              variant="secondary"
              prefixIcon="sparkles"
              onClick={startDemo}
              data-border="rounded"
            >
              Try a simulated voice
            </Button>
          </Flex>
          {problem && (
            <Text variant="body-default-s" onBackground="danger-weak" role="alert">
              {problemText[problem]}
            </Text>
          )}
        </Column>
      ) : (
        <Flex gap="16" wrap vertical="center" horizontal="between">
          <Flex gap="20" wrap>
            <Text variant="label-default-s" onBackground="neutral-weak">
              {mode === "mic" ? "Listening" : "Simulated voice"}
            </Text>
            <Text variant="label-default-s" onBackground="neutral-weak">
              Loudness {readout.level}%
            </Text>
            {mode === "mic" && readout.freq > 0 && (
              <Text variant="label-default-s" onBackground="neutral-weak">
                Strongest frequency ~{readout.freq} Hz
              </Text>
            )}
          </Flex>
          <Button
            size="s"
            variant="secondary"
            prefixIcon="stop"
            onClick={stop}
            data-border="rounded"
          >
            Stop
          </Button>
        </Flex>
      )}
    </Column>
  );
}
