/**
 * The Lab on the homepage: 20 questions, as a pile of tabs. The words are Ramla's.
 * Edit them here. TABS holds the content and ORDER the layout, which is also the
 * keyboard and "Next tab" order. Behaviour is in labLogic.ts (the pile) and
 * labTools.ts (the six tools), and styles are in resources/home-lab.css.
 *
 * live:   a working tool. Everything is worked out in the visitor's browser.
 * wonder: an open question. A hypothesis, not a finding.
 * built:  has a page in src/app/lab/projects. Keep it true to that page.
 */
type Base = { n: number; q: string };
type Live = Base & { kind: "live"; tool: string; lead: string; small?: string };
type Wonder = Base & {
  kind: "wonder";
  why: string;
  theory: string;
  test: string;
  change: string;
  link?: { text: string; href: string };
};
type Built = Base & {
  kind: "built";
  slug: string;
  text: string;
  look: string;
  /** The project's own name and year, with the credit its page gives. */
  credit: string;
  link: string;
  image?: { src: string; w: number; h: number; alt: string };
};
export type LabTab = Live | Wonder | Built;
export type Kind = LabTab["kind"];

export const BAR: Record<Kind, string> = {
  live: "This one works. Poke it.",
  wonder: "Still thinking about this one.",
  built: "I got curious enough to build it.",
};
const KIND: Record<Kind, string> = { live: "works here", wonder: "still wondering", built: "already tried" };
export const GROUPS: Record<Kind, string> = {
  live: "Works right here",
  wonder: "Still wondering about",
  built: "Already tried",
};

/** One of these shows after each close, in a shuffled order with no repeats. */
export const JOKES = [
  "Cute. You thought that would help.",
  "That’s literally how I got here.",
  "One less question. Three new ones.",
  "I was actually thinking about that.",
  "Somewhere, my RAM is crying.",
  "I have a computer engineering degree. I should know better.",
  "Anyway, back to overthinking.",
];

/** Shown when every tab is closed. Update the age here. */
const EMPTY = {
  title: "Congratulations.",
  line: "You’ve achieved something I haven’t been able to do in 26 years.",
};

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

/* ---------- Parts for the tools ---------- */
/** A number box. `label` is also used in the message when the number is missing or out of range. */
const num = (key: string, label: string, value: number, max = 1e12, whole = false) =>
  `<label>${label}<input type="number" inputmode="${whole ? "numeric" : "decimal"}" step="${whole ? 1 : "any"}" min="0" max="${max}" data-f="${key}" value="${value}" required></label>`;
const pick = (key: string, label: string, options: string[], value: string) =>
  `<label>${label}<select data-f="${key}">${options.map((o) => `<option${o === value ? " selected" : ""}>${o}</option>`).join("")}</select></label>`;
const actions = (go: string, more = "") =>
  `<div class="lb-acts"><button type="submit" class="lb-go">${go}</button>${more}<button type="button" class="lb-link" data-l="reset">Reset example</button></div><p class="lb-err" data-l="note"></p>`;
const calc = (id: string, fields: string, go: string, more = "", after = "") =>
  `<form class="lb-tool" data-tool="${id}" novalidate>${fields}${actions(go, more)}<div class="lb-out" data-l="out"></div>${after}</form>`;

const FORMATS = ["YouTube long-form", "Shorts", "TikTok", "Instagram Reels", "Podcast", "Something else"];
const PLACES = ["mixed audience", "mostly Gulf", "mostly North Africa", "mostly Europe", "mostly North America", "somewhere else"];
const scenario = (k: string, format: string, rpm: number) =>
  `<fieldset><legend>Scenario ${k.toUpperCase()}</legend>${pick(`${k}Format`, "Format", FORMATS, format)}${pick(`${k}Place`, "Audience", PLACES, PLACES[0])}${num(`${k}Rpm`, `RPM ${k.toUpperCase()}, USD`, rpm, 1e6)}</fieldset>`;

