"use client";

import { useEffect, useMemo, useRef } from "react";

import { mountHome } from "./homeLogic";
import { HOME_MARKUP } from "./homeMarkup";
import { LAB_MARKUP } from "./labTabs";
import { LOGO_PATH_D, LOGO_STROKE, LOGO_VIEWBOX } from "@/components/site/logoPath";
import { credits } from "@/resources";

// The R logo (from the favicon) in place of the name in the header.
const LOGO_SVG = `<svg class="logo" viewBox="${LOGO_VIEWBOX}" aria-hidden="true" focusable="false"><path d="${LOGO_PATH_D}" fill="none" stroke="currentColor" stroke-width="${LOGO_STROKE}" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// The featured credits under the intro, built from resources/content.js so the
// homepage and /work list the same five names. Each is a tile: logo, name, credit.
const CREDITS_HTML = `<section class="crs" aria-labelledby="credits-title"><div class="w"><h2 id="credits-title" class="crt">${esc(credits.title)}</h2><ul class="cr" role="list">${credits.items
  .map(
    (c) =>
      `<li><a href="${esc(c.href)}" class="t-${c.tone}">${
        c.mark
          ? `<img src="${esc(c.mark.src)}" alt="${c.mark.wordmark ? esc(c.name) : ""}" width="${c.mark.width}" height="${c.mark.height}"${c.mark.wordmark ? ' class="wm"' : ""} loading="lazy" decoding="async">`
          : ""
      }${c.mark?.wordmark ? "" : `<b>${esc(c.name)}</b>`}<span>${esc(c.credit)}</span></a></li>`,
  )
  .join("")}</ul></div></section>`;

type Props = {
  fontClass: string;
  email: string;
  calendar: string;
  linkedin?: string;
  github?: string;
};

/**
 * The homepage from the "ramla-homepage" design export. The markup is static
 * and server-rendered; mountHome() adds the behaviour after hydration.
 */
export function HomePage({ fontClass, email, calendar, linkedin = "", github = "" }: Props) {
  const root = useRef<HTMLDivElement>(null);

  const html = useMemo(
    () =>
      HOME_MARKUP.replace("__LAB__", () => LAB_MARKUP)
        .replaceAll("__EMAIL__", email)
        .replaceAll("__CAL__", calendar)
        .replaceAll("__LINKEDIN__", linkedin)
        .replaceAll("__GITHUB__", github)
        .replaceAll("__YEAR__", String(new Date().getFullYear()))
        .replace("__LOGO__", LOGO_SVG)
        .replace("__CREDITS__", CREDITS_HTML),
    [email, calendar, linkedin, github],
  );

  useEffect(() => (root.current ? mountHome(root.current, email) : undefined), [email]);

  return <div ref={root} id="page" className={`r ${fontClass}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
