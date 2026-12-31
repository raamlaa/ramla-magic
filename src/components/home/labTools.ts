/**
 * The six working tools inside the Lab's blue tabs. Everything happens in the
 * browser: nothing typed or picked here is stored or sent anywhere.
 */
import { WORDS_HEARD, automation, deal, meetings, money, plain, revenue, words } from "./labMath";

type Ctx = {
  lab: HTMLElement;
  signal: AbortSignal;
  calm: MediaQueryList;
  announce: (text: string, wait?: number) => void;
};
type Tool = { reset: () => void; leave?: () => void };
export type Tools = { reset: () => void; leave: () => void };

type Field = HTMLInputElement | HTMLSelectElement;
const el = (tag: string, text = "", cls = "") => {
  const e = document.createElement(tag);
  e.textContent = text;
  if (cls) e.className = cls;
  return e;
};
const part = <T extends HTMLElement = HTMLElement>(form: HTMLElement, k: string) =>
  form.querySelector<T>(`[data-l="${k}"]`)!;

export function mountTools(ctx: Ctx): Tools {
  const form = (id: string) => ctx.lab.querySelector<HTMLFormElement>(`[data-tool="${id}"]`)!;
  const tools: Tool[] = [
    hook(form("hook"), ctx),
    feed(form("feed"), ctx),
    calculator(form("rpm"), ctx, showRevenue),
    calculator(form("deal"), ctx, showDeal, (f) => {
      // The next tiny revision is on the house, apparently.
      f.set("hours", (f.maybe("hours") ?? 0) + 2);
    }),
    calculator(form("lazy"), ctx, showAutomation),
    calculator(form("meet"), ctx, showMeetings),
  ];
  return {
    reset: () => tools.forEach((t) => t.reset()),
    leave: () => tools.forEach((t) => t.leave?.()),
  };
}

/* ---------- Calculators ---------- */
type Values = {
  num: (k: string) => number;
  text: (k: string) => string;
  maybe: (k: string) => number | null;
  set: (k: string, v: number) => void;
};
type Show = (v: Values, out: HTMLElement) => string;

/** Reads the form, checks it, and shows a result or says what is missing. Never shows a half-answer. */
function calculator(form: HTMLFormElement, ctx: Ctx, show: Show, more?: (v: Values) => void): Tool {
  const out = part(form, "out");
  const note = part(form, "note");
  const field = (k: string) => form.querySelector<Field>(`[data-f="${k}"]`)!;
  const numbers = [...form.querySelectorAll<HTMLInputElement>("input[type=number]")];
  const go = form.querySelector<HTMLButtonElement>(".lb-go")!;
  const values: Values = {
    num: (k) => Number(field(k).value),
    text: (k) => field(k).value.trim(),
    maybe: (k) => {
      const i = field(k) as HTMLInputElement;
      return i.value !== "" && i.validity.valid ? Number(i.value) : null;
    },
    set: (k, v) => {
      field(k).value = String(v);
    },
  };
  const name = (i: HTMLInputElement) => i.closest("label")!.firstChild!.textContent!.trim();
  const check = () => {
    const bad = numbers.filter((i) => i.value === "" || !i.validity.valid);
    numbers.forEach((i) => (bad.includes(i) ? i.setAttribute("aria-invalid", "true") : i.removeAttribute("aria-invalid")));
    return bad;
  };
  const run = (speak: boolean) => {
    const bad = check();
    out.classList.remove("lb-stale");
    out.replaceChildren();
    if (bad.length) {
      const top = Number(bad[0].max);
      const whole = bad[0].step === "1" ? "a whole number" : "a number";
      note.textContent =
        top > 1e6 && bad[0].validity.rangeOverflow
          ? `Check “${name(bad[0])}”. That number is too big for this one.`
          : `Check “${name(bad[0])}”. It takes ${whole}${top <= 1e6 ? ` from 0 to ${plain(top)}` : ", zero or more"}.`;
      if (speak) {
        ctx.announce(note.textContent);
        bad[0].focus();
      }
      return;
    }
    note.textContent = "";
    const said = show(values, out);
    if (speak) ctx.announce(said);
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    run(true);
  }, { signal: ctx.signal });
  form.addEventListener("input", (e) => {
    const f = e.target as Field;
    if (f.dataset.f === "currency" || f.dataset.f === "keep") {
      if (!check().length) run(false);
      if (f.dataset.f === "keep") {
        part(form, "kept").textContent = `${f.value}%`;
        ctx.announce(out.querySelector(".lb-kept")?.textContent ?? "", 600);
      }
      return;
    }
    check();
    out.classList.add("lb-stale");
    note.textContent = `Changed. Press “${go.textContent}” for the new answer.`;
  }, { signal: ctx.signal });
  if (more)
    part(form, "more").addEventListener("click", () => {
      more(values);
      run(true);
    }, { signal: ctx.signal });
  const reset = () => {
    form.reset();
    const kept = form.querySelector('[data-l="kept"]');
    if (kept) kept.textContent = "0%";
    run(false);
  };
  part(form, "reset").addEventListener("click", () => {
    reset();
    ctx.announce("Example reset.");
  }, { signal: ctx.signal });
  run(false);
  return { reset };
}

