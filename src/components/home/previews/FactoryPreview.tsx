"use client";

import { useId } from "react";
import { LiveFrame } from "./LiveFrame";

/**
 * Content Factory in one picture: a brand's brief on the left, five creators' takes on
 * it, and the brand's feedback beside two of them. It follows the Monoprix example in
 * the case study. A drawing, not a screenshot: no real videos, creators or comments.
 */

const INK = "#0a0a0b";
const VOLT = "#1642ff";

/** The shopping bag every take is about. Drawn around its own centre. */
function Bag({ x, y, s = 1, r = 0, fill }: { x: number; y: number; s?: number; r?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <path d="M-8 -11V-16A8 8 0 0 1 8 -16V-11" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
      <path d="M-17 -11H17L20 20A3 3 0 0 1 17 23H-17A3 3 0 0 1 -20 20Z" fill={fill} />
    </g>
  );
}

// Each take is drawn on a 96 × 208 vertical video.
const TAKES: { y: number; bg: string; scene: React.ReactNode }[] = [
  {
    // The app, in someone's hand
    y: 158,
    bg: VOLT,
    scene: (
      <>
        <path d="M30 208V166C20 154 16 136 18 112H66C80 116 86 128 86 144V208Z" fill="#f2b48c" />
        <rect x="24" y="44" width="52" height="98" rx="9" fill={INK} />
        <rect x="28" y="50" width="44" height="86" rx="5" fill="#fff" />
        <Bag x={50} y={82} s={0.72} fill="#ff7f6b" />
        <rect x="34" y="110" width="32" height="12" rx="6" fill={VOLT} />
        <path d="M82 132C84 116 80 104 71 98" fill="none" stroke="#f2b48c" strokeWidth="12" strokeLinecap="round" />
      </>
    ),
  },
  {
    // Against the clock
    y: 92,
    bg: "#ffd23f",
    scene: (
      <>
        <circle cx="48" cy="78" r="33" fill="#fff" stroke={INK} strokeWidth="5" />
        <path d="M48 57V78L62 87" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <Bag x={48} y={150} s={0.95} fill={VOLT} />
      </>
    ),
  },
  {
    // Talking to camera
    y: 184,
    bg: "#ff7f6b",
    scene: (
      <>
        <path d="M8 208V166C8 144 26 134 48 134S88 144 88 166V208Z" fill="#fff" />
        <circle cx="48" cy="96" r="25" fill="#8a5a3c" />
        <path d="M22 96C18 62 40 56 52 60C68 58 78 74 74 94C66 88 62 82 58 78C48 86 34 84 28 82C26 88 26 92 22 96Z" fill={INK} />
        <path d="M39 106C44 112 52 112 57 106" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
        <Bag x={66} y={172} s={0.85} r={6} fill="#ffd23f" />
      </>
    ),
  },
  {
    // The extreme close-up
    y: 104,
    bg: "#ffffff",
    scene: <Bag x={56} y={128} s={3.1} r={-9} fill={VOLT} />,
  },
  {
    // Out of the shop, already gone
    y: 168,
    bg: "#8fb0ff",
    scene: (
      <>
        <path d="M0 160H96V208H0Z" fill={INK} opacity=".16" />
        <path d="M8 88H32M4 106H26M12 124H30" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <Bag x={60} y={108} s={1.15} r={14} fill="#fff" />
        <circle cx="50" cy="146" r="7" fill={INK} />
        <circle cx="72" cy="146" r="7" fill={INK} />
      </>
    ),
  },
];

/** The brand's written feedback: a bubble with a heart and two lines. */
function Feedback({ x, y, i }: { x: number; y: number; i: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="cf__say" style={{ ["--i" as string]: i }}>
        <path d="M12 0H92A12 12 0 0 1 104 12V40A12 12 0 0 1 92 52H34L20 66V52H12A12 12 0 0 1 0 40V12A12 12 0 0 1 12 0Z" fill="#fff" stroke={INK} strokeWidth="3" />
        <path d="M24 37C10 27 13 17 19 17C22 17 24 20 24 21C24 20 26 17 29 17C35 17 38 27 24 37Z" fill="#ff5a47" />
        <path d="M48 20H90M48 33H76" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      </g>
    </g>
  );
}

export function FactoryPreview() {
  const clip = `cf${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <LiveFrame
      className="rz-pv-factory"
      note="Illustrative"
      label="Illustration of Content Factory: one brief asks for a video showing how a shopping app saves time, without feeling like an ad. Five creators answer with five different videos, and the brand leaves feedback on two of them."
    >
      <svg className="cf" viewBox="0 -31 800 500">
        <defs>
          <clipPath id={clip}>
            <rect width="96" height="208" rx="13" />
          </clipPath>
        </defs>

        <g transform="rotate(-4 128 254)">
          <rect x="28" y="112" width="204" height="284" rx="14" fill="#fff" />
          <rect x="48" y="134" width="38" height="8" rx="4" fill={VOLT} />
          <text className="cf__brief" x="48" y="184" fill={INK}>
            <tspan x="48">Show how</tspan>
            <tspan x="48" dy="29">the app saves</tspan>
            <tspan x="48" dy="29">you time.</tspan>
            <tspan x="48" dy="46">Don’t make it</tspan>
            <tspan x="48" dy="29">feel like an ad.</tspan>
          </text>
          <path d="M48 364H150" stroke="#c9cad0" strokeWidth="7" strokeLinecap="round" />
        </g>

        {TAKES.map((t, i) => (
          <g key={t.bg} transform={`translate(${264 + i * 104} ${t.y})`}>
            <g className="cf__take" style={{ ["--i" as string]: i }}>
              <g clipPath={`url(#${clip})`}>
                <rect width="96" height="208" fill={t.bg} />
                {t.scene}
                <rect x="10" y="193" width="76" height="5" rx="2.5" fill={INK} opacity=".28" />
                <rect className="cf__bar" x="10" y="193" width="76" height="5" rx="2.5" fill={i === 2 || i === 3 ? INK : "#fff"} />
              </g>
            </g>
          </g>
        ))}

        <Feedback x={392} y={42} i={1} />
        <Feedback x={596} y={54} i={3} />
      </svg>
    </LiveFrame>
  );
}
