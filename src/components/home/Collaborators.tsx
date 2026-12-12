import Image from "next/image";
import { Reveal } from "@/components/site/Reveal";

/**
 * Teams Ramla has actually worked with or for, as listed on the About page.
 * `w`/`nh` are the file's pixel size; `h` is the optical height of each logo in px, tuned by eye so they read as one row.
 * `mode`: "mono" flattens the logo to one colour; "gray" keeps its tones (for logos
 * whose lettering is knocked out of a solid shape). Hover shows the real colours.
 */
const collaborators = [
  { name: "8Flamez", logo: "/images/companies/8Flamez-Text-Logo.webp", w: 640, nh: 170, h: 30, mode: "mono" },
  { name: "TAWA Digital Talents", logo: "/images/companies/logo-2.png", w: 186, nh: 46, h: 30, mode: "mono" },
  { name: "Tunisian Gamers TV", logo: "/images/companies/faviconV2.png", w: 128, nh: 128, h: 54, mode: "gray" },
  { name: "Code Cooperation", logo: "/images/companies/codecooperation.svg", w: 300, nh: 90, h: 38, mode: "mono" },
];

export function Collaborators() {
  return (
    <section className="rz-collab" aria-labelledby="rz-collab-title">
      <div className="rz-wrap rz-collab__inner">
        <h2 id="rz-collab-title" className="rz-collab__title">
          Some people I&rsquo;ve built things with
        </h2>
        <ul className="rz-collab__list">
          {collaborators.map((c, i) => (
            <Reveal as="li" key={c.name} delay={i * 70} className="rz-collab__item">
              <span className="rz-collab__logo" data-mode={c.mode} style={{ height: c.h }}>
                <Image
                  src={c.logo}
                  alt={c.name}
                  width={c.w}
                  height={c.nh}
                  sizes="240px"
                  style={{ height: "100%", width: "auto" }}
                />
              </span>
              <span className="rz-collab__name" aria-hidden="true">
                {c.name}
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
