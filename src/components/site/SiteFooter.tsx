"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { about, person, social } from "@/resources";
import { LocalTime } from "./LocalTime";
import { Magnetic } from "./Magnetic";

const links = [
  ...social
    .filter((item) => item.link && !item.link.startsWith("mailto:"))
    .map((item) => ({ label: item.name, href: item.link })),
  ...(about.calendar?.display && about.calendar.link
    ? [{ label: "Book a call", href: about.calendar.link }]
    : []),
];

/** The closing section on every page: an invitation, the email, the elsewhere links. */
export function SiteFooter() {
  const pathname = usePathname();
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied("idle"), 2200);
  };

  const backToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    document.getElementById("main")?.focus({ preventScroll: true });
  };

  // The homepage draws its own footer.
  if (pathname === "/" || pathname === "/rates") return null;

  return (
    <footer className="rz-footer">
      <div className="rz-wrap">
        <div className="rz-footer__invite">
          <h2 className="rz-footer__title">
            <span>Have something</span>
            <span>weird in mind?</span>
          </h2>
          <p className="rz-footer__copy">
            I&rsquo;m always interested in good ideas, interesting people and things that probably
            shouldn&rsquo;t work.
          </p>
        </div>

        <div className="rz-footer__contact">
          <div className="rz-footer__email">
            <Magnetic>
              <a href={`mailto:${person.email}`} className="rz-footer__address rz-link">
                {person.email}
              </a>
            </Magnetic>
            <button type="button" className="rz-footer__copybtn" onClick={copyEmail}>
              {copied === "copied" ? "Copied" : copied === "failed" ? "Copy failed" : "Copy email"}
            </button>
            <span className="rz-visually-hidden" role="status" aria-live="polite">
              {copied === "copied" ? "Email address copied to clipboard" : copied === "failed" ? "Couldn't copy the email address" : ""}
            </span>
          </div>

          <ul className="rz-footer__links">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} target="_blank" rel="noopener noreferrer" className="rz-link rz-link--arrow">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="rz-footer__base">
          <span>
            © {new Date().getFullYear()} {person.name}
          </span>
          <span>
            {person.location} <LocalTime timeZone={person.timeZone} />
          </span>
          <button type="button" className="rz-footer__top" onClick={backToTop}>
            Back to top <span aria-hidden="true">↑</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
