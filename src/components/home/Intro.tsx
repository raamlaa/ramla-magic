import Link from "next/link";
import { about, person } from "@/resources";
import { Reveal } from "@/components/site/Reveal";

/** The personal story, set large. Facts below are all from the About page. */
export function Intro() {
  const facts = [
    { term: "Based in", detail: person.location },
    { term: "From", detail: "Tunisia" },
    { term: "Works in", detail: person.languages.join(", ") },
    { term: "Studied", detail: "Computer Engineering, University of Tunis El Manar" },
  ];

  return (
    <section id="intro" className="rz-intro rz-section" aria-labelledby="rz-intro-title">
      <div className="rz-wrap rz-intro__grid">
        <h2 id="rz-intro-title" className="rz-visually-hidden">
          About me, briefly
        </h2>
        <Reveal className="rz-intro__statement">
          <p>
            I&rsquo;m a software developer who somehow ended up working with{" "}
            <em className="rz-mark">some of the biggest creators</em> in the MENA region.
          </p>
          <p>
            Along the way, I started building{" "}
            <em className="rz-mark">the tools I wished existed</em> for the creator economy.
          </p>
        </Reveal>

        <Reveal className="rz-intro__more" delay={120}>
          <p>
            Today, I lead tech at 8Flamez, build products for the creator economy, and spend an
            unreasonable amount of time experimenting with AI to see what else it can do.
          </p>
          <Link href={about.path} className="rz-link rz-link--arrow">
            A little more about me
          </Link>
        </Reveal>

        <Reveal as="div" className="rz-intro__facts" delay={200}>
          <dl>
            {facts.map((fact) => (
              <div key={fact.term}>
                <dt>{fact.term}</dt>
                <dd>{fact.detail}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </div>
    </section>
  );
}
