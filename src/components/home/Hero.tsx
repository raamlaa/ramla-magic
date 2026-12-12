"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useState } from "react";

import { lab, person } from "@/resources";
import { Magnetic } from "@/components/site/Magnetic";
import { useMedia } from "@/components/site/useMedia";

const ParticlePortrait = dynamic(() => import("./ParticlePortrait"), {
  ssr: false,
  loading: () => <div className="rz-portrait" aria-hidden="true" />,
});

type Formation = "signature" | "sphere" | "torus" | "wave" | "helix";

export function Hero() {
  const [formation, setFormation] = useState<Formation | null>(null);
  const touch = useMedia("(hover: none)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");

  const onFormationChange = useCallback((value: Formation | null) => setFormation(value), []);

  const hint = reduced
    ? "[ still image · motion is reduced ]"
    : formation
      ? formation === "signature"
        ? "[ signed · reassembling ]"
        : `[ ${formation} · reassembling ]`
      : touch
        ? "[ drag across · tap to experiment ]"
        : "[ move your cursor · click to experiment ]";

  return (
    <section className="rz-hero" aria-labelledby="rz-hero-name">
      <div className="rz-wrap rz-hero__grid">
        <div className="rz-hero__id">
          <p className="rz-hero__hello rz-enter" style={{ ["--i" as string]: 0 }}>
            Hey, I&rsquo;m
          </p>
          <h1 id="rz-hero-name" className="rz-hero__name">
            <span className="rz-line">
              <span className="rz-enter-line" style={{ ["--i" as string]: 1 }}>
                {person.firstName}
              </span>
            </span>
            <span className="rz-line">
              <span className="rz-enter-line" style={{ ["--i" as string]: 2 }}>
                {person.lastName}
                <span className="rz-hero__dot">.</span>
              </span>
            </span>
          </h1>

          <div className="rz-hero__text">
            <p className="rz-hero__role rz-enter" style={{ ["--i" as string]: 4 }}>
              Creative Technologist
              <br />
              &amp; Computer Engineer.
            </p>
            <p className="rz-hero__lede rz-enter" style={{ ["--i" as string]: 5 }}>
              I build tools for creators, experiment with AI, and occasionally make things just
              because I want to see if I can.
            </p>
            <p className="rz-hero__now rz-enter" style={{ ["--i" as string]: 6 }}>
              <span className="rz-pulse" aria-hidden="true" />
              Currently leading tech at 8Flamez and building KLIBBR.
            </p>
            <div className="rz-hero__links rz-enter" style={{ ["--i" as string]: 7 }}>
              <Magnetic>
                <a href="#work" className="rz-link rz-link--big">
                  Explore my work <span aria-hidden="true">↘</span>
                </a>
              </Magnetic>
              <Magnetic>
                <Link href={lab.path} className="rz-link rz-link--big">
                  Enter the Lab <span aria-hidden="true">↗</span>
                </Link>
              </Magnetic>
            </div>
          </div>
        </div>

        <div className="rz-hero__visual">
          <ParticlePortrait
            src={person.avatar}
            alt={`Particle portrait of ${person.name}`}
            className="rz-portrait"
            onFormationChange={onFormationChange}
          />
          <p className="rz-hero__hint" aria-hidden="true">
            {hint}
          </p>
        </div>
      </div>

      <a href="#intro" className="rz-hero__next">
        <span>Scroll</span>
        <span className="rz-hero__next-line" aria-hidden="true" />
      </a>
    </section>
  );
}