const big = (...lines: string[]) => {
  const p = el("p", "", lines.some((t) => /\d\S{12}/.test(t)) ? "lb-big lb-long" : "lb-big");
  lines.forEach((t) => p.append(el("span", t), " "));
  return p;
};
const line = (text: string, cls = "lb-res") => el("p", text, cls);

const showRevenue: Show = (v, out) => {
  const views = v.num("views");
  const [a, b] = ["a", "b"].map((k) => ({
    name: `${v.text(`${k}Format`)}, ${v.text(`${k}Place`)}`,
    usd: revenue(views, v.num(`${k}Rpm`)),
  }));
  const sides = el("div", "", "lb-sides");
  [a, b].forEach((s) => {
    const d = el("div");
    d.append(big(money(s.usd)), line(s.name));
    sides.append(d);
  });
  const same = money(a.usd) === money(b.usd);
  const which = views === 1e6 ? "Same million views." : "Same views.";
  // The gap comes from the two amounts as shown, to the cent.
  const gap = Math.abs(Math.round(a.usd * 100) - Math.round(b.usd * 100)) / 100;
  const close = gap < 1 || gap < Math.max(a.usd, b.usd) * 0.1;
  const end = same
    ? `${which} Same rent money.`
    : `${which} ${close ? "Almost the same" : "Very different"} rent money. ${money(gap)} apart.`;
  out.append(sides, line(end));
  return `${a.name}: ${money(a.usd)}. ${b.name}: ${money(b.usd)}. ${end}`;
};

const showDeal: Show = (v, out) => {
  const cur = v.text("currency");
  const d = { fee: v.num("fee"), costs: v.num("costs"), commission: v.num("commission"), hours: v.num("hours") };
  const r = deal(d);
  const cash = (x: number) => money(x, cur);
  const rate = r.hourly === null ? "" : `${cash(r.hourly)}/hour`;
  const sum = el("dl", "", "lb-sum");
  [
    ["Fee", cash(d.fee)],
    ["Direct costs", cash(-d.costs)],
    [`Commission, ${plain(d.commission, 2)}%`, cash(-r.cut)],
    ["Yours before tax", cash(r.net)],
  ].forEach(([k, x]) => {
    const row = el("div");
    row.append(el("dt", k), el("dd", x));
    sum.append(row);
  });
  const end = rate ? "Now add the “one last tiny revision.”" : "Add your hours to see what an hour of this pays.";
  const top = el("div", "", "lb-pair");
  top.append(rate ? big(rate) : big(cash(r.net)), sum);
  out.append(top, line(end));
  return `${cash(r.net)} before tax. ${rate} ${end}`;
};

