"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * An interactive point cloud that rests as a handwritten R signature.
 *
 * On load the R is written stroke by stroke, in pen order. The photo is also
 * sampled into the same points (brighter pixels get more points and sit closer
 * to the viewer), so a click can turn the signature into the portrait, and later
 * clicks into geometric shapes. Each point is a damped spring pulled toward a
 * target; the pointer pushes nearby points away. A few seconds after a click
 * the R is signed again.
 *
 * Canvas 2D, no dependencies. Rendering pauses offscreen and in hidden tabs,
 * the point count adapts to the device and to measured frame time, and reduced
 * motion gets a single still frame.
 */

export type Formation = "portrait" | "sphere" | "torus" | "wave" | "helix";
const FORMATIONS: Formation[] = ["portrait", "sphere", "torus", "wave", "helix"];
const HOLD_MS = 3200;
const PORTRAIT_HOLD_MS = 4500;
// Seconds the pen takes to write the R, on load and when it returns.
const SIGN_S = 1.5;
const RESIGN_S = 1.2;

type Props = {
  src: string;
  alt: string;
  className?: string;
  onFormationChange?: (formation: Formation | null) => void;
  onReady?: () => void;
};

// Small deterministic PRNG so the same photo always produces the same cloud.
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

type Cloud = {
  count: number;
  hx: Float32Array; // home (portrait) position
  hy: Float32Array;
  hz: Float32Array;
  ix: Float32Array; // portrait (photo) position
  iy: Float32Array;
  iz: Float32Array;
  order: Float32Array; // 0–1: how far along the pen path the point's home is
  px: Float32Array; // current position
  py: Float32Array;
  pz: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  vz: Float32Array;
  tx: Float32Array; // formation target
  ty: Float32Array;
  tz: Float32Array;
  phase: Float32Array;
  delay: Float32Array;
  fdelay: Float32Array; // seconds before a point leaves for its formation target
  size: Float32Array;
  bucket: Uint8Array;
  buckets: Uint32Array[];
};

/**
 * Where the person is in the source photo (avatar.jpg), in 0–1 image coordinates.
 * Anything outside this silhouette (the lit signage behind) is ignored.
 */
function silhouette(u: number, v: number) {
  // Head and hair
  const hx = (u - 0.495) / 0.158;
  const hy = (v - 0.445) / 0.188;
  const head = 1 - smoothstep(0.85, 1.05, Math.sqrt(hx * hx + hy * hy));
  // Neck, shoulders and torso widen downwards
  const half = Math.min(0.33, 0.085 + Math.max(0, v - 0.58) * 1.55);
  const torso = v > 0.54 ? 1 - smoothstep(half - 0.03, half + 0.01, Math.abs(u - 0.48)) : 0;
  return Math.max(head, torso);
}

function inFace(u: number, v: number) {
  const fx = (u - 0.5) / 0.095;
  const fy = (v - 0.45) / 0.13;
  return fx * fx + fy * fy < 1;
}

