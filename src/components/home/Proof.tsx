import Link from "next/link";

import { Reveal } from "@/components/site/Reveal";

/**
 * Credibility numbers. Every figure here must be public and checkable.
 * Views: YouTube public counts on the three Aburob videos researched in 2024
 * (tVRJwEARPXg 5,087,142 + e__Grmeyjt0 4,725,517 + qCXnKe2sZs8 4,317,332),
 * checked 25 December 2026. Update the figure and the date together.
 */
export function Proof({ labCount }: { labCount: number }) {
  const items = [
    {
      value: "14.1M",
      text: (
        <>
          views on three Aburob videos I researched.{" "}
          <Link href="/work/aburob-yt" className="rz-link">
            See them
          </Link>
        </>
      ),
    },
    {
      value: "2021",
      text: <>my first content job: community manager at Tunisian Gamers TV.</>,
    },
    {
      value: String(labCount),
      text: (
        <>
          experiments in the Lab, built because I wanted to know if they&rsquo;d work.
        </>
      ),
    },
    {
      value: "3",
      text: <>languages: Arabic, French and English, usually in the same sentence.</>,
    },
  ];

  return (
    <section className="rz-proof" aria-labelledby="rz-proof-title">
      <div className="rz-wrap">
        <h2 id="rz-proof-title" className="rz-proof__title">
          The short version, with receipts.
        </h2>
        <ul className="rz-proof__list">
          {items.map((item, i) => (
            <Reveal as="li" key={item.value} delay={i * 80} className="rz-proof__item">
              <span className="rz-proof__value">{item.value}</span>
              <p className="rz-proof__text">{item.text}</p>
            </Reveal>
          ))}
        </ul>
        <p className="rz-proof__note">Public YouTube view counts, checked 25 December 2026.</p>
      </div>
    </section>
  );
}