const OPENING = "Hey guys, welcome back to the channel, today I bought the one knife no chef is allowed to touch.";

const TOOLS: Record<string, string> = {
  hook: `<form class="lb-tool" data-tool="hook" novalidate><label for="lab-line">Type your opening line</label>
<div class="lb-row"><textarea id="lab-line" rows="2" maxlength="200">${OPENING}</textarea><button type="submit" class="lb-go">Play three seconds</button></div>
<p class="lb-say" data-l="say"></p>
<div class="lb-track" aria-hidden="true"><i data-l="track"></i></div>
<p class="lb-res" data-l="note"></p>
<div class="lb-acts"><button type="button" class="lb-link" data-l="other">Try another opening</button><button type="button" class="lb-link" data-l="reset">Reset example</button></div></form>`,
  feed: `<form class="lb-tool" data-tool="feed" novalidate><div class="lb-grid lb-g3"><label class="lb-two">Video title<input type="text" data-f="title" maxlength="120" value="I let my biggest hater plan my entire day"></label><label>Channel name<input type="text" data-f="channel" maxlength="40" value="Your channel"></label><label class="lb-two">Thumbnail, if you have one<input type="file" accept="image/*" data-f="thumb"></label>
<div class="lb-seg" role="group" aria-label="Screen"><button type="button" data-view="phone" aria-pressed="false">Phone</button><button type="button" data-view="desktop" aria-pressed="true">Desktop</button></div></div>
<div class="lb-acts"><button type="submit" class="lb-go">Put me in the feed</button><button type="button" class="lb-link" data-l="full" aria-pressed="false">Show full titles</button><button type="button" class="lb-link" data-l="reset">Reset example</button></div>
<p class="lb-res" data-l="ask">Which one did you notice first?</p>
<div class="lb-feedbox"><div class="lb-feed" data-l="feed" data-view="desktop" role="group" aria-label="Sample feed"></div></div>
<p class="lb-err" data-l="note"></p></form>`,
  rpm: calc(
    "rpm",
    `${num("views", "Views, for both", 1000000)}<div class="lb-sides">${scenario("a", "YouTube long-form", 2)}${scenario("b", "Shorts", 0.05)}</div>`,
    "Do the math",
  ),
  deal: calc(
    "deal",
    `<div class="lb-grid lb-g5">${num("fee", "Campaign fee", 2000)}${num("costs", "Direct costs", 300)}${num("commission", "Commission, %", 10, 100)}${num("hours", "Hours worked", 20, 1e6)}${pick("currency", "Currency", ["USD", "AED"], "USD")}</div>`,
    "Show me the real rate",
    `<button type="button" class="lb-link" data-l="more">Add two revision hours</button>`,
  ),
  lazy: calc(
    "lazy",
    `<label>The task<input type="text" data-f="task" maxlength="80" value="Copy campaign numbers into a spreadsheet"></label><div class="lb-grid lb-g4">${num("minutes", "Minutes per run", 20, 1e4)}${num("runs", "Runs a week", 5, 1e4)}${num("weeks", "Working weeks a year", 48, 52)}${num("hourly", "Your hour, USD", 50, 1e6)}${num("saved", "Time saved, %", 75, 100)}${num("setup", "Setup, USD", 300)}${num("upkeep", "Upkeep a month, USD", 10, 1e9)}</div>`,
    "Should I automate this?",
  ),
  meet: calc(
    "meet",
    `<div class="lb-grid lb-g3">${num("people", "People", 6, 1e4, true)}${num("minutes", "Minutes per meeting", 30, 1440)}${num("hourly", "Cost per person per hour, USD", 50, 1e6)}${num("perWeek", "Meetings a week", 2, 1000)}${num("weeks", "Working weeks a year", 48, 52)}${num("reading", "Minutes to read and reply", 5, 1440)}</div>`,
    "Calculate the damage",
    "",
    `<label class="lb-keep">How many actually needed a meeting? <output data-l="kept">0%</output><input type="range" min="0" max="100" step="5" value="0" data-f="keep"></label>`,
  ),
};