/** Sample the photo into points. Returns positions in a [-1, 1] box. */
function sampleImage(img: HTMLImageElement, target: number): Cloud | null {
  const grid = 300;
  const canvas = document.createElement("canvas");
  canvas.width = grid;
  canvas.height = grid;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  // Square crop around the head and shoulders.
  const crop = { u: 0.1, v: 0.2, size: 0.8 };
  const sw = img.naturalWidth;
  const sh = img.naturalHeight;
  ctx.drawImage(img, sw * crop.u, sh * crop.v, sw * crop.size, sh * crop.size, 0, 0, grid, grid);
  const { data } = ctx.getImageData(0, 0, grid, grid);

  // Pass 1: luminance and silhouette mask.
  const L = new Float32Array(grid * grid);
  const M = new Float32Array(grid * grid);
  const masked: number[] = [];
  for (let y = 0; y < grid; y++) {
    for (let x = 0; x < grid; x++) {
      const k = y * grid + x;
      const i = k * 4;
      L[k] = (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255;
      M[k] = silhouette(crop.u + (x / grid) * crop.size, crop.v + (y / grid) * crop.size);
      if (M[k] > 0.5) masked.push(L[k]);
    }
  }
  if (masked.length < 500) return null;

  // Stretch contrast inside the silhouette (2nd–98th percentile).
  masked.sort((a, b) => a - b);
  const lo = masked[Math.floor(masked.length * 0.02)];
  const hi = masked[Math.floor(masked.length * 0.98)];
  const norm = (l: number) => Math.min(1, Math.max(0, (l - lo) / Math.max(0.05, hi - lo)));

  const rand = mulberry32(7);
  const candidates: { x: number; y: number; l: number }[] = [];

  // Pass 2: weight = tone + edges, so features (glasses, eyes, mouth) hold their shape.
  for (let y = 1; y < grid - 1; y++) {
    for (let x = 1; x < grid - 1; x++) {
      const k = y * grid + x;
      const mask = M[k];
      if (mask < 0.05) continue;
      const u = crop.u + (x / grid) * crop.size;
      const v = crop.v + (y / grid) * crop.size;
      // The neon sign glows brighter than any skin tone; drop it above the chin.
      if (v < 0.47 && (L[k] > 0.7 || L[k - 1] > 0.8 || L[k + 1] > 0.8)) continue;
      const lum = norm(L[k]);
      const gx = L[k + 1] - L[k - 1];
      const gy = L[k + grid] - L[k - grid];
      const edge = Math.min(1, Math.sqrt(gx * gx + gy * gy) * 6);
      const face = inFace(u, v);
      const weight = mask * (0.07 + 0.75 * lum ** 1.25 + edge * (face ? 0.9 : 0.35)) * (face ? 1.5 : 1);
      if (rand() < weight * 0.32) {
        candidates.push({ x: x / grid, y: y / grid, l: Math.min(1, lum + (face ? edge * 0.25 : 0)) });
      }
    }
  }
  const aspect = 1;

  // Shuffle and trim to the budget.
  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
  }
  const count = Math.min(target, candidates.length);

  const cloud: Cloud = {
    count,
    hx: new Float32Array(count),
    hy: new Float32Array(count),
    hz: new Float32Array(count),
    ix: new Float32Array(count),
    iy: new Float32Array(count),
    iz: new Float32Array(count),
    order: new Float32Array(count),
    px: new Float32Array(count),
    py: new Float32Array(count),
    pz: new Float32Array(count),
    vx: new Float32Array(count),
    vy: new Float32Array(count),
    vz: new Float32Array(count),
    tx: new Float32Array(count),
    ty: new Float32Array(count),
    tz: new Float32Array(count),
    phase: new Float32Array(count),
    delay: new Float32Array(count),
    fdelay: new Float32Array(count),
    size: new Float32Array(count),
    bucket: new Uint8Array(count),
    buckets: [],
  };

  const bucketLists: number[][] = [[], [], [], []];
  for (let i = 0; i < count; i++) {
    const c = candidates[i];
    const x = (c.x - 0.5) * 2 * aspect;
    const y = (c.y - 0.5) * 2;
    const z = (c.l - 0.45) * 0.55 + (rand() - 0.5) * 0.04;
    cloud.ix[i] = x;
    cloud.iy[i] = y;
    cloud.iz[i] = z;
    // Start scattered on a wide shell; the pen gathers them on load.
    const theta = rand() * Math.PI * 2;
    const phi = Math.acos(2 * rand() - 1);
    const radius = 2.2 + rand() * 1.4;
    cloud.px[i] = radius * Math.sin(phi) * Math.cos(theta);
    cloud.py[i] = radius * Math.sin(phi) * Math.sin(theta);
    cloud.pz[i] = radius * Math.cos(phi) * 0.4;
    cloud.phase[i] = rand() * Math.PI * 2;
    cloud.delay[i] = rand();
    cloud.size[i] = 0.7 + c.l * 0.95;
    const bucket = c.l > 0.7 ? 3 : c.l > 0.5 ? 2 : c.l > 0.28 ? 1 : 0;
    cloud.bucket[i] = bucket;
    bucketLists[bucket].push(i);
  }
  cloud.buckets = bucketLists.map((list) => Uint32Array.from(list));
  placeSignature(cloud);
  return cloud;
}

