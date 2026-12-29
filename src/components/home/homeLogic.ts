/**
 * Behaviour for the homepage, ported from the design export's script.
 * mountHome() wires up every interactive part inside `r` and returns a cleanup.
 * Elements are found by data-k, as in the design, so the markup stays plain.
 */

type Part = { x: number; y: number; w: number; h: number; c: string; k: string };
type Piece = {
  m: number;
  x: number;
  y: number;
  w: number;
  h: number;
  c: string;
  k: string;
  d: number;
  cx: number;
  cy: number;
  a: number;
};
type Module = { x: number; y: number; w: number; h: number; col: number; u: number };
type Pt = [number, number];

const NM = ["Ideas", "Content", "Data", "Analytics", "Code", "Automation"];
const BB = "#BBD9F4";
const G1 = "#2b2b30";
const G2 = "#5a5a62";
const G3 = "#a9a9b0";
const WH = "#ffffff";

export function mountHome(r: HTMLElement, email: string): () => void {
  const q = <T extends HTMLElement = HTMLElement>(k: string) => r.querySelector<T>(`[data-k="${k}"]`)!;
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  const show = (box: HTMLElement, i: number) =>
    [...box.children].forEach((c, j) => c.classList.toggle("on", i === j));
  const offs: Array<() => void> = [];
  const on = <K extends keyof HTMLElementEventMap>(
    el: HTMLElement | Window,
    type: K,
    fn: (e: HTMLElementEventMap[K]) => void,
  ) => {
    el.addEventListener(type, fn as EventListener);
    offs.push(() => el.removeEventListener(type, fn as EventListener));
  };
  let ed = 0;
  let hr = 0;
  let gTimer: number | undefined;

  /* ---------- 8Flamez OS: pick a step, read what happens there ---------- */
  const steps = [...q("steps").children] as HTMLButtonElement[];
  steps.forEach((b) =>
    on(b, "click", () => {
      steps.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
      q("step").textContent = b.dataset.say ?? "";
    }),
  );

  /* ---------- Top: a beam of light that follows the pointer ---------- */
  type Fleck = { x: number; y: number; a: number; k: number; v: number; p: number; b: boolean };
  const rm = q("room");
  const bc = q<HTMLCanvasElement>("beam");
  const bx = bc.getContext("2d")!;
  const lit = q("lit");
  const lns = [...lit.children] as HTMLElement[];
  let BW = 0;
  let BH = 0;
  let F: Fleck[] = [];
  let lx = 0.62;
  let ly = 0.42;
  let tx = 0.62;
  let ty = 0.42;
  let mv = 0;
  let beamOn = true;
  let noise: CanvasPattern | null = null;
  let foot = 0;
  let bm = 0;
  const seedB = () => {
    BW = bc.offsetWidth;
    BH = bc.offsetHeight;
    foot = q("foot").offsetTop - 14;
    const d = Math.min(2, devicePixelRatio || 1);
    bc.width = BW * d;
    bc.height = BH * d;
    bx.setTransform(d, 0, 0, d, 0, 0);
    let seed = 77;
    const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    F = [...Array(Math.round(Math.min(300, (BW * BH) / 3300)))].map(() => ({
      x: R() * BW,
      y: R() * BH,
      a: R() * 6.3,
      k: Math.floor(R() * 6),
      v: 0.3 + R() * 0.7,
      p: R() * 6.3,
      b: R() < 0.22,
    }));
    const grain = document.createElement("canvas");
    grain.width = grain.height = 180;
    const gc = grain.getContext("2d")!;
    const im = gc.createImageData(180, 180);
    for (let i = 0; i < im.data.length; i += 4) {
      const v = R() * 255;
      im.data[i] = im.data[i + 1] = im.data[i + 2] = v;
      im.data[i + 3] = 20;
    }
    gc.putImageData(im, 0, 0);
    noise = bx.createPattern(grain, "repeat");
  };
  const drawB = (now: number) => {
    const t = mq.matches ? 0 : now / 1000;
    if (!mq.matches && now - mv > 3500) {
      tx = 0.58 + Math.sin(t * 0.22) * 0.3;
      ty = 0.45 + Math.sin(t * 0.31 + 1) * 0.2;
    }
    lx += (tx - lx) * 0.06;
    ly += (ty - ly) * 0.06;
    const X = lx * BW;
    const Y = ly * BH;
    const sx = BW * 1.04;
    const sy = -BH * 0.14;
    const an = Math.atan2(Y - sy, X - sx);
    const L = Math.hypot(BW, BH) * 1.3;
    bx.clearRect(0, 0, BW, BH);
    for (let i = 0; i < 16; i++) {
      const w = 0.3 - i * 0.018;
      const g = bx.createRadialGradient(sx, sy, 0, sx, sy, L);
      g.addColorStop(0, "rgba(205,226,246,.075)");
      g.addColorStop(0.55, "rgba(187,217,244,.022)");
      g.addColorStop(1, "rgba(187,217,244,0)");
      bx.fillStyle = g;
      bx.beginPath();
      bx.moveTo(sx, sy);
      bx.arc(sx, sy, L, an - w, an + w);
      bx.fill();
    }
    F.forEach((o) => {
      const x = o.x + Math.sin(t * 0.2 * o.v + o.p) * 26;
      const y0 = o.y + Math.cos(t * 0.17 * o.v + o.p) * 22;
      let q0 = Math.atan2(y0 - sy, x - sx) - an;
      q0 = Math.atan2(Math.sin(q0), Math.cos(q0));
      let k = Math.max(0, Math.min(1, 1.5 - Math.abs(q0) / 0.17));
      k = k * k * (3 - 2 * k);
      const y = y0 + (Math.round(y0 / 34) * 34 - y0) * k;
      bx.save();
      bx.translate(x, y);
      bx.rotate((o.a + t * 0.05 * o.v) * (1 - k));
      bx.globalAlpha =
        (0.13 + 0.6 * k) *
        Math.max(0, Math.min(1, (y - 70) / 50)) *
        Math.max(0, Math.min(1, (foot - y) / 40));
      const C = o.b ? BB : "#e8e8ec";
      bx.fillStyle = C;
      bx.strokeStyle = C;
      bx.lineWidth = 1.5;
      bx.beginPath();
      if (o.k === 0) {
        bx.roundRect(-10, -8, 20, 16, 2);
        bx.stroke();
        bx.fillRect(-6, -3, 11, 1.5);
        bx.fillRect(-6, 1.5, 7, 1.5);
      } else if (o.k === 1) {
        bx.roundRect(-14, -8, 28, 16, 2);
        bx.stroke();
        bx.beginPath();
        bx.moveTo(-3, -4);
        bx.lineTo(4, 0);
        bx.lineTo(-3, 4);
        bx.fill();
      } else if (o.k === 2) {
        [-9, 0, 9].forEach((v) => bx.fillRect(v - 2.5, -2.5, 5, 5));
      } else if (o.k === 3) {
        [6, 11, 8, 16].forEach((h, i) => bx.fillRect(-10 + i * 6, 8 - h, 3.5, h));
      } else if (o.k === 4) {
        bx.fillRect(-14, -1.5, 12, 3);
        bx.fillRect(1, -1.5, 14, 3);
      } else {
        bx.arc(-9, 0, 3.5, 0, 7);
        bx.fill();
        bx.beginPath();
        bx.moveTo(-5, 0);
        bx.lineTo(6, 0);
        bx.stroke();
        bx.beginPath();
        bx.arc(10, 0, 3.5, 0, 7);
        bx.stroke();
      }
      bx.restore();
    });
    if (noise) {
      bx.fillStyle = noise;
      bx.fillRect(0, 0, BW, BH);
    }
    const wr = lit.parentElement!;
    lns.forEach((e) => {
      e.style.setProperty("--lx", (X - wr.offsetLeft - e.offsetLeft).toFixed(0) + "px");
      e.style.setProperty("--ly", (Y - e.offsetTop).toFixed(0) + "px");
    });
  };
  const loopB = (now: number) => {
    drawB(now);
    bm = beamOn && !mq.matches ? requestAnimationFrame(loopB) : 0;
  };
  const goB = () => {
    if (!bm) bm = requestAnimationFrame(loopB);
  };
  const aim = (e: PointerEvent) => {
    if (e.type === "pointermove" && !e.movementX && !e.movementY) return;
    const b = rm.getBoundingClientRect();
    tx = (e.clientX - b.left) / b.width;
    ty = (e.clientY - b.top) / b.height;
    mv = performance.now();
    if (mq.matches) {
      lx = tx;
      ly = ty;
      drawB(0);
    }
  };
  on(rm, "pointermove", aim);
  on(rm, "pointerdown", aim);
  seedB();
  goB();
  const ib = new IntersectionObserver((en) => {
    beamOn = en[0].isIntersecting;
    if (beamOn) goB();
  });
  ib.observe(rm);
  on(window, "resize", () => {
    if (bc.offsetWidth !== BW) {
      seedB();
      goB();
    }
  });

  /* ---------- Hero: six scattered pieces that connect into one system ---------- */
  const cv0 = q<HTMLCanvasElement>("cv");
  const g0 = cv0.getContext("2d")!;
  const rg = q<HTMLInputElement>("rg");
  const all = q<HTMLButtonElement>("all");
  const fontFamily = getComputedStyle(r).fontFamily;
  let edge = 0;
  let goal = 50;
  let pace = 0.1;
  let T: Piece[] = [];
  let M: Module[] = [];
  let CW = 0;
  let CH = 0;
  let S = 1;
  let seen = true;

  const parts = () => {
    const P: Part[][] = [[], [], [], [], [], []];
    const add = (m: number, x: number, y: number, w: number, h: number, c: string, k = "r") =>
      P[m].push({ x, y, w, h, c, k });
    (
      [
        [0, 0, G1],
        [92, 0, BB],
        [0, 74, G2],
        [92, 74, G1],
        [0, 148, WH],
        [92, 148, G2],
      ] as const
    ).forEach((v) => add(0, v[0], v[1], 78, 62, v[2], "n"));
    add(1, 0, 0, 170, 96, WH, "p");
    [G2, BB, G1].forEach((c, i) => add(1, i * 61, 110, 48, 100, c, "v"));
    for (let y = 0; y < 9; y++)
      for (let x = 0; x < 7; x++) {
        const z = (x * 7 + y * 13 + x * y) % 11;
        add(2, x * 25.3, y * 24, 18, 18, z === 3 ? BB : z < 3 ? WH : z < 6 ? G3 : z < 8 ? G2 : G1);
      }
    [62, 96, 80, 124, 108, 164, 210].forEach((h, i) =>
      add(3, i * 25.3, 210 - h, 18, h, i === 6 ? BB : i === 3 ? WH : i % 2 ? G3 : G2),
    );
    (
      [
        [0, 58, 30],
        [16, 40, 70],
        [32, 74, 28],
        [32, 30, 60],
        [48, 52, 40],
        [48, 86, 0],
        [32, 24, 50],
        [16, 62, 0],
        [0, 20, 0],
      ] as const
    ).forEach((v, i) => {
      add(4, v[0], i * 24.6, v[1], 12, i === 2 ? BB : i % 3 ? G3 : WH, "c");
      if (v[2]) add(4, v[0] + v[1] + 8, i * 24.6, v[2], 12, i === 5 ? BB : G2, "c");
    });
    add(5, 50, 0, 70, 42, G2, "o");
    add(5, 0, 84, 70, 42, G1, "o");
    add(5, 100, 84, 70, 42, WH, "o");
    add(5, 50, 168, 70, 42, BB, "k");
    return P;
  };

  const lay = () => {
    CW = cv0.offsetWidth;
    CH = cv0.offsetHeight;
    const d = Math.min(2, devicePixelRatio || 1);
    cv0.width = CW * d;
    cv0.height = CH * d;
    g0.setTransform(d, 0, 0, d, 0, 0);
    const sm = CW <= 900;
    const mg = sm ? 20 : Math.max(48, (CW - 1280) / 2 + 48);
    const N = sm ? 3 : 6;
    const col = (CW - mg * 2) / N;
    S = Math.min(sm ? 1.05 : 1.1, (sm ? col * 0.82 : col * 0.78) / 170);
    const rh = 210 * S + 40;
    const gap = sm ? 40 : 0;
    const top = (CH - (sm ? rh * 2 + gap : rh)) / 2;
    let s = 23;
    const R = () => (s = (s * 16807) % 2147483647) / 2147483647;
    T = [];
    M = [];
    parts().forEach((L, m) => {
      const ox = mg + (m % N) * col;
      const oy = top + Math.floor(m / N) * (rh + gap);
      M.push({ x: ox, y: oy, w: 170 * S, h: 210 * S, col, u: 0 });
      L.forEach((o) => {
        const x = ox + (o.x + o.w / 2) * S;
        const y = oy + (o.y + o.h / 2) * S;
        T.push({
          m,
          x,
          y,
          w: o.w * S,
          h: o.h * S,
          c: o.c,
          k: o.k,
          d: R() * 0.4,
          cx: x + (R() - 0.42) * col * 1.9,
          cy: sm && m > 2 ? oy + R() * (CH - oy - 40) : 50 + R() * (CH - 100),
          a: (R() - 0.5) * 2.4,
        });
      });
    });
  };

  const ez = (v: number) => {
    v = Math.max(0, Math.min(1, v));
    return v * v * (3 - 2 * v);
  };
  const bar = (x: number, y: number, w: number, h: number, q0: number) => {
    g0.beginPath();
    g0.roundRect(x, y, w, h, q0);
    g0.fill();
  };
  const links = (): Pt[][] =>
    M.map((a, i) => {
      const b = M[i + 1];
      if (!b) return null;
      const y = a.y + a.h / 2;
      return b.y === a.y
        ? ([
            [a.x + a.w + 9, y],
            [b.x - 9, b.y + b.h / 2],
          ] as Pt[])
        : ([
            [a.x + a.w / 2, a.y + a.h + 32],
            [a.x + a.w / 2, b.y - 14],
            [b.x + b.w / 2, b.y - 14],
            [b.x + b.w / 2, b.y - 6],
          ] as Pt[]);
    }).filter((p): p is Pt[] => p !== null);
  const along = (p: Pt[], f: number): [number, number, number] => {
    const L = p.slice(1).map((e, i) => Math.hypot(e[0] - p[i][0], e[1] - p[i][1]));
    let z = L.reduce((x, y) => x + y, 0) * f;
    for (let i = 0; i < L.length; i++) {
      if (z <= L[i] || i === L.length - 1) {
        const v = L[i] ? Math.min(1, z / L[i]) : 0;
        return [p[i][0] + (p[i + 1][0] - p[i][0]) * v, p[i][1] + (p[i + 1][1] - p[i][1]) * v, i];
      }
      z -= L[i];
    }
    return [p[0][0], p[0][1], 0];
  };

  const paint = (now?: number) => {
    g0.clearRect(0, 0, CW, CH);
    const P = (edge / 100) * 6;
    M.forEach((o, i) => {
      o.u = Math.max(0, Math.min(1, P - i));
    });
    const K = links();
    g0.lineWidth = 2;
    g0.lineJoin = "round";
    g0.strokeStyle = BB;
    K.forEach((p, i) => {
      const f = ez(M[i + 1].u * 1.6);
      if (!f) return;
      const e = along(p, f);
      g0.beginPath();
      g0.moveTo(p[0][0], p[0][1]);
      for (let j = 1; j <= e[2]; j++) g0.lineTo(p[j][0], p[j][1]);
      g0.lineTo(e[0], e[1]);
      g0.stroke();
    });
    const v5 = M[5];
    const f5 = ez((v5.u - 0.7) / 0.3);
    if (f5) {
      g0.globalAlpha = f5;
      g0.strokeStyle = G3;
      const X = (u: number) => v5.x + u * S;
      const Y = (u: number) => v5.y + u * S;
      g0.beginPath();
      [
        [35, 84],
        [135, 84],
      ].forEach((e) => {
        g0.moveTo(X(85), Y(42));
        g0.lineTo(X(85), Y(63));
        g0.lineTo(X(e[0]), Y(63));
        g0.lineTo(X(e[0]), Y(84));
        g0.moveTo(X(e[0]), Y(126));
        g0.lineTo(X(e[0]), Y(147));
        g0.lineTo(X(85), Y(147));
        g0.lineTo(X(85), Y(168));
      });
      g0.stroke();
      g0.globalAlpha = 1;
    }
    T.forEach((o) => {
      const u = ez((M[o.m].u - o.d) / 0.6);
      const z = 1 - u;
      g0.save();
      g0.globalAlpha = 0.5 + 0.5 * u;
      g0.translate(o.x + (o.cx - o.x) * z, o.y + (o.cy - o.y) * z);
      g0.rotate(o.a * z);
      const w = o.w;
      const h = o.h;
      const q0 = o.k === "c" ? h / 2 : o.k === "o" || o.k === "k" ? 9 * S : 4 * S;
      g0.fillStyle = o.c;
      if (o.k === "p") {
        g0.strokeStyle = WH;
        g0.lineWidth = 2.5;
        g0.beginPath();
        g0.roundRect(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, 8 * S);
        g0.stroke();
        g0.fillStyle = BB;
        g0.beginPath();
        g0.moveTo(-11 * S, -15 * S);
        g0.lineTo(16 * S, 0);
        g0.lineTo(-11 * S, 15 * S);
        g0.fill();
      } else bar(-w / 2, -h / 2, w, h, q0);
      const dk = o.c === WH || o.c === BB;
      if (o.k === "n") {
        g0.fillStyle = dk ? "#050506" : G3;
        bar(-w / 2 + 11 * S, -h * 0.18, w * 0.6, 3.4 * S, 1);
        bar(-w / 2 + 11 * S, h * 0.06, w * 0.38, 3.4 * S, 1);
      }
      if (o.k === "v") {
        g0.fillStyle = dk ? "#050506" : G3;
        bar(-w / 2 + 8 * S, h / 2 - 18 * S, w * 0.55, 3.4 * S, 1);
      }
      if (o.k === "k") {
        g0.strokeStyle = "#050506";
        g0.lineWidth = 4 * S;
        g0.lineCap = "round";
        g0.beginPath();
        g0.moveTo(-10 * S, 0);
        g0.lineTo(-2 * S, 8 * S);
        g0.lineTo(12 * S, -8 * S);
        g0.stroke();
      }
      g0.restore();
    });
    g0.font = `500 ${CW <= 900 ? 15 : 17}px ${fontFamily}`;
    g0.textBaseline = "top";
    M.forEach((o, i) => {
      g0.globalAlpha = ez((o.u - 0.55) / 0.45);
      g0.fillStyle = WH;
      g0.fillText(NM[i], o.x, o.y + o.h + 14);
    });
    g0.globalAlpha = 1;
    if (edge > 99.4 && !mq.matches) {
      g0.fillStyle = WH;
      K.forEach((p, i) => {
        const e = along(p, ((now || 0) / 1500 + i * 0.2) % 1);
        g0.beginPath();
        g0.arc(e[0], e[1], 4, 0, 7);
        g0.fill();
      });
    }
  };

  const step = (now: number) => {
    edge += (goal - edge) * pace;
    if (Math.abs(goal - edge) < 0.05) edge = goal;
    paint(now);
    ed = edge !== goal || (edge === 100 && seen && !mq.matches) ? requestAnimationFrame(step) : 0;
  };
  const wake = () => {
    if (!ed) ed = requestAnimationFrame(step);
  };
  const to = (v: number, p?: number) => {
    goal = Math.max(0, Math.min(100, v));
    pace = p || 0.1;
    const n = Math.floor((goal / 100) * 6 + 0.02);
    rg.setAttribute(
      "aria-valuetext",
      n ? `${n} of 6 connected: ${NM.slice(0, n).join(", ")}` : "Nothing connected yet",
    );
    all.textContent = goal >= 99 ? "Take it apart" : "Connect everything";
    if (mq.matches) {
      edge = goal;
      paint();
    } else wake();
  };

  lay();
  to(50, 0.035);
  if (document.fonts) document.fonts.ready.then(() => paint());
  on(rg, "input", () => to(+rg.value));
  on(rg, "pointermove", (e) => {
    if (e.pointerType === "mouse") {
      const b = rg.getBoundingClientRect();
      const x = ((e.clientX - b.left) / b.width) * 100;
      to(Math.max(0, Math.min(100, ((x - 3) / 92) * 100)));
    }
  });
  on(rg, "pointerleave", () => {
    rg.value = String(Math.round(goal));
  });
  on(all, "click", () => {
    const v = goal >= 99 ? 0 : 100;
    rg.value = String(v);
    to(v, 0.04);
  });
  const io = new IntersectionObserver((en) => {
    seen = en[0].isIntersecting;
    if (seen && edge === 100 && !mq.matches) wake();
  });
  io.observe(cv0);
  on(window, "resize", () => {
    if (cv0.offsetWidth !== CW) {
      lay();
      paint();
    }
  });

  /* ---------- About: a sentence in three languages ---------- */
  const LG = ["en", "fr", "ar"] as const;
  const say = q("say");
  const wd = [...say.querySelectorAll<HTMLButtonElement>("button")];
  const setw = (b: HTMLButtonElement, l: number) => {
    b.dataset.l = String(l);
    b.lang = LG[l];
    b.textContent = b.dataset[LG[l]] ?? "";
    say.dir = wd.every((o) => o.dataset.l === "2") ? "rtl" : "ltr";
  };
  wd.forEach((b) => on(b, "click", () => setw(b, (Number(b.dataset.l) + 1) % 3)));
  on(q("mix"), "click", () => {
    const o = Math.floor(Math.random() * 3);
    wd.forEach((b, i) => setw(b, (Number(b.dataset.l) + 1 + ((i * (o + 1)) % 2)) % 3));
  });

  /* ---------- Videos ---------- */
  const sg = [...q("segs").children] as HTMLButtonElement[];
  let vi = 0;
  const vid = (i: number) => {
    vi = (i + sg.length) % sg.length;
    const b = sg[vi];
    sg.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    show(q("tv"), vi);
    q("vn").textContent = b.dataset.n ?? "";
    q("vt").textContent = b.dataset.t ?? "";
    q("vc").textContent = b.dataset.c ?? "";
    q<HTMLAnchorElement>("vu").href = b.dataset.u ?? "#";
  };
  sg.forEach((b, i) => on(b, "click", () => vid(i)));
  on(q("vp"), "click", () => vid(vi - 1));
  on(q("vx"), "click", () => vid(vi + 1));

  /* ---------- Lab: Find the breakout ---------- */
  const pts = [...r.querySelectorAll<HTMLButtonElement>(".pt")];
  const gl = q("gl") as unknown as SVGPathElement;
  const gm = q("gm");
  let odd = 0;
  let n = 0;
  let wait = false;
  const deal = () => {
    wait = false;
    const ph = Math.random() * 6;
    let o: number;
    do {
      o = 3 + Math.floor(Math.random() * (pts.length - 6));
    } while (o === odd);
    odd = o;
    const gap = Math.max(9, 34 - n * 4);
    const Y = pts.map((_, i) => 60 + Math.sin(i / 3 + ph) * 13 + (Math.random() - 0.5) * 5);
    Y[odd] -= gap;
    pts.forEach((p, i) => {
      p.classList.remove("hit");
      p.style.top = `${Y[i].toFixed(1)}%`;
    });
    gl.setAttribute("d", `M${Y.map((y, i) => `${(40 + i * 41.8).toFixed(0)} ${y.toFixed(1)}`).join("L")}`);
  };
  pts.forEach((p, i) =>
    on(p, "click", () => {
      if (wait) return;
      if (i !== odd) {
        gm.textContent = "That one is close to normal. Look for the jump.";
        return;
      }
      n += 1;
      wait = true;
      p.classList.add("hit");
      q("gs").textContent = String(n);
      gm.textContent =
        n < 3 ? "That is the one. The next is harder to spot." : n < 6 ? "Good eye." : "You could run a channel.";
      gTimer = window.setTimeout(deal, 800);
    }),
  );

  /* ---------- Lab: First three seconds ---------- */
  const h1 = q("h1");
  const h2 = q("h2");
  const hb = q("hb");
  const hm = q("hm");
  const hk = q<HTMLTextAreaElement>("hk");
  const HINT = "Press A to see how much a viewer hears before deciding to stay.";
  const hclear = () => {
    cancelAnimationFrame(hr);
    h1.textContent = "";
    h2.textContent = HINT;
    hb.style.width = "0";
    hm.textContent = "Three seconds, at about 150 words a minute.";
  };
  const hplay = () => {
    const W = hk.value.trim().split(/\s+/).filter(Boolean);
    if (!W.length) {
      hm.textContent = "Type a line first.";
      return;
    }
    cancelAnimationFrame(hr);
    const max = Math.min(W.length, 7);
    const t0 = performance.now();
    const put = (s: number) => {
      const k = Math.min(max, Math.floor(s * 2.5));
      h1.textContent = `${W.slice(0, k).join(" ")} `;
      h2.textContent = s < 3 ? "" : W.slice(k).join(" ");
      hb.style.width = `${Math.min(100, (s / 3) * 100)}%`;
    };
    const run = (t: number) => {
      const s = mq.matches ? 3 : Math.min(3, (t - t0) / 1000);
      put(s);
      if (s < 3) hr = requestAnimationFrame(run);
      else
        hm.textContent =
          W.length > max
            ? `They heard ${max} of your ${W.length} words. Did the reason to stay make it in?`
            : `All ${W.length} words fit. Now check they are worth staying for.`;
    };
    hr = requestAnimationFrame(run);
    hm.textContent = "Playing...";
  };

  /* ---------- Lab: Title squeeze ---------- */
  const TT = [
    "The most expensive knife in the world, and why nobody is allowed to use it",
    "Can you really catch a lie?",
    "I followed ten brand deals from the first email to the final payment",
  ];
  const cl = [...r.querySelectorAll<HTMLElement>(".cl")];
  const tt = q<HTMLInputElement>("tt");
  let ti = 0;
  const tsee = () => {
    const v = tt.value;
    cl.forEach((c) => {
      c.textContent = v || "Your title";
    });
    const cut = cl
      .filter((c) => c.scrollHeight > c.clientHeight + 2)
      .map((c) => (c.dataset.cl === "TV" ? "TV" : (c.dataset.cl ?? "").toLowerCase()));
    q("tm").textContent = !v
      ? ""
      : cut.length
        ? `${v.length} characters. Cut off on ${
            cut.length > 1 ? `${cut.slice(0, -1).join(", ")} and ${cut[cut.length - 1]}` : cut[0]
          }.`
        : `${v.length} characters. It fits everywhere.`;
  };
  on(tt, "input", tsee);

  /* ---------- Lab: What a deal pays ---------- */
  const DK = ["df", "dv", "dh"];
  const dsee = () => {
    const [f, w, h] = DK.map((k) => Math.max(0, Number(q<HTMLInputElement>(k).value) || 0));
    const m = (x: number) => `$${x.toLocaleString("en-US", { maximumFractionDigits: x < 100 ? 2 : 0 })}`;
    q("d1").textContent =
      f && w && h ? `${m((f / w) * 1000)} per 1,000 views. ${m(f / h)} an hour.` : "Fill in all three.";
  };
  DK.forEach((k) => on(q(k), "input", dsee));
  dsee();
  const setd = (a: Array<number | string>) => {
    DK.forEach((k, i) => {
      q<HTMLInputElement>(k).value = String(a[i]);
    });
    dsee();
  };
  const DD = [
    [3000, 150000, 40],
    [800, 20000, 6],
    [12000, 2000000, 120],
  ];
  let di = 0;

  /* ---------- Lab console: tabs, switch, A and B ---------- */
  const tb = [...q("tabs").children] as HTMLButtonElement[];
  const HN = [
    ["plays", "clears"],
    ["shows another", "clears"],
    ["loads an example", "clears"],
    ["deals again", "resets"],
  ];
  let gi = 0;
  const gh = q("gh");
  const game = (i: number) => {
    gi = (i + 4) % 4;
    show(q("scr"), gi);
    tb.forEach((b, k) => b.setAttribute("aria-pressed", String(k === gi)));
    gh.firstChild!.textContent = `A ${HN[gi][0]}`;
    gh.lastChild!.textContent = `B ${HN[gi][1]}`;
    if (gi === 1) tsee();
  };
  tb.forEach((b, i) => on(b, "click", () => game(i)));
  on(q("gp"), "click", () => game(gi - 1));
  on(q("gn"), "click", () => game(gi + 1));
  on(q("ga"), "click", () => {
    if (gi === 0) hplay();
    if (gi === 1) {
      ti = (ti + 1) % TT.length;
      tt.value = TT[ti];
      tsee();
    }
    if (gi === 2) {
      di = (di + 1) % DD.length;
      setd(DD[di]);
    }
    if (gi === 3) {
      clearTimeout(gTimer);
      deal();
    }
  });
  on(q("gb"), "click", () => {
    if (gi === 0) {
      hk.value = "";
      hclear();
      hk.focus();
    }
    if (gi === 1) {
      tt.value = "";
      tsee();
      tt.focus();
    }
    if (gi === 2) {
      setd(["", "", ""]);
      q("df").focus();
    }
    if (gi === 3) {
      clearTimeout(gTimer);
      n = 0;
      q("gs").textContent = "0";
      gm.textContent = "Each point is an upload. One beat the channel's normal. Click it.";
      deal();
    }
  });
  game(0);
  deal();

  /* ---------- Contact: the sentence becomes an email ---------- */
  const form = q<HTMLFormElement>("form");
  on(form, "submit", (e) => {
    e.preventDefault();
    const name = (form.elements.namedItem("n") as HTMLInputElement).value;
    const msg = (form.elements.namedItem("m") as HTMLInputElement).value;
    location.href = `mailto:${email}?subject=${encodeURIComponent(
      `Hello${name ? ` from ${name}` : ""}, via ramla.cc`,
    )}&body=${encodeURIComponent(msg)}`;
  });

  return () => {
    cancelAnimationFrame(bm);
    cancelAnimationFrame(hr);
    cancelAnimationFrame(ed);
    ib.disconnect();
    clearTimeout(gTimer);
    io.disconnect();
    offs.forEach((off) => off());
  };
}