/* ---------- The 20 questions ---------- */
export const TABS: LabTab[] = [
  {
    n: 1,
    kind: "live",
    q: "How much of your hook is actually a hook?",
    tool: "hook",
    lead: "At about 150 words a minute, roughly seven words. Spend them well.",
    small: "I used mine to say hello.",
  },
  {
    n: 2,
    kind: "live",
    q: "Would you click on your own video?",
    tool: "feed",
    lead: "Put your title next to two videos I made up and see what your eye does.",
    small: "Your thumbnail stays in your browser.",
  },
  {
    n: 3,
    kind: "live",
    q: "How much is a million views actually worth?",
    tool: "rpm",
    lead: "RPM is what you earn per 1,000 views. Put in yours for each audience and format. These two are made up.",
    small:
      "Illustrative revenue only. Use your own analytics. If your platform doesn’t pay per view, this model won’t fit.",
  },
  {
    n: 4,
    kind: "live",
    q: "Are you getting paid or just getting exposure?",
    tool: "deal",
    lead: "Count all the hours. Calls, filming, editing and revisions.",
  },
  {
    n: 5,
    kind: "live",
    q: "How expensive is your laziness?",
    tool: "lazy",
    lead: "Pick one task you keep repeating and see if it’s worth automating.",
    small: "I spent three hours automating a five-minute task. Please tell me it happens more than once.",
  },
  {
    n: 6,
    kind: "live",
    q: "How many meetings could’ve been a WhatsApp message?",
    tool: "meet",
    lead: "The same update, once as a meeting and once as a message everyone reads.",
    small: "Some meetings are worth it. I would still like an agenda.",
  },
  {
    n: 7,
    kind: "wonder",
    q: "Can a creator outgrow their own audience?",
    why: "Imagine getting really good at something at 19 and having a million people ask you to keep doing it at 29.",
    theory:
      "Some viewers follow the format. Others follow the person. You find out which is which the second you change something.",
    test: "Try a familiar format on a new topic, then a new format on a familiar topic. Compare returning viewers and where they leave across several uploads.",
    change: "The same viewers come back for both and stay just as long. Maybe the creator was the format all along.",
  },
  {
    n: 8,
    kind: "wonder",
    q: "What if creators had an operating system?",
    why: "One brand deal can live in an inbox, two WhatsApp chats, a spreadsheet and someone’s memory. Guess which one goes on vacation.",
    theory: "A shared record of what’s been agreed would save more time than another dashboard.",
    test: "Follow one campaign from the first message to the final invoice. Ask someone new to pick it up halfway through without calling the original manager.",
    change: "They still have to scroll through WhatsApp to figure out what the brand approved.",
    link: { text: "See how I’m approaching this", href: "/work/8flamez-os" },
  },
  {
    n: 9,
    kind: "wonder",
    q: "Can we predict virality before filming?",
    why: "Every viral video makes perfect sense the day after it goes viral.",
    theory: "We might be better at ranking ideas for one channel than predicting an exact view count.",
    test: "Before production, rank the next ten ideas. Seal the list. Compare each upload’s first seven days against the channel’s usual performance for that format. Repeat for another batch.",
    change: "My ranking keeps losing to picking ideas out of a hat. I will buy the hat.",
  },
  {
    n: 10,
    kind: "wonder",
    q: "What happens when AI becomes the audience?",
    why: "If I ask an assistant to summarize a 40-minute interview, did I discover the creator or did I just skip them?",
    theory: "A memorable story might send people back to the source more often than a perfectly tidy answer.",
    test: "Give two groups summaries of the same interview. Keep the facts and source link identical. Let one summary include the speaker’s story. Measure who opens the original.",
    change: "Both groups open the video at the same rate and remember the creator equally well.",
  },
  {
    n: 11,
    kind: "wonder",
    q: "Can you build a media company around someone who doesn’t exist?",
    why: "I can give a fictional creator a face and a voice. Giving someone a reason to come back next Tuesday is harder.",
    theory: "A recognizable point of view matters more over time than a realistic face.",
    test: "Publish a short series with a clearly disclosed synthetic character. Compare repeat viewers across episodes and ask what they remember.",
    change: "After five episodes the only question anyone asks is which tool made the face.",
  },
  {
    n: 12,
    kind: "wonder",
    q: "What if your business could run while you’re asleep?",
    why: "I live in Dubai. My inbox apparently lives in every time zone.",
    theory:
      "The easiest decisions to automate are the ones where I can explain exactly when the system should stop and ask me.",
    test: "Replay anonymized inquiries. Let an agent extract deliverables, flag missing terms and draft replies. Compare its choices with a human’s. Keep sending, commitments and pricing decisions with the team.",
    change: "Reviewing the drafts takes longer than writing them, or it quietly guesses a missing term.",
  },
  {
    n: 13,
    kind: "wonder",
    q: "Why are we still managing million-dollar campaigns in spreadsheets?",
    why: "I love a good spreadsheet. I’m slightly less enthusiastic about asking five people which one is the good spreadsheet.",
    theory: "The first thing worth fixing is the handoff between teams.",
    test: "Give two groups the same fictional campaign. One gets a shared sheet. The other gets versioned approvals and a named owner for every next step. Ask both to find the exact cut cleared for publishing.",
    change: "The spreadsheet team finds it just as quickly, makes fewer mistakes and has time left over for coffee.",
    link: { text: "Explore the approval example", href: "/work/klibbr" },
  },
  {
    n: 14,
    kind: "wonder",
    q: "Can you automate taste?",
    why: "I can get an AI to generate 100 YouTube titles in 30 seconds. Somehow, I still have to sit there and pick one.",
    theory:
      "Maybe taste is a collection of decisions we’ve made so many times that we’ve forgotten how to explain them.",
    test: "Give an AI 100 pairs of thumbnails I’ve previously chosen between. Then see if it can predict my next 20 decisions without seeing my answers.",
    change:
      "If it consistently predicts my choices on fresh batches and can explain why, I’ll let it make the shortlist.",
  },
  {
    n: 15,
    kind: "built",
    slug: "llama3-instagram",
    q: "Can five AI agents run a creative department?",
    text: "I gave five agents a much smaller job first. Make one Instagram ad. I wanted to see what happened to the original brief as the idea moved from one agent to the next.",
    look: "Who gets the final say when the copy and the visual disagree?",
    credit: "An AI Marketing Team, 2024. Adapted from the official CrewAI example and moved to Llama 3 on Groq.",
    link: "See the five-agent experiment",
  },
  {
    n: 16,
    kind: "built",
    slug: "research-agents",
    q: "Can I outsource my meeting prep to robots?",
    text: "I wanted to walk into a call with better questions. So I tried giving a group of research agents the homework.",
    look: "Which parts of the brief would you still double-check before saying them out loud?",
    credit: "A Team of AI Research Assistants, 2024. Adapted from the official CrewAI example, with a new interface.",
    link: "Meet the research agents",
  },
  {
    n: 17,
    kind: "built",
    slug: "free-scribe",
    q: "What if my browser could take notes for me?",
    text: "My favorite part of taking notes is looking up and realizing I missed the next sentence. Free Scribe was my experiment with transcription inside the browser.",
    look: "What can the browser handle on its own?",
    credit: "Free Scribe, 2023. Built by following a Smoljames tutorial.",
    link: "Explore Free Scribe",
    image: { src: "/images/lab/free-scribe.webp", w: 1600, h: 782, alt: "Free Scribe’s start screen, with a record button" },
  },
  {
    n: 18,
    kind: "built",
    slug: "paint-my-mood",
    q: "Can a machine tell when I’m having a bad day?",
    text: "I tried turning the tone of a sentence into color. Now imagine feeding it “I’m fine.” Good luck, little machine.",
    look: "A guess about the words is a long way from knowing how a person feels.",
    credit: "Paint My Mood, 2024. Uses a pretrained emotion model from Hugging Face.",
    link: "See Paint My Mood",
    image: {
      src: "/images/lab/paint-my-mood.webp",
      w: 1280,
      h: 720,
      alt: "Paint My Mood reading “I feel like maths is hard for no reason” as annoyance, disapproval, curiosity and sadness",
    },
  },
  {
    n: 19,
    kind: "built",
    slug: "what-does-your-voice-look-like",
    q: "What does my voice look like?",
    text: "I wanted to see the difference between saying something, whispering it and getting unnecessarily excited halfway through a sentence.",
    look: "Watch what changes when the sound changes. Then try a pause.",
    credit: "Voice visualizer, 2026. The code was pair-written with Claude Code. The picture shows its simulated voice.",
    link: "Explore the voice visualizer",
    image: { src: "/images/lab/voice-rings.webp", w: 780, h: 585, alt: "Three rings around a blue circle, the inner one bending to a simulated voice" },
  },
  {
    n: 20,
    kind: "built",
    slug: "every-answer",
    q: "What if Google just gave me the answer?",
    text: "I opened a search engine to answer one question. Twelve tabs later, I had a new weekend project. It became Every Answer.",
    look: "When would you trust the answer enough to stop searching?",
    credit: "EveryAnswer, 2024. Set up from an open-source engine by Developers Digest. Nearly all of the code is theirs.",
    link: "See Every Answer",
    image: { src: "/images/lab/every-answer.webp", w: 960, h: 720, alt: "EveryAnswer explaining what LangChain is, with follow-up questions below" },
  },
];