/**
 * A handwritten R, as cubic Bézier segments in formation space (x right, y down,
 * roughly -1..1). Strokes are listed in the order a pen would write them: the
 * lead-in and stem, the bowl, the small loop where the bowl meets the stem, the
 * leg with its exit kick, and finally the underline.
 */
type Pt = [number, number];
type Seg = [Pt, Pt, Pt, Pt];
const SIGNATURE: { segs: Seg[]; weight: number }[] = [
  {
    weight: 1,
    segs: [
      // lead-in hook, then the stem rising to the top
      [[-0.74, 0.5], [-0.7, 0.68], [-0.5, 0.7], [-0.42, 0.46]],
      [[-0.42, 0.46], [-0.33, 0.12], [-0.25, -0.42], [-0.16, -0.8]],
      // bowl: over the top and back to the stem
      [[-0.16, -0.8], [0.32, -0.98], [0.66, -0.66], [0.44, -0.34]],
      [[0.44, -0.34], [0.28, -0.1], [-0.06, -0.08], [-0.2, -0.16]],
      // the little loop where the bowl meets the stem
      [[-0.2, -0.16], [-0.34, -0.24], [-0.32, -0.02], [-0.08, -0.04]],
      // leg, kicking out to the right
      [[-0.08, -0.04], [0.16, -0.04], [0.18, 0.42], [0.42, 0.56]],
      [[0.42, 0.56], [0.58, 0.66], [0.74, 0.56], [0.84, 0.38]],
    ],
  },
  {
    // underline, written last and a little lighter
    weight: 0.55,
    segs: [[[-0.8, 0.84], [-0.3, 0.76], [0.35, 0.8], [0.86, 0.7]]],
  },
];

type SignaturePath = { x: Float32Array; y: Float32Array; s: Float32Array; total: number };
let signaturePath: SignaturePath | null = null;

/** Samples the signature into a polyline with cumulative (weighted) arc length. */
function getSignaturePath(): SignaturePath {
  if (signaturePath) return signaturePath;
  const steps = 160;
  const xs: number[] = [];
  const ys: number[] = [];
  const ss: number[] = [];
  let acc = 0;
  for (const stroke of SIGNATURE) {
    // Lifting the pen: the first point of a stroke adds no length, so nothing is
    // placed along the jump from the previous stroke.
    let penDown = false;
    for (const [p0, p1, p2, p3] of stroke.segs) {
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const m = 1 - t;
        const x = m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0];
        const y = m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1];
        if (penDown) {
          const dx = x - xs[xs.length - 1];
          const dy = y - ys[ys.length - 1];
          acc += Math.sqrt(dx * dx + dy * dy) * stroke.weight;
        }
        penDown = true;
        xs.push(x);
        ys.push(y);
        ss.push(acc);
      }
    }
  }
  signaturePath = { x: Float32Array.from(xs), y: Float32Array.from(ys), s: Float32Array.from(ss), total: acc };
  return signaturePath;
}

/** Makes the signature every point's home, ordered by how far along the pen is. */
function placeSignature(cloud: Cloud) {
  const path = getSignaturePath();
  const n = cloud.count;
  const last = path.s.length - 1;
  const nib = -0.6; // pen held at an angle: strokes across it are thicker
  let j = 0;
  for (let i = 0; i < n; i++) {
    const jitter = (cloud.phase[i] / (Math.PI * 2) - 0.5) * 0.8;
    const target = ((i + 0.5 + jitter) / n) * path.total;
    while (j < last && path.s[j + 1] < target) j++;
    const a = Math.max(0, Math.min(last - 1, j));
    const span = path.s[a + 1] - path.s[a];
    const f = span > 0 ? Math.max(0, Math.min(1, (target - path.s[a]) / span)) : 0;
    const x = path.x[a] + (path.x[a + 1] - path.x[a]) * f;
    const y = path.y[a] + (path.y[a + 1] - path.y[a]) * f;
    const dx = path.x[a + 1] - path.x[a];
    const dy = path.y[a + 1] - path.y[a];
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const width = 0.012 + 0.038 * Math.abs(Math.sin(Math.atan2(dy, dx) - nib));
    // spread across the stroke, denser in the middle
    const k = cloud.phase[i] * 3.7;
    const across = (cloud.delay[i] + (k - Math.floor(k)) - 1) * width;
    cloud.hx[i] = x + (-dy / len) * across;
    cloud.hy[i] = y + (dx / len) * across;
    cloud.hz[i] = (cloud.delay[i] - 0.5) * 0.04;
    cloud.order[i] = target / path.total;
  }
}