const showAutomation: Show = (v, out) => {
  const a = automation({
    minutes: v.num("minutes"),
    runs: v.num("runs"),
    weeks: v.num("weeks"),
    hourly: v.num("hourly"),
    saved: v.num("saved"),
    setup: v.num("setup"),
    upkeep: v.num("upkeep"),
  });
  const hrs = (x: number) => `${plain(x)} ${plain(x) === "1" ? "hour" : "hours"}`;
  const head = `${hrs(a.hours)} a year. You could get ${plain(a.back)} back.`;
  const value = `Estimated first-year value after costs is ${money(a.value)}.`;
  const even =
    a.breakEven === null
      ? "No break-even at these settings."
      : a.breakEven === 0
        ? "Nothing to set up, so it’s ahead from day one."
        : a.breakEven < 1
          ? "Breaks even in the first month."
          : `Breaks even after about ${plain(a.breakEven)} ${plain(a.breakEven) === "1" ? "month" : "months"}.`;
  if (v.text("task")) out.append(line(v.text("task"), "lb-task"));
  out.append(big(head), line(`${value} ${even}`), line("That’s what your time is worth, not cash landing in your account.", "lb-small"));
  return `${head} ${value} ${even}`;
};

const showMeetings: Show = (v, out) => {
  const keep = v.num("keep");
  const m = meetings({
    people: v.num("people"),
    minutes: v.num("minutes"),
    hourly: v.num("hourly"),
    perWeek: v.num("perWeek"),
    weeks: v.num("weeks"),
    reading: v.num("reading"),
    keep,
  });
  const head = [`${money(m.each)} per meeting.`, `${money(m.yearly)} a year.`];
  const what = m.saved < 0 ? "extra time value spent" : "potential time value saved";
  const when = keep === 0 ? "every meeting were replaced" : `you keep ${plain(keep)}% as meetings`;
  const saved = `${money(Math.abs(m.saved))} of ${what} if ${when}.`;
  out.append(big(...head), line(saved, "lb-res lb-kept"));
  if (m.saved < 0) out.append(line("The message costs more than the meeting. Book the room."));
  return `${head.join(" ")} ${saved}`;
};

/* ---------- 01: three seconds of your opening line ---------- */
const OTHER_OPENING = "No chef is allowed to touch this knife.";

function hook(form: HTMLFormElement, ctx: Ctx): Tool {
  const input = form.querySelector("textarea")!;
  const say = part(form, "say");
  const track = part(form, "track");
  const note = part(form, "note");
  let raf = 0;
  const paint = (heard: number) => {
    const w = words(input.value);
    const m = el("mark", w.slice(0, heard).join(" "));
    say.replaceChildren(...(heard && w.length ? [m, " "] : []), w.slice(heard).join(" "));
    return w.length;
  };
  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const finish = () => {
    stop();
    const n = paint(WORDS_HEARD);
    track.style.width = n ? "100%" : "0";
    note.textContent = !n
      ? "Type a line first."
      : n > WORDS_HEARD
        ? `They heard about ${WORDS_HEARD} of your ${n} words. Did the reason to stay make it in?`
        : n === 1
          ? "They heard your one word. Was it a good one?"
          : `They heard ${n === 2 ? "both" : `all ${n}`} of your words. Did the reason to stay make it in?`;
    return n;
  };
  const tell = () => {
    const n = finish();
    ctx.announce(n ? `They heard: ${say.querySelector("mark")?.textContent} ${note.textContent}` : note.textContent!);
  };
  // Back to the start, with nothing heard yet.
  const rewind = () => {
    stop();
    const n = paint(0);
    track.style.width = "0";
    note.textContent = n ? "Press play and see what makes it in." : "Type a line first.";
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    stop();
    if (!words(input.value).length) {
      tell();
      input.focus();
      return;
    }
    if (ctx.calm.matches) return tell();
    const t0 = performance.now();
    note.textContent = "Playing.";
    const step = (t: number) => {
      const s = Math.min(3, Math.max(0, t - t0) / 1000);
      paint(Math.min(WORDS_HEARD, Math.floor(s * 2.5)));
      track.style.width = `${(s / 3) * 100}%`;
      if (s < 3) raf = requestAnimationFrame(step);
      else tell();
    };
    raf = requestAnimationFrame(step);
  }, { signal: ctx.signal });
  input.addEventListener("input", rewind, { signal: ctx.signal });
  part(form, "other").addEventListener("click", () => {
    input.value = OTHER_OPENING;
    rewind();
    ctx.announce(`New opening: ${OTHER_OPENING} Press play.`);
  }, { signal: ctx.signal });
  const reset = () => {
    form.reset();
    finish();
  };
  part(form, "reset").addEventListener("click", () => {
    reset();
    ctx.announce("Example reset.");
  }, { signal: ctx.signal });
  ctx.signal.addEventListener("abort", stop);
  finish();
  return {
    reset,
    leave: () => {
      if (raf) finish();
    },
  };
}