/** Left to right, top to bottom, four to a row on a wide screen. */
const ORDER = [17, 7, 16, 4, 18, 8, 15, 2, 9, 20, 10, 13, 5, 12, 19, 3, 11, 6, 14, 1];
export const FIRST = 1;
const PER_ROW = 4;
export const LIST = ORDER.map((n) => TABS.find((t) => t.n === n)!);

/* ---------- Markup ---------- */
// Small, uneven offsets so the pile looks crammed rather than ruled.
export const LEAN = [-10, 8, -4, 12];
export const JITTER = [0, 5, 2, 6, 1, 4, 6, 1, 3];
/** Roughly how wide a tab must be for its question to fit on two lines. */
export const need = (t: LabTab) => Math.max(150, t.q.length * 5.4 + (t.kind === "live" ? 90 : 56));

const tabHtml = (t: LabTab, i: number) => {
  const on = t.n === FIRST;
  const row = Math.floor(i / PER_ROW);
  const mates = LIST.slice(row * PER_ROW, (row + 1) * PER_ROW);
  const width = ((need(t) / mates.reduce((s, m) => s + need(m), 0)) * 99.9).toFixed(2);
  const last = row === LIST.length / PER_ROW - 1;
  return `<button type="button" role="tab" id="lab-tab-${t.n}" class="lb-tab lb-${t.kind}${last ? " lb-front" : ""}" data-n="${t.n}" aria-selected="${on}" aria-controls="lab-panel-${t.n}" tabindex="${on ? 0 : -1}" style="--w:${width}%;--z:${row + 1};--j:${JITTER[i % JITTER.length]}px;--sx:${last ? 0 : LEAN[row % LEAN.length]}px"><span class="lb-tx">${esc(t.q)}${t.kind === "live" ? ' <span class="lb-cue">Try it</span>' : ""}</span><span class="lb-sr">, ${KIND[t.kind]}</span></button>`;
};