function setFormation(cloud: Cloud, formation: Formation) {
  const n = cloud.count;
  if (formation === "portrait") {
    cloud.tx.set(cloud.ix);
    cloud.ty.set(cloud.iy);
    cloud.tz.set(cloud.iz);
    for (let i = 0; i < n; i++) cloud.fdelay[i] = cloud.delay[i] * 0.45;
    return;
  }
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const u = i / n;
    let x = 0;
    let y = 0;
    let z = 0;
    cloud.fdelay[i] = cloud.delay[i] * 0.35;
    if (formation === "sphere") {
      const yy = 1 - u * 2;
      const r = Math.sqrt(1 - yy * yy);
      const a = golden * i;
      x = Math.cos(a) * r * 0.82;
      y = yy * 0.82;
      z = Math.sin(a) * r * 0.82;
    } else if (formation === "torus") {
      const a = u * Math.PI * 2 * 47;
      const b = u * Math.PI * 2;
      const R = 0.62;
      const r = 0.24;
      x = (R + r * Math.cos(a)) * Math.cos(b);
      z = (R + r * Math.cos(a)) * Math.sin(b);
      y = r * Math.sin(a);
    } else if (formation === "wave") {
      const side = Math.ceil(Math.sqrt(n));
      const gx = (i % side) / side - 0.5;
      const gz = Math.floor(i / side) / side - 0.5;
      x = gx * 1.9;
      z = gz * 1.9;
      y = Math.sin(gx * 9) * Math.cos(gz * 7) * 0.18 + 0.15;
    } else {
      const strand = i % 2;
      const a = u * Math.PI * 2 * 3 + strand * Math.PI;
      const r = 0.42 + (cloud.phase[i] / (Math.PI * 2)) * 0.08;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
      y = (u - 0.5) * 1.9;
    }
    cloud.tx[i] = x;
    cloud.ty[i] = y;
    cloud.tz[i] = z;
  }
}

