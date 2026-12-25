import Image from "next/image";
import Link from "next/link";

import { gallery } from "@/resources";
import { Reveal } from "@/components/site/Reveal";

/** Personal photos, all already published on the Gallery page. */
const photos = [
  { src: "/images/brazil/ramla-brazil.png", alt: "Ramla in a Brazil shirt in a stadium crowd", caption: "Brazil", shape: "tall" },
  { src: "/images/brazil/kl.png", alt: "Ramla at a Kings League event venue", caption: "Kings League event", shape: "tall" },
  { src: "/images/gallery/ramla-post1.png", alt: "An illustrated version of Ramla surrounded by handwritten notes", caption: "Illustrated me", shape: "square" },
  { src: "/images/qatar/IMG_2811.png (2).jpg", alt: "Ramla at a desk at an event in Qatar", caption: "Qatar", shape: "tall" },
  { src: "/images/tawa/IMG_20250529_114021.jpg", alt: "Ramla at TAWA under a wall that reads We empower content creators to unlock next levels", caption: "TAWA", shape: "wide" },
];

export function OutsideCode() {
  return (
    <section className="rz-outside rz-section" aria-labelledby="rz-outside-title">
      <div className="rz-wrap">
        <div className="rz-sechead">
          <h2 id="rz-outside-title" className="rz-sechead__title">
            Sometimes I touch grass.
          </h2>
          <p className="rz-sechead__aside">
            Events, travel, the occasional stadium. Gamer the rest of the time.{" "}
            <Link href={gallery.path} className="rz-link rz-link--arrow">
              Gallery
            </Link>
          </p>
        </div>

        <ul className="rz-outside__grid">
          {photos.map((photo, i) => (
            <Reveal as="li" key={photo.src} delay={i * 60} className={`rz-photo rz-photo--${photo.shape}`}>
              <figure>
                <span className="rz-photo__frame">
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes="(max-width: 768px) 70vw, 24vw"
                    style={{ objectFit: "cover" }}
                  />
                </span>
                <figcaption>{photo.caption}</figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
