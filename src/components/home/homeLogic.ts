/**
 * Behaviour for the homepage, ported from the design export's script.
 * mountHome() wires up every interactive part inside `r` and returns a cleanup.
 * Elements are found by data-k, as in the design, so the markup stays plain.
 */
import { mountLab } from "./labLogic";

const BB = "#BBD9F4";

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

  /* ---------- Lab: the pile of tabs ---------- */
  offs.push(mountLab(r.querySelector<HTMLElement>("#lab")!));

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
    ib.disconnect();
    offs.forEach((off) => off());
  };
}