export default function ParticlePortrait({ src, alt, className, onFormationChange, onReady }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const state = useRef({
    formation: null as Formation | null,
    formationIndex: 0,
    formationStart: 0,
    releaseAt: 0,
    returnStart: -Infinity,
    trigger: (() => {}) as () => void,
  });
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);

  const handleActivate = useCallback(() => state.current.trigger(), []);
  const callbacks = useRef({ onFormationChange, onReady });
  callbacks.current = { onFormationChange, onReady };

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) {
      setFailed(true);
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const small = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency || 4;
    const budget = small || coarse ? 2600 : cores >= 8 ? 7200 : 5200;
    const dprCap = small || coarse ? 1.5 : 2;

    let cloud: Cloud | null = null;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let raf = 0;
    let running = false;
    let visible = true;
    let start = 0;
    let last = 0;
    let stride = 1; // draw every Nth point when frames get slow
    let slowFrames = 0;
    let colors = ["#1642FF", "#3D6BFF", "#9DB4FF", "#F5F5F5"];

    const pointer = { x: 0, y: 0, active: false, sx: 0, sy: 0 };
    const tilt = { x: 0, y: 0 };
    const cancelled = { value: false };

    const readColors = () => {
      const light = document.documentElement.getAttribute("data-theme") === "light";
      colors = light
        ? ["#6691FF", "#1642FF", "#1235D6", "#0A0A0B"]
        : ["#1642FF", "#3D6BFF", "#9DB4FF", "#F5F5F5"];
    };
    readColors();
    const themeObserver = new MutationObserver(() => {
      readColors();
      if (!running) drawFrame(performance.now(), false);
    });
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      if (!running && cloud) drawFrame(performance.now(), false);
    };

    const drawFrame = (now: number, simulate: boolean) => {
      if (!cloud) return;
      const c = cloud;
      const t = (now - start) / 1000;
      const s = state.current;

      // Release the formation after the hold time.
      if (s.formation && now > s.releaseAt) {
        s.formation = null;
        s.returnStart = now;
        callbacks.current.onFormationChange?.(null);
      }

      const scale = Math.min(width, height) * 0.46;
      const cx = width / 2;
      const cy = height / 2;
      const focal = 2.4;

      // Ease the whole cloud's tilt toward the pointer.
      const targetTiltY = pointer.active ? ((pointer.x - cx) / width) * 0.5 : Math.sin(t * 0.25) * 0.08;
      const targetTiltX = pointer.active ? ((pointer.y - cy) / height) * -0.3 : 0;
      tilt.x += (targetTiltX - tilt.x) * 0.06;
      tilt.y += (targetTiltY - tilt.y) * 0.06;
      // A formation slowly spins; the portrait only sways.
      // Geometric formations slowly spin; the signature and the portrait face the viewer.
      const spin = s.formation && s.formation !== "portrait" ? ((now - s.formationStart) / 1000) * 0.6 : 0;
      const ry = tilt.y + spin;
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const cosX = Math.cos(tilt.x);
      const sinX = Math.sin(tilt.x);

      const inFormation = s.formation !== null;
      const formationAge = (now - s.formationStart) / 1000;
      const returnAge = (now - s.returnStart) / 1000;
      const resigning = returnAge < RESIGN_S + 0.6;
      const radius = Math.min(width, height) * 0.16;
      const radius2 = radius * radius;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      for (let b = 0; b < c.buckets.length; b++) {
        const list = c.buckets[b];
        ctx.fillStyle = colors[b];
        ctx.beginPath();
        for (let k = 0; k < list.length; k += 1) {
          const i = list[k];
          if (simulate) {
            // Pick the target: formation (with a per-point stagger) or the breathing portrait.
            let gx: number;
            let gy: number;
            let gz: number;
            const staggered = inFormation && formationAge > c.fdelay[i];
            // After a formation, points stay put until the pen reaches their spot.
            const waiting = !inFormation && resigning && returnAge < c.order[i] * RESIGN_S;
            if (staggered || waiting) {
              gx = c.tx[i];
              gy = c.ty[i];
              gz = c.tz[i];
            } else {
              const breath = Math.sin(t * 1.1 + c.phase[i]) * 0.012;
              gx = c.hx[i] + breath * 0.4;
              gy = c.hy[i] + breath * 0.6;
              gz = c.hz[i] + breath;
            }
            // On load the pen writes the R: a point waits until the pen reaches it.
            const writing = t < SIGN_S + 1;
            const entering = writing && c.order[i] * SIGN_S + 0.2 > t;
            const k1 = entering
              ? 0
              : staggered
                ? s.formation === "portrait"
                  ? 0.045
                  : 0.028
                : writing || resigning
                  ? 0.07
                  : 0.05;
            c.vx[i] = (c.vx[i] + (gx - c.px[i]) * k1) * 0.86;
            c.vy[i] = (c.vy[i] + (gy - c.py[i]) * k1) * 0.86;
            c.vz[i] = (c.vz[i] + (gz - c.pz[i]) * k1) * 0.86;
          }

          // Rotate (Y then X) and project.
          const x0 = c.px[i];
          const y0 = c.py[i];
          const z0 = c.pz[i];
          const x1 = x0 * cosY + z0 * sinY;
          const z1 = -x0 * sinY + z0 * cosY;
          const y1 = y0 * cosX - z1 * sinX;
          const z2 = y0 * sinX + z1 * cosX;
          const persp = focal / (focal - z2);
          const sx = cx + x1 * scale * persp;
          const sy = cy + y1 * scale * persp;

          if (simulate && pointer.active) {
            const dx = sx - pointer.sx;
            const dy = sy - pointer.sy;
            const d2 = dx * dx + dy * dy;
            if (d2 < radius2 && d2 > 0.01) {
              const d = Math.sqrt(d2);
              const force = (1 - d / radius) ** 2 * 0.045;
              c.vx[i] += (dx / d) * force;
              c.vy[i] += (dy / d) * force;
              c.vz[i] += force * 0.6;
            }
          }

          if (simulate) {
            c.px[i] += c.vx[i];
            c.py[i] += c.vy[i];
            c.pz[i] += c.vz[i];
          }

          if (k % stride !== 0) continue;
          const size = c.size[i] * persp * (width < 500 ? 1.15 : 1.35);
          ctx.rect(sx - size / 2, sy - size / 2, size, size);
        }
        ctx.fill();
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = now - (last || now);
      last = now;
      // Adapt: if frames stay slow, draw fewer points.
      if (dt > 24) slowFrames++;
      else slowFrames = Math.max(0, slowFrames - 1);
      if (slowFrames > 45 && stride < 3) {
        stride++;
        slowFrames = 0;
      }
      drawFrame(now, true);
    };

    const play = () => {
      if (running || !cloud || reduceMotion.matches || !visible || document.hidden) return;
      running = true;
      last = 0;
      raf = requestAnimationFrame(loop);
    };
    const pause = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const toLocal = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.sx = pointer.x;
      pointer.sy = pointer.y;
    };
    const onMove = (event: PointerEvent) => {
      toLocal(event);
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    state.current.trigger = () => {
      if (!cloud || reduceMotion.matches) return;
      const s = state.current;
      const formation = FORMATIONS[s.formationIndex % FORMATIONS.length];
      s.formationIndex++;
      setFormation(cloud, formation);
      s.formation = formation;
      s.formationStart = performance.now();
      s.releaseAt = s.formationStart + (formation === "portrait" ? PORTRAIT_HOLD_MS : HOLD_MS);
      callbacks.current.onFormationChange?.(formation);
      play();
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) play();
        else pause();
      },
      { threshold: 0.05 },
    );
    const onVisibility = () => (document.hidden ? pause() : play());
    const onMotionChange = () => {
      if (reduceMotion.matches) {
        pause();
        settle();
      } else play();
    };

    // Put every point on its portrait position (used for reduced motion).
    const settle = () => {
      if (!cloud) return;
      cloud.px.set(cloud.hx);
      cloud.py.set(cloud.hy);
      cloud.pz.set(cloud.hz);
      cloud.vx.fill(0);
      cloud.vy.fill(0);
      cloud.vz.fill(0);
      drawFrame(performance.now(), false);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    resize();

    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      const build = () => {
        if (cancelled.value) return;
        cloud = sampleImage(img, budget);
        if (!cloud || cloud.count < 200) {
          setFailed(true);
          return;
        }
        start = performance.now();
        setReady(true);
        callbacks.current.onReady?.();
        if (reduceMotion.matches) settle();
        else play();
      };
      // Sampling is cheap, but keep it off the critical path of the first paint.
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number })
        .requestIdleCallback;
      if (ric) ric(build, { timeout: 400 });
      else window.setTimeout(build, 60);
    };
    img.onerror = () => setFailed(true);
    img.src = src;

    wrap.addEventListener("pointermove", onMove);
    wrap.addEventListener("pointerdown", onMove);
    wrap.addEventListener("pointerleave", onLeave);
    wrap.addEventListener("pointercancel", onLeave);
    io.observe(wrap);
    document.addEventListener("visibilitychange", onVisibility);
    reduceMotion.addEventListener("change", onMotionChange);

    return () => {
      cancelled.value = true;
      pause();
      ro.disconnect();
      io.disconnect();
      themeObserver.disconnect();
      wrap.removeEventListener("pointermove", onMove);
      wrap.removeEventListener("pointerdown", onMove);
      wrap.removeEventListener("pointerleave", onLeave);
      wrap.removeEventListener("pointercancel", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      reduceMotion.removeEventListener("change", onMotionChange);
    };
  }, [src]);

  return (
    <div ref={wrapRef} className={className} data-ready={ready || undefined} data-failed={failed || undefined}>
      {failed ? (
        // Static fallback: the photo itself, art-directed to sit with the rest of the hero.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="rz-portrait__fallback" />
      ) : (
        <>
          <canvas ref={canvasRef} className="rz-portrait__canvas" aria-hidden="true" />
          <button type="button" className="rz-portrait__hit" onClick={handleActivate}>
            <span className="rz-visually-hidden">
              A handwritten R signature drawn in particles. Activate to turn the particles into the portrait photo, then into shapes; the signature is written again after a few seconds.
            </span>
          </button>
        </>
      )}
    </div>
  );
}
