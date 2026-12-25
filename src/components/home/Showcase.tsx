import Image from "next/image";
import Link from "next/link";

import { work } from "@/resources";
import { Reveal } from "@/components/site/Reveal";
import { KlibbrPreview } from "./previews/KlibbrPreview";
import { OsPreview } from "./previews/OsPreview";
import { FactoryPreview } from "./previews/FactoryPreview";
import { VoicePreview } from "./previews/VoicePreview";
import { MoodPreview } from "./previews/MoodPreview";

/**
 * Selected work. Copy is condensed from each project's MDX front matter and
 * case study; nothing here should say more than the case study does.
 */
type Entry = {
  id: string;
  title: string;
  href: string;
  kind: string;
  when: string;
  description: string;
  contribution: string;
  layout: "flagship" | "wide" | "narrow";
  preview: React.ReactNode;
};

const entries: Entry[] = [
  {
    id: "8flamez-os",
    title: "8Flamez OS",
    href: "/work/8flamez-os",
    kind: "Internal platform",
    when: "In development",
    description: "What happens when a creator agency builds its own operating system?",
    contribution:
      "I mapped the agency's journey from first lead to invoice before writing any code, and I'm building the central backend it runs on.",
    layout: "flagship",
    preview: <OsPreview />,
  },
  {
    id: "klibbr",
    title: "KLIBBR",
    href: "/work/klibbr",
    kind: "Creator technology · Product",
    when: "In development",
    description:
      "A platform where short-form editors discover campaigns, create clips and earn from their work.",
    contribution: "One of the new ventures at 8Flamez. I work on its product and technology as Tech Lead.",
    layout: "wide",
    preview: <KlibbrPreview />,
  },
  {
    id: "content-factory",
    title: "Content Factory",
    href: "/work/content-factory",
    kind: "Creator tools",
    when: "2024–2025",
    description: "Features for TAWA's platform for content creators.",
    contribution:
      "As part of the team, I designed and developed the AI-powered Media Kit, the UGC Creator Toolbox and Highlighted Creators.",
    layout: "narrow",
    preview: <FactoryPreview />,
  },
  {
    id: "voice",
    title: "What does your voice look like?",
    href: "/lab/what-does-your-voice-look-like",
    kind: "Creative coding · Audio",
    when: "2026",
    description: "Talk, hum or clap, and the browser draws what it hears as moving rings.",
    contribution: "Designed and built it: Web Audio frequency analysis drawn to a canvas, all on your device.",
    layout: "narrow",
    preview: <VoicePreview />,
  },
  {
    id: "paint-my-mood",
    title: "Paint My Mood",
    href: "/lab/paint-my-mood",
    kind: "AI · Interactive",
    when: "2024",
    description: "Type how you feel and the page repaints itself in the colour of your emotions.",
    contribution: "Built it: a Next.js app that sends your sentence to an emotion classifier and paints the result.",
    layout: "wide",
    preview: <MoodPreview />,
  },
];

const stories = [
  {
    title: "Ahmad Aburob",
    role: "Content researcher",
    when: "2024",
    href: "/work/aburob-yt",
    image: "/images/gallery/aburob-lie.jpg",
    alt: "Thumbnail from an Ahmad Aburob video about lie detection",
  },
  {
    title: "KoussayBiz",
    role: "Content lead",
    when: "2025",
    href: "/work/KoussayBiz-yt",
    image: "/images/gallery/KoussayBiz.png",
    alt: "KoussayBiz video thumbnail",
  },
  {
    title: "KoussayBiz",
    role: "Content lead",
    when: "2025",
    href: "/work/KoussayBiz-yt",
    image: "/images/gallery/Bali 1.png",
    alt: "KoussayBiz video thumbnail filmed in Bali",
  },
];

function EntryCard({ entry, index }: { entry: Entry; index: number }) {
  return (
    <Reveal as="article" className={`rz-work rz-work--${entry.layout}`} aria-labelledby={`rz-work-${entry.id}`}>
      <Link href={entry.href} className="rz-work__link" tabIndex={-1} aria-hidden="true">
        <span className="rz-work__media">{entry.preview}</span>
      </Link>
      <div className="rz-work__body">
        <span className="rz-work__index" aria-hidden="true">
          {String(index + 1).padStart(2, "0")}
        </span>
        <h3 id={`rz-work-${entry.id}`} className="rz-work__title">
          <Link href={entry.href} className="rz-work__titlelink">
            {entry.title}
          </Link>
        </h3>
        <p className="rz-work__desc">{entry.description}</p>
        <p className="rz-work__role">{entry.contribution}</p>
        <p className="rz-work__meta">
          <span>{entry.kind}</span>
          <span>{entry.when}</span>
        </p>
      </div>
    </Reveal>
  );
}

export function Showcase() {
  return (
    <section id="work" className="rz-showcase rz-section" aria-labelledby="rz-work-title">
      <div className="rz-wrap">
        <div className="rz-sechead">
          <h2 id="rz-work-title" className="rz-sechead__title">
            Built for creators, by someone who worked for them.
          </h2>
          <p className="rz-sechead__aside">
            What I&rsquo;m building now, what I built before, and experiments that got out of hand.{" "}
            <Link href={work.path} className="rz-link rz-link--arrow">
              All work
            </Link>
          </p>
        </div>

        <div className="rz-showcase__grid">
          {entries.map((entry, i) => (
            <EntryCard key={entry.id} entry={entry} index={i} />
          ))}

          <Reveal as="article" className="rz-work rz-work--stories" aria-labelledby="rz-work-stories">
            <div className="rz-stories">
              {stories.map((story, i) => (
                <Link key={story.image} href={story.href} className="rz-story" style={{ ["--r" as string]: i }}>
                  <span className="rz-story__img">
                    <Image src={story.image} alt={story.alt} fill sizes="(max-width: 768px) 80vw, 30vw" />
                  </span>
                  <span className="rz-story__cap">
                    {story.title} · {story.role}, {story.when}
                  </span>
                </Link>
              ))}
            </div>
            <div className="rz-work__body">
              <span className="rz-work__index" aria-hidden="true">
                06
              </span>
              <h3 id="rz-work-stories" className="rz-work__title">
                Creator content &amp; storytelling
              </h3>
              <p className="rz-work__desc">
                Before I built tools for creators, I worked on their videos: research, ideas, hooks
                and story structure. Three Aburob videos I researched: 14.1M views.
              </p>
              <p className="rz-work__role">
                Content researcher for Ahmad Aburob, content lead for KoussayBiz, and thumbnail and
                content strategist for Dr. Doug. The videos are theirs; the research and story work
                was part of mine.
              </p>
              <p className="rz-work__meta">
                <span>Storytelling · Research</span>
                <span>2024–2025</span>
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
