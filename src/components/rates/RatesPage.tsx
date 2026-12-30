"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { LogoMark } from "@/components/site/LogoMark";

// The twelve ideas: a made-up title, then the question Ramla would ask.
const IDEAS: [string, string][] = [
  ["I ate at the worst-rated restaurant in my city", "Good title. What if the food is fine?"],
  ["A day in my life", "Whose life is it, and why today?"],
  ["Can a whole street keep a secret?", "I already want the answer. Who tells first?"],
  ["My new camera setup", "You want this one. Do your viewers?"],
  ["I learned to swim in seven days", "Clear ending. Can we film day one badly enough?"],
  ["Reacting to my old videos", "Cheap to make. Can it wait for a bad month?"],
  ["The cheapest flight I could find, to anywhere", "Where you land is the twist. How long can you hide it?"],
  ["10 productivity tips", "Which one would you fight for?"],
  ["I hired a stranger to plan my week", "The stranger is the story. Who are they?"],
  ["Q&A, part 6", "What happened to part 5?"],
  ["I gave my dad the channel for a month", "Is he in the thumbnail? He should be."],
  ["We need to talk", "Do we?"],
];
const LEFT = ["Four to go.", "Three more to go.", "Two more to go.", "One more. Choose carefully, a crew is coming."];

// Public YouTube view counts, checked on 25 December 2026.
const VIDEOS = [
  { href: "https://www.youtube.com/watch?v=tVRJwEARPXg", img: "/images/videos/aburob-lie.jpg", alt: "Man wired up to a lie detector", n: "5.1M", t: "Can you really catch a lie?" },
  { href: "https://www.youtube.com/watch?v=e__Grmeyjt0", img: "/images/videos/aburob-knife.jpg", alt: "Thumbnail of the knife video", n: "4.7M", t: "The most expensive knife in the world" },
  { href: "https://www.youtube.com/watch?v=qCXnKe2sZs8", img: "/images/videos/aburob-creature.jpg", alt: "Thumbnail of the creature video", n: "4.3M", t: "This creature kills us without us noticing" },
];

const OPTIONS: [string, string][] = [
  ["Monthly strategy", "Monthly strategy"],
  ["Creative direction", "Creative direction"],
  ["Channel audit", "Channel audit"],
  ["one-off project", "One-off project"],
  ["", "Not sure yet"],
];

type Props = { fontClass: string; email: string; calendar?: string; linkedin?: string; github?: string };