const body = (t: LabTab) => {
  const h = `<h3 class="lb-q">${esc(t.q)}</h3>`;
  if (t.kind === "live")
    return `<div class="lb-work"><div class="lb-lead">${h}<p>${esc(t.lead)}</p>${t.small ? `<p class="lb-small">${esc(t.small)}</p>` : ""}</div>${TOOLS[t.tool]}</div>`;
  if (t.kind === "wonder") {
    const subject = encodeURIComponent(`Testing an idea: ${t.q}`);
    return `${h}<dl class="lb-notes"><div><dt>Why this is bothering me</dt><dd>${esc(t.why)}</dd></div><div><dt>My theory</dt><dd>${esc(t.theory)}</dd></div><div><dt>How I’d test it</dt><dd>${esc(t.test)}</dd></div><div><dt>What would change my mind</dt><dd>${esc(t.change)}</dd></div></dl><p class="lb-more"><a href="mailto:__EMAIL__?subject=${subject}">Let’s test this together <span aria-hidden="true">↗</span></a>${t.link ? `<a href="${t.link.href}">${esc(t.link.text)}</a>` : ""}</p>`;
  }
  const img = t.image
    ? `<img src="${t.image.src}" width="${t.image.w}" height="${t.image.h}" alt="${esc(t.image.alt)}" loading="lazy" decoding="async">`
    : "";
  return `<div class="lb-made${img ? "" : " lb-plain"}"><div>${h}<p class="lb-text">${esc(t.text)}</p></div><div>${img}<p class="lb-look"><b>What to look for</b>${esc(t.look)}</p><p class="lb-more"><a href="/lab/${t.slug}">${esc(t.link)}</a></p><p class="lb-small">${esc(t.credit)}</p></div></div>`;
};

