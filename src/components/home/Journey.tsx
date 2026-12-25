import Link from "next/link";

import { about, lab } from "@/resources";
import { Reveal } from "@/components/site/Reveal";

/**
 * The career story in three chapters. Every line is taken from the About page
 * experience list or a published case study; dates match the About page.
 */
type Step = { when: string; where: string; what: React.ReactNode };

export function Journey({ labCount }: { labCount: number }) {
  const chapters: { title: string; line: string; steps: Step[] }[] = [
    {
      title: "Behind the camera",
      line: "I learned what creators need by doing the work next to them.",
      steps: [
        {
          when: "2021",
          where: "Tunisian Gamers TV",
          what: "Community manager. My first audience: Tunisian e-sports fans.",
        },
        {
          when: "2024",
          where: "Aburob’s Productions",
          what: (
            <>
              Content researcher. Three of the videos I researched now sit at 14.1M views.{" "}
              <Link href="/work/aburob-yt" className="rz-link">
                Case study
              </Link>
            </>
          ),
        },
        {
          when: "2025",
          where: "KoussayBiz",
          what: "Content lead. Idea to publish, hooks to captions, always in the creator’s voice.",
        },
        {
          when: "2025",
          where: "The Dr. Doug Show",
          what: (
            <>
              Thumbnails and content strategy for medical topics.{" "}
              <Link href="/work/dr-doug-yt" className="rz-link">
                Case study
              </Link>
            </>
          ),
        },
      ],
    },
    {
      title: "Behind the software",
      line: "Then I started building the tools I wished we’d had.",
      steps: [
        {
          when: "2024",
          where: "Etijah",
          what: "Supported generative AI bootcamps and hackathons, and wrote new problem statements for them.",
        },
        {
          when: "2024–25",
          where: "TAWA Digital Talents",
          what: (
            <>
              Project manager. Designed and developed features for{" "}
              <Link href="/work/content-factory" className="rz-link">
                Content Factory
              </Link>
              , including the platform’s first AI-powered media kit.
            </>
          ),
        },
        {
          when: "2025",
          where: "8Flamez",
          what: "Operations for Kings League events. Live, unforgiving, and good training for software that can’t break.",
        },
        {
          when: "Now",
          where: "8Flamez",
          what: (
            <>
              Tech Lead. Turning the agency’s work, from first lead to invoice, into{" "}
              <Link href="/work/8flamez-os" className="rz-link">
                one system
              </Link>
              , and building the tech behind its new ventures.
            </>
          ),
        },
      ],
    },
    {
      title: "Off the clock",
      line: "Nobody asked for these. I built them anyway.",
      steps: [
        {
          when: "Lab",
          where: `${labCount} experiments`,
          what: (
            <>
              AI prototypes, browser machine learning and creative coding.{" "}
              <Link href={lab.path} className="rz-link">
                Enter the Lab
              </Link>
            </>
          ),
        },
        {
          when: "Always",
          where: "Gamer & creator",
          what: "I make content too, not just the tools for people who do.",
        },
        {
          when: "Daily",
          where: "Three languages",
          what: "Arabic, French and English, usually in the same sentence.",
        },
      ],
    },
  ];

  return (
    <section id="journey" className="rz-journey rz-section" aria-labelledby="rz-journey-title">
      <div className="rz-wrap">
        <div className="rz-sechead">
          <h2 id="rz-journey-title" className="rz-sechead__title">
            How I got here
          </h2>
          <p className="rz-sechead__aside">
            Every job taught me a problem I now build for.{" "}
            <Link href={about.path} className="rz-link rz-link--arrow">
              Full story
            </Link>
          </p>
        </div>

        <ol className="rz-journey__chapters">
          {chapters.map((chapter, i) => (
            <Reveal as="li" key={chapter.title} delay={i * 90} className="rz-chapter">
              <span className="rz-chapter__index" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="rz-chapter__title">{chapter.title}</h3>
              <p className="rz-chapter__line">{chapter.line}</p>
              <dl className="rz-chapter__steps">
                {chapter.steps.map((step) => (
                  <div key={step.when + step.where} className="rz-chapter__step">
                    <dt>
                      <span className="rz-chapter__when">{step.when}</span>
                      <span className="rz-chapter__where">{step.where}</span>
                    </dt>
                    <dd>{step.what}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