/* ---------- 02: your video in a feed ---------- */
// Little drawings, so nobody's real thumbnail is used as a sample.
const art = (inner: string) => `<svg viewBox="0 0 160 90" aria-hidden="true" preserveAspectRatio="xMidYMid slice">${inner}</svg>`;
const DAY = art(
  `<path fill="#ff7f6b" d="M0 0h160v90H0z"/><g transform="rotate(-5 80 45)"><rect x="42" y="9" width="76" height="84" rx="5" fill="#fff"/><path d="M42 24h76" stroke="#050506" stroke-width="5"/><path d="M52 38h40M52 50h54M52 62h32M52 74h46" stroke="#c8c8ce" stroke-width="6" stroke-linecap="round"/><path d="M50 36l58 42M108 34L52 80" stroke="#050506" stroke-width="7" stroke-linecap="round"/></g>`,
);
const ROOM = art(
  `<path fill="#1a1a1d" d="M0 0h160v90H0z"/><path fill="#f3ad33" d="M80 14l46 76H34z"/><path d="M80 0v12" stroke="#fff" stroke-width="3"/><circle cx="80" cy="15" r="6" fill="#fff"/><path d="M66 82V56h28v26M66 70h28" fill="none" stroke="#1a1a1d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`,
);
const MAP = art(
  `<path fill="#bbd9f4" d="M0 0h160v90H0z"/><path d="M-5 66L60 40l30 18 75-34M40-5l22 100M112-5l-14 100" fill="none" stroke="#fff" stroke-width="7"/><path d="M108 66s-19-19-19-32a19 19 0 0138 0c0 13-19 32-19 32z" fill="#050506"/><circle cx="108" cy="34" r="8" fill="#ffee52"/>`,
);
const BLANK = art(`<path fill="#c8c8ce" d="M0 0h160v90H0z"/><path d="M68 28l30 17-30 17z" fill="#fff"/>`);
const MADE_UP = [
  { title: "I spent one night in a room with absolutely no sound", channel: "A Made-Up Channel", views: "2.4M", art: ROOM },
  { title: "We hid $100 in this city. It took them nine days", channel: "Also Not Real", views: "870K", art: MAP },
];