const panelHtml = (t: LabTab) =>
  `<div class="lb-panel lb-${t.kind}" role="tabpanel" id="lab-panel-${t.n}" aria-labelledby="lab-tab-${t.n}"${t.n === FIRST ? "" : " hidden"}>${body(t)}</div>`;

// Without JavaScript every question is laid out open, one after the other.
const NO_JS = `<noscript><style>#lab .lb-panel[hidden]{display:block!important}#lab .lb-panel{border-radius:20px;margin-bottom:12px;padding:28px}#lab .lb-box{background:none}#lab :is(.lb-pick,.lb-stage,.lb-bar,.lb-tool,.lb-hint){display:none!important}</style></noscript>`;

export const LAB_MARKUP = `<section id="lab" class="lt" aria-labelledby="lab-h"><div class="w">
${NO_JS}
<h2 id="lab-h" class="lb-h">My brain has ${TABS.length} tabs open</h2>
<div data-l="all">
<p class="lb-intro">Every tab is a question. <span class="lb-key lb-kl">Blue ones</span> work right here. <span class="lb-key lb-kw">White ones</span> I’m still wondering about. <span class="lb-key lb-kb">Black ones</span> I already tried. <span class="lb-hint">Try closing one.</span></p>
<p class="lb-pick"><label for="lab-pick">All questions</label><select id="lab-pick"></select></p>
<div class="lb-stage" data-l="stage"><div class="lb-pile" data-l="pile" role="tablist" aria-label="Questions">
${LIST.map(tabHtml).join("\n")}
</div><button type="button" class="lb-x" data-l="close" aria-label="Close ${esc(TABS[0].q)}"><svg width="14" height="14" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M3 3l12 12M15 3L3 15"/></svg></button></div>
<div class="lb-box lb-live" data-l="box">
<div class="lb-bar" data-l="bar"><span class="lb-msg" data-l="msg">${BAR.live}</span><button type="button" class="lb-link" data-l="undo" hidden>Undo</button><span class="lb-left" data-l="left" hidden></span><button type="button" class="lb-link" data-l="next">Next tab</button></div>
${LIST.map(panelHtml).join("\n")}
</div></div>
<div class="lb-end" data-l="end" hidden><h3 class="lb-q" data-l="endh" tabindex="-1">${EMPTY.title}</h3><p>${EMPTY.line}</p><button type="button" class="lb-go" data-l="again">Open all ${TABS.length} again</button></div>
<p class="lb-sr" data-l="live" role="status"></p>
</div></section>`;
