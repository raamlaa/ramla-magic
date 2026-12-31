/**
 * Behaviour for the homepage Lab: a pile of 20 question tabs over one panel.
 * mountLab() wires up the section and returns a cleanup. Elements are found by
 * data-l. Content and markup are in labTabs.ts, the tools in labTools.ts and the
 * styles in resources/home-lab.css.
 */
import { BAR, FIRST, GROUPS, JITTER, JOKES, LEAN, LIST, need, type Kind, type LabTab } from "./labTabs";
import { mountTools } from "./labTools";

const JOKE_MS = 3200;
const MAX_TAB = 420;

export function mountLab(lab: HTMLElement): () => void {
  const q = <T extends HTMLElement = HTMLElement>(k: string) => lab.querySelector<T>(`[data-l="${k}"]`)!;
  const [all, stage, pile, box, bar, msg, undo, left, next, end, live, cross] = [
    "all", "stage", "pile", "box", "bar", "msg", "undo", "left", "next", "end", "live", "close",
  ].map((k) => q(k));
  const picker = lab.querySelector<HTMLSelectElement>("#lab-pick")!;
  const wide = matchMedia("(min-width: 760px)");
  const four = matchMedia("(min-width: 1181px)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");

  const stop = new AbortController();
  const { signal } = stop;
  const timers = new Set<number>();
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };
  let quiet = 0;
  const announce = (text: string, wait = 0) => {
    clearTimeout(quiet);
    live.textContent = ""; // so the same sentence twice in a row is still read out
    quiet = later(() => {
      live.textContent = text;
    }, Math.max(60, wait));
  };

  const info = new Map(LIST.map((t) => [t.n, t]));
  const tabOf = new Map(LIST.map((t) => [t.n, lab.querySelector<HTMLButtonElement>(`#lab-tab-${t.n}`)!]));
  const panelOf = new Map(LIST.map((t) => [t.n, lab.querySelector<HTMLElement>(`#lab-panel-${t.n}`)!]));
  const tools = mountTools({ lab, signal, calm, announce });

  /* ---------- State: which are open, and which one is selected ---------- */
  let open = LIST.map((t) => t.n);
  let cur = FIRST;
  const kind = (n: number) => info.get(n)!.kind;

  /* ---------- Laying out the pile ---------- */
  let rows: number[][] = [];
  const text = (n: number) => tabOf.get(n)!.querySelector<HTMLElement>(".lb-tx")!;
  const layout = () => {
    if (!open.length) return;
    // Phones get up to three long rows that scroll sideways. Wider screens fill the width.
    const per = four.matches ? 4 : wide.matches ? 3 : Math.max(2, Math.ceil(open.length / 3));
    const rest = open.length % per || per;
    rows = [open.slice(0, rest)];
    for (let i = rest; i < open.length; i += per) rows.push(open.slice(i, i + per));

    const small = four.matches ? 1 : 0.88;
    // On a phone the selected tab and its close button have to fit on the screen.
    const cap = wide.matches ? MAX_TAB : Math.min(MAX_TAB, stage.clientWidth - 24);
    const wants = new Map(open.map((n) => [n, need(info.get(n) as LabTab) * small]));
    for (let pass = 0; pass < 12; pass++) {
      const sum = (r: number[]) => r.reduce((s, n) => s + wants.get(n)!, 0);
      const room = wide.matches
        ? stage.clientWidth
        : Math.max(stage.clientWidth - 40, ...rows.map((r) => Math.ceil(sum(r))));
      pile.style.width = `${room}px`;
      rows.forEach((r) => {
        const share = room / sum(r);
        let used = 0;
        r.forEach((n, i) => {
          const s = tabOf.get(n)!.style;
          const fill = Math.floor(wants.get(n)! * share);
          // The last tab takes what is left of the line, unless that makes it too wide for a phone.
          const filler = r.length === per && i === r.length - 1 && fill <= cap;
          const w = filler ? Math.min(room - used, wide.matches ? room : cap) : Math.min(cap, fill, room);
          used += w;
          s.setProperty("--w", `${w}px`);
          // A short row must still take the whole line, or the next row would climb into it.
          s.marginRight = i === r.length - 1 ? `${Math.max(0, room - used)}px` : "0";
        });
      });
      const tall = open.filter((n) => text(n).offsetHeight > 46);
      if (!tall.length) break;
      tall.forEach((n) => wants.set(n, wants.get(n)! * 1.12));
    }
    open.forEach((n, i) => tabOf.get(n)!.style.setProperty("--j", `${JITTER[i % JITTER.length]}px`));
    stack();
  };
  // The row holding the selected tab slides to the front, so the tab always touches its panel.
  const stack = () => {
    const mine = rows.findIndex((r) => r.includes(cur));
    const last = rows.length - 1;
    rows.forEach((r, row) => {
      const slot = row === mine ? last : row > mine ? row - 1 : row;
      r.forEach((n) => {
        const t = tabOf.get(n)!;
        t.style.setProperty("--sy", String(slot - row));
        t.style.setProperty("--sx", `${slot === last ? 0 : LEAN[row % LEAN.length]}px`);
        t.style.setProperty("--z", String(slot + 1));
        t.classList.toggle("lb-front", slot === last);
      });
    });
    const t = tabOf.get(cur)!;
    cross.style.left = `${pile.offsetLeft + t.offsetLeft + t.offsetWidth - 34}px`;
  };
  const reveal = (smooth: boolean) => {
    const t = tabOf.get(cur)!;
    if (wide.matches) stage.scrollLeft = 0;
    else
      stage.scrollTo({
        left: t.offsetLeft + pile.offsetLeft - (stage.clientWidth - t.offsetWidth) / 2,
        behavior: smooth && !calm.matches ? "smooth" : "instant",
      });
  };
  // Rows slide only when someone switches tabs, never because the window changed.
  let sliding = 0;
  const slide = () => {
    clearTimeout(sliding);
    pile.classList.add("lb-moves");
    sliding = later(() => pile.classList.remove("lb-moves"), 480);
  };

  /* ---------- Selecting ---------- */
  const paint = () => {
    LIST.forEach(({ n }) => {
      const on = n === cur && open.includes(n);
      const t = tabOf.get(n)!;
      t.hidden = !open.includes(n);
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      panelOf.get(n)!.hidden = !on;
    });
    box.className = `lb-box lb-${kind(cur)}`;
    cross.className = `lb-x`;
    cross.setAttribute("aria-label", `Close ${info.get(cur)!.q}`);
    picker.value = String(cur);
    next.hidden = open.length < 2;
    left.hidden = open.length === LIST.length;
    left.textContent = `${open.length} ${open.length === 1 ? "tab" : "tabs"} left`;
  };
  const list = () => {
    picker.replaceChildren(
      ...(Object.keys(GROUPS) as Kind[]).flatMap((k) => {
        const mine = open.filter((n) => kind(n) === k);
        if (!mine.length) return [];
        const g = document.createElement("optgroup");
        g.label = GROUPS[k];
        g.append(...mine.map((n) => new Option(info.get(n)!.q, String(n))));
        return [g];
      }),
    );
    picker.value = String(cur);
  };
  const focusTab = () => tabOf.get(cur)!.focus({ preventScroll: true });
  const select = (n: number) => {
    if (n === cur) return;
    tools.leave();
    clearTimeout(quiet); // nothing from the old tab is read out over the new one
    live.textContent = "";
    cur = n;
    calmBar();
    slide();
    paint();
    stack();
    reveal(true);
  };
  const step = (by: number) => open[(open.indexOf(cur) + by + open.length) % open.length];

  /* ---------- Closing, and the jokes ---------- */
  let bag: string[] = [];
  let told = "";
  const joke = () => {
    if (!bag.length) {
      bag = [...JOKES];
      for (let i = bag.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bag[i], bag[j]] = [bag[j], bag[i]];
      }
      // Jokes come off the end: never the one just told.
      if (bag[bag.length - 1] === told) bag.unshift(bag.pop()!);
    }
    told = bag.pop()!;
    return told;
  };
  let back: { open: number[]; cur: number } | null = null;
  let calmer = 0;
  const calmBar = () => {
    clearTimeout(calmer);
    back = null;
    undo.hidden = true;
    bar.classList.remove("lb-alert");
    msg.textContent = BAR[kind(cur)];
  };
  // Don't take Undo away from someone who is reaching for it.
  const settle = () => {
    if (undo.matches(":hover, :focus-visible")) {
      calmer = later(settle, 1000);
      return;
    }
    calmBar();
  };
  const close = () => {
    const was = { open: [...open], cur };
    const following = step(1);
    tools.leave();
    calmBar();
    open = open.filter((n) => n !== cur);
    if (!open.length) return finish();
    cur = following;
    const line = joke();
    slide();
    list();
    paint();
    layout();
    reveal(true);
    back = was;
    undo.hidden = false;
    bar.classList.add("lb-alert");
    msg.textContent = line;
    announce(`${line} ${left.textContent}.`);
    calmer = later(settle, JOKE_MS);
    focusTab();
  };
  const restore = () => {
    if (!back) return;
    ({ open, cur } = back);
    tools.leave();
    calmBar();
    slide();
    list();
    paint();
    layout();
    reveal(true);
    announce("Tab reopened.");
    focusTab();
  };
  const finish = () => {
    clearTimeout(quiet);
    live.textContent = "";
    // Same height as before, so the page doesn't jump under the visitor.
    end.style.minHeight = `${all.offsetHeight}px`;
    all.hidden = true;
    end.hidden = false;
    q("endh").focus();
  };
  const reopen = () => {
    open = LIST.map((t) => t.n);
    cur = FIRST;
    bag = [];
    told = "";
    tools.reset();
    end.hidden = true;
    all.hidden = false;
    calmBar();
    list();
    paint();
    layout();
    reveal(false);
    announce(`All ${LIST.length} tabs are open again.`);
    tabOf.get(cur)!.focus();
  };

  /* ---------- Listeners ---------- */
  pile.addEventListener("click", (e) => {
    const t = (e.target as Element).closest<HTMLElement>(".lb-tab");
    if (t) select(Number(t.dataset.n));
  }, { signal });
  // One Tab stop for the whole pile. Arrow keys switch, and Tab goes on to the panel.
  pile.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; // the browser's own shortcuts
    const to = { ArrowRight: step(1), ArrowLeft: step(-1), Home: open[0], End: open[open.length - 1] }[e.key];
    if (to !== undefined) {
      e.preventDefault();
      select(to);
      focusTab();
    } else if (e.key === "Delete") {
      e.preventDefault();
      if (!e.repeat) close();
    }
  }, { signal });
  cross.addEventListener("click", close, { signal });
  undo.addEventListener("click", restore, { signal });
  next.addEventListener("click", () => {
    select(step(1));
    announce(info.get(cur)!.q);
  }, { signal });
  picker.addEventListener("change", () => select(Number(picker.value)), { signal });
  q("again").addEventListener("click", reopen, { signal });

  let width = innerWidth;
  const fit = () => {
    if (all.hidden) return;
    layout();
    reveal(false);
  };
  window.addEventListener("resize", () => {
    if (innerWidth === width) return; // phone toolbars change only the height
    width = innerWidth;
    fit();
  }, { signal });
  list();
  paint();
  fit();
  document.fonts?.ready.then(() => {
    if (!signal.aborted) fit();
  });

  return () => {
    stop.abort();
    timers.forEach((id) => clearTimeout(id));
  };
}
