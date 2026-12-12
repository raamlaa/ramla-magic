import Link from "next/link";

import { lab } from "@/resources";
import { Reveal } from "@/components/site/Reveal";
import { AnomalyPreview } from "./previews/AnomalyPreview";
import { ScribePreview } from "./previews/ScribePreview";
import { AgentsPreview } from "./previews/AgentsPreview";

const experiments = [
  {
    href: "/lab/data-stream-anomaly-detection",
    title: "Spotting anomalies in a live data stream",
    year: "2024",
    action: "click · drag",
    blurb: "A rolling z-score flags the weird points as they arrive. Add a spike, move the threshold.",
    preview: <AnomalyPreview />,
  },
  {
    href: "/lab/free-scribe",
    title: "Free Scribe",
    year: "2023",
    action: "play",
    blurb: "Transcription with Whisper and translation with NLLB, both running inside the browser.",
    preview: <ScribePreview />,
  },
  {
    href: "/lab/research-agents",
    title: "A team of AI research assistants",
    year: "2024",
    action: "watch",
    blurb: "Four agents research a meeting, then hand their notes down the line until a briefing exists.",
    preview: <AgentsPreview />,
  },
];

export function LabSection({ count }: { count: number }) {
  return (
    <section id="lab" className="rz-lab" aria-labelledby="rz-lab-title">
      <div className="rz-wrap">
        <div className="rz-lab__head">
          <h2 id="rz-lab-title" className="rz-lab__title">
            The Lab.
          </h2>
          <p className="rz-lab__sub">Things I build when nobody asks me to.</p>
        </div>

        <div className="rz-lab__grid">
          {experiments.map((exp, i) => (
            <Reveal as="article" key={exp.href} delay={i * 90} className="rz-exp" aria-labelledby={`rz-exp-${i}`}>
              <div className="rz-exp__media">
                {exp.preview}
                <span className="rz-exp__action" aria-hidden="true">
                  [ {exp.action} ]
                </span>
              </div>
              <h3 id={`rz-exp-${i}`} className="rz-exp__title">
                <Link href={exp.href}>{exp.title}</Link>
              </h3>
              <p className="rz-exp__blurb">{exp.blurb}</p>
              <p className="rz-exp__year">{exp.year}</p>
            </Reveal>
          ))}

          <Reveal as="article" delay={270} className="rz-exp rz-exp--all">
            <Link href={lab.path} className="rz-exp__all">
              <span className="rz-exp__count">{count}</span>
              <span className="rz-exp__alltext">
                experiments, prototypes and questionable ideas
              </span>
              <span className="rz-exp__allcta">
                Explore all experiments <span aria-hidden="true">↗</span>
              </span>
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