export function RatesPage({ fontClass, email, calendar, linkedin, github }: Props) {
  const [picked, setPicked] = useState<number[]>([2]);
  const [full, setFull] = useState(false);
  const [service, setService] = useState("");
  const [status, setStatus] = useState(`It opens your email app, filled in. Or write to ${email}.`);
  const top = useRef<HTMLDivElement>(null);
  const beam = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const channel = useRef<HTMLInputElement>(null);

  const toggle = (i: number) => {
    if (picked.includes(i)) {
      setPicked(picked.filter((x) => x !== i));
      setFull(false);
    } else if (picked.length < 4) {
      setPicked([...picked, i]);
      setFull(false);
    } else setFull(true);
  };
  const k = picked.length;
  const say = full
    ? "Four is the month. Drop one first."
    : k < 4
      ? LEFT[k]
      : "That's your month. Now each one has to answer its question before you book a crew.";

  // The light points at whatever you point at.
  useEffect(() => {
    const t = top.current;
    const b = beam.current;
    if (!t || !b) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let a = 0;
    let to = 0;
    let raf = 0;
    const aim = (x: number, y: number) => {
      const r = t.getBoundingClientRect();
      return (Math.atan2(x - r.left - r.width * 1.04, r.top - 110 - y) * 180) / Math.PI + 360;
    };
    const step = () => {
      a += (to - a) * (still.matches ? 1 : 0.07);
      b.style.setProperty("--a", `${a.toFixed(2)}deg`);
      raf = Math.abs(to - a) > 0.05 ? requestAnimationFrame(step) : 0;
    };
    const go = (x: number, y: number) => {
      to = aim(x, y);
      if (!raf) raf = requestAnimationFrame(step);
    };
    const rest = () => {
      const r = t.getBoundingClientRect();
      a = to = aim(r.left + r.width * 0.5, r.top + 330);
      step();
    };
    const move = (e: PointerEvent) => {
      if (e.movementX || e.movementY) go(e.clientX, e.clientY);
    };
    const focus = (e: FocusEvent) => {
      const r = (e.target as HTMLElement).getBoundingClientRect();
      go(r.left + r.width / 2, r.top + r.height / 2);
    };
    rest();
    addEventListener("resize", rest);
    t.addEventListener("pointermove", move);
    t.addEventListener("focusin", focus);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("resize", rest);
      t.removeEventListener("pointermove", move);
      t.removeEventListener("focusin", focus);
    };
  }, []);

  // Package buttons fill in the form.
  const choose = (p: string) => {
    setService(p);
    document.getElementById("talk")?.scrollIntoView();
    channel.current?.focus({ preventScroll: true });
  };

  const message = () => {
    const f = form.current;
    const v = (name: string) => ((f?.elements.namedItem(name) as HTMLInputElement | null)?.value ?? "").trim();
    const p = service;
    const intro = p
      ? p === "one-off project"
        ? "I'd like to ask about a one-off project."
        : `I'm interested in the ${p.toLowerCase()}${p === "Channel audit" ? "." : " package."}`
      : "I'm not sure yet which option fits.";
    return [
      "Hi Ramla,",
      intro,
      v("ch") && `My channel: ${v("ch")}`,
      v("of") && `I upload: ${v("of")}`,
      v("hp") && `I'd like help with: ${v("hp")}`,
    ]
      .filter(Boolean)
      .join("\n\n");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    location.href = `mailto:${email}?subject=${encodeURIComponent("What I’m filming next")}&body=${encodeURIComponent(message())}`;
    setStatus(`If your email app didn’t open, copy the message and send it to ${email}.`);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(message());
      setStatus(`Copied. Send it to ${email}.`);
    } catch {
      setStatus(`Copying is blocked here. Write to ${email}.`);
    }
  };

  return (
    <div className={`rt ${fontClass}`}>
      <div id="top" ref={top}>
        <div className="beam" ref={beam} />
        <div className="grain" />
        <div className="w">
          <header>
            <Link href="/" aria-label="Ramla Azouni, home">
              <LogoMark className="logo" />
            </Link>
            <a href="#packages">Packages</a>
            <a href="#once">One-off work</a>
            <a href="#talk">Contact</a>
          </header>
          <h1>
            <span>Which four</span> <span>ideas are worth</span> <span>filming?</span>
          </h1>
          <div className="in">
            <p>Three videos I worked on for Aburob: 14M views.</p>
            <div>
              <p>
                You&apos;ve got a month of shoots to plan. I help you pick the ideas worth putting a crew
                behind, sort the title and thumbnail before you film, and find where the story slows down
                before you publish.
              </p>
              <div className="act">
                <a className="btn" href="#packages">
                  See the packages
                </a>
                <a href="#talk">Tell me what you&apos;re filming</a>
              </div>
            </div>
          </div>
          <div className="bar">
            <p>
              Twelve ideas on the table. Pick your four.
              <br />
              <span>The ideas are made up. The questions are the ones I&apos;d ask.</span>
            </p>
            <b>{k} of 4</b>
          </div>
          <div className="wall">
            {IDEAS.map(([t, q], i) => {
              const on = picked.includes(i);
              return (
                <button key={t} type="button" className="idea" aria-pressed={on} onClick={() => toggle(i)}>
                  <b>{t}</b>
                  <i aria-hidden={!on}>{q}</i>
                </button>
              );
            })}
          </div>
          <div className="say">
            <p aria-live="polite">{say}</p>
            <button
              className="q"
              type="button"
              onClick={() => {
                setPicked([]);
                setFull(false);
              }}
            >
              Start again
            </button>
          </div>
        </div>
      </div>

      <section id="proof" className="lt">
        <div className="w">
          <div className="big">
            <h2>14M views</h2>
            <p>Three videos for Aburob. I worked on the research and the story. He and his team made them.</p>
          </div>
          <div className="vids">
            {VIDEOS.map((v) => (
              <a key={v.href} href={v.href} target="_blank" rel="noopener">
                <Image src={v.img} alt={v.alt} width={1280} height={720} sizes="(max-width: 800px) 100vw, 400px" />
                <b>{v.n}</b>
                <span>{v.t}</span>
              </a>
            ))}
          </div>
          <p className="src">Public YouTube views on 25 December 2026.</p>
        </div>
      </section>

      <section id="packages" className="lt">
        <div className="w">
          <div className="hd">
            <p>One channel, up to four long videos a month. Prices in US dollars.</p>
            <h2>Same four videos. How far do I go with you?</h2>
          </div>
          <div className="two">
            <article className="pk" id="monthly-strategy">
              <div className="top">
                <h3>Monthly strategy</h3>
              </div>
              <p className="pr">
                $2,500<small>a month</small>
              </p>
              <p>You have a team that can film. You need to know what.</p>
              <ul className="trk" aria-label="Steps covered">
                <li className="on">Idea</li>
                <li className="on">Title</li>
                <li className="on">Thumbnail</li>
                <li className="on">Hook</li>
                <li aria-hidden="true">Outline</li>
                <li aria-hidden="true">Shoot brief</li>
                <li aria-hidden="true">Rough cut</li>
                <li aria-hidden="true">First week</li>
              </ul>
              <p className="cv">From the idea to the opening hook.</p>
              <ul className="list">
                <li>12 researched ideas</li>
                <li>Up to four picked, with a publishing calendar</li>
                <li>Three titles, two thumbnail concepts and a hook for each</li>
                <li>A 30-minute call every week</li>
                <li>A review of the numbers every month</li>
              </ul>
              <button className="btn" type="button" onClick={() => choose("Monthly strategy")}>
                Plan my next month
              </button>
            </article>
            <article className="pk me" id="creative-direction">
              <div className="top">
                <h3>Creative direction</h3>
                <span className="pick">My pick</span>
              </div>
              <p className="pr">
                $4,000<small>a month</small>
              </p>
              <p>You want a second pair of eyes from the first pitch to the final cut.</p>
              <ul className="trk" aria-label="Steps covered">
                <li className="on">Idea</li>
                <li className="on">Title</li>
                <li className="on">Thumbnail</li>
                <li className="on">Hook</li>
                <li className="on">Outline</li>
                <li className="on">Shoot brief</li>
                <li className="on">Rough cut</li>
                <li className="on">First week</li>
              </ul>
              <p className="cv">From the idea to the first week online.</p>
              <ul className="list">
                <li>
                  <b>Everything in Monthly strategy</b>
                </li>
                <li>A story outline for each video</li>
                <li>A brief for the crew before the shoot</li>
                <li>Timestamped notes on one rough cut per video</li>
                <li>A review of each video&apos;s first week</li>
              </ul>
              <button className="btn" type="button" onClick={() => choose("Creative direction")}>
                Talk through my next four videos
              </button>
            </article>
          </div>
          <article className="au" id="channel-audit">
            <h3>
              <span>Not sure yet?</span>
              <span>Start with an audit. $750</span>
            </h3>
            <p>
              I go through your last 10 long videos, then we spend 45 minutes on what I found. You leave
              with a 30-day action plan. If you carry on with a package, the $750 comes off your first
              month.
            </p>
            <button className="btn" type="button" onClick={() => choose("Channel audit")}>
              Audit my channel
            </button>
          </article>
        </div>
      </section>

      <section id="once" className="lt">
        <div className="w">
          <div className="hd">
            <p>No monthly anything. We do it once and you take it from there.</p>
            <h2>Just need one thing?</h2>
          </div>
          <div className="row">
            <h3>Strategy call</h3>
            <p>60 minutes on one decision, from choosing a format to fixing a video idea.</p>
            <strong>$250</strong>
          </div>
          <div className="row end">
            <h3>30-day blueprint</h3>
            <p>
              A written plan your team runs without me: three repeatable formats, 12 researched ideas and
              four video briefs. Calls and reviews aren&apos;t part of it.
            </p>
            <strong>$1,500</strong>
          </div>
          <button className="q" type="button" onClick={() => choose("one-off project")}>
            Ask about a one-off project
          </button>
          <dl className="inc">
            <div>
              <dt>Your team does</dt>
              <dd>Filming, editing and the final thumbnail design.</dd>
            </div>
            <div>
              <dt>I need from you</dt>
              <dd>Access to your YouTube Studio numbers, or exports from your team.</dd>
            </div>
            <div>
              <dt>Good to know</dt>
              <dd>
                Monthly packages include one round of changes per brief. Full scripts, extra videos and
                extra channels are quoted separately.
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section id="talk">
        <div className="w">
          <h2>
            <span>What are you</span> <span>filming next?</span>
          </h2>
          <form ref={form} onSubmit={submit}>
            <fieldset>
              <legend>I&apos;m interested in</legend>
              {OPTIONS.map(([value, label]) => (
                <label className="opt" key={label}>
                  <input
                    type="radio"
                    name="p"
                    value={value}
                    checked={service === value}
                    onChange={() => setService(value)}
                  />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <label className="fl" htmlFor="ch">
              Your channel
              <input id="ch" name="ch" ref={channel} placeholder="youtube.com/@you" autoComplete="off" />
            </label>
            <label className="fl" htmlFor="of">
              How often you upload
              <input id="of" name="of" placeholder="Every Thursday, in theory" autoComplete="off" />
            </label>
            <label className="fl full" htmlFor="hp">
              The one thing you&apos;d like help with
              <textarea id="hp" name="hp" rows={2} placeholder="People click, then leave in the first minute" />
            </label>
            <div className="act">
              <button className="btn" type="submit">
                Put it in an email
              </button>
              <button className="q" type="button" onClick={copy}>
                Copy the message
              </button>
              {calendar && <a href={calendar}>Book 30 minutes</a>}
            </div>
            <p className="st" aria-live="polite">
              {status}
            </p>
          </form>
          <footer>
            <span>© {new Date().getFullYear()} Ramla Azouni</span>
            <span>
              <Link href="/">Home</Link>
              {linkedin && <a href={linkedin}>LinkedIn</a>}
              {github && <a href={github}>GitHub</a>}
            </span>
          </footer>
        </div>
      </section>
    </div>
  );
}