function feed(form: HTMLFormElement, ctx: Ctx): Tool {
  const title = form.querySelector<HTMLInputElement>('[data-f="title"]')!;
  const channel = form.querySelector<HTMLInputElement>('[data-f="channel"]')!;
  const file = form.querySelector<HTMLInputElement>('[data-f="thumb"]')!;
  const box = part(form, "feed");
  const ask = part(form, "ask");
  const note = part(form, "note");
  const full = part(form, "full");
  const views = [...form.querySelectorAll<HTMLButtonElement>("button[data-view]")];
  const home = innerWidth < 760 ? "phone" : "desktop";
  let spot = 1;
  let url = "";
  let drawing = DAY;

  const release = () => {
    if (url) URL.revokeObjectURL(url);
    url = "";
  };
  const thumb = () => {
    const s = el("span", "", "lb-th");
    if (!url) {
      s.innerHTML = drawing;
      return s;
    }
    const img = new Image();
    img.alt = "";
    img.onerror = () => {
      release();
      drawing = BLANK;
      s.innerHTML = BLANK;
      note.textContent = "That file didn’t open as an image, so here’s a blank one.";
      ctx.announce(note.textContent);
    };
    img.src = url;
    s.append(img);
    return s;
  };
  const card = (head: string, by: string, count: string, pic: HTMLElement, mine: boolean) => {
    const b = el("button", "", "lb-card") as HTMLButtonElement;
    b.type = "button";
    b.setAttribute("aria-pressed", "false");
    if (mine) b.dataset.mine = "";
    const text = el("span", "", "lb-meta");
    text.append(el("span", head, "lb-ttl"), el("span", by), el("span", `${count} pretend views`));
    b.append(pic, text);
    return b;
  };
  const cut = () => {
    const t = box.querySelector<HTMLElement>("[data-mine] .lb-ttl");
    if (!t || !t.clientHeight || full.getAttribute("aria-pressed") === "true") return;
    if (!title.value.trim()) {
      note.textContent = "Type a title first.";
      return;
    }
    note.textContent =
      t.scrollHeight > t.clientHeight + 2
        ? "Your title gets cut off here. Anything after the dots is a secret."
        : "Your whole title fits here.";
  };
  const draw = () => {
    const cards = MADE_UP.map((m) => {
      const pic = el("span", "", "lb-th");
      pic.innerHTML = m.art;
      return card(m.title, m.channel, m.views, pic, false);
    });
    cards.splice(spot, 0, card(title.value.trim() || "Your title goes here", channel.value.trim() || "Your channel", "0", thumb(), true));
    box.replaceChildren(...cards);
    ask.textContent = "Which one did you notice first?";
    cut();
  };
  const shuffle = () => {
    spot = (spot + 1 + Math.floor(Math.random() * 2)) % 3;
    draw();
  };
  const view = (v: string) => {
    box.dataset.view = v;
    views.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.view === v)));
    cut();
  };
  const expand = (onNow: boolean) => {
    full.setAttribute("aria-pressed", String(onNow));
    box.classList.toggle("lb-full", onNow);
    if (onNow) note.textContent = "Full titles. A real feed won’t be this generous.";
    else cut();
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!title.value.trim()) {
      ask.textContent = "Give your video a title first.";
      ctx.announce(ask.textContent);
      title.focus();
      return;
    }
    shuffle();
    ctx.announce("Your video is in the feed. Which one did you notice first?");
  }, { signal: ctx.signal });
  // Typing changes your card in place, so you can watch where the title gets cut.
  [title, channel].forEach((i) => i.addEventListener("input", draw, { signal: ctx.signal }));
  file.addEventListener("change", () => {
    release();
    drawing = DAY;
    const f = file.files?.[0];
    if (f) url = URL.createObjectURL(f);
    draw();
  }, { signal: ctx.signal });
  box.addEventListener("click", (e) => {
    const b = (e.target as Element).closest<HTMLElement>(".lb-card");
    if (!b) return;
    [...box.children].forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
    const said =
      "mine" in b.dataset
        ? "You picked yours. Now try it with a different title."
        : "Something else got your attention. What did it promise?";
    const again = el("button", "Another round", "lb-link") as HTMLButtonElement;
    again.type = "button";
    again.addEventListener("click", () => {
      shuffle();
      ctx.announce("Shuffled. Which one did you notice first?");
      (box.firstElementChild as HTMLElement).focus({ preventScroll: true });
    }, { signal: ctx.signal });
    ask.replaceChildren(`${said} `, again);
    ctx.announce(said);
  }, { signal: ctx.signal });
  views.forEach((b) => b.addEventListener("click", () => view(b.dataset.view!), { signal: ctx.signal }));
  full.addEventListener("click", () => expand(full.getAttribute("aria-pressed") !== "true"), { signal: ctx.signal });
  // The tab may be hidden when it is first drawn, so check the title again once it has a size.
  const ro = new ResizeObserver(cut);
  ro.observe(box);
  ctx.signal.addEventListener("abort", () => {
    ro.disconnect();
    release();
  });

  const reset = () => {
    form.reset();
    release();
    drawing = DAY;
    spot = 1;
    draw();
    expand(false);
    view(home);
  };
  part(form, "reset").addEventListener("click", () => {
    reset();
    ctx.announce("Example reset.");
  }, { signal: ctx.signal });
  reset();
  return { reset };
}
