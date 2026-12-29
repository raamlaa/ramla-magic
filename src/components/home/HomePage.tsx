"use client";

import { useEffect, useMemo, useRef } from "react";

import { mountHome } from "./homeLogic";
import { HOME_MARKUP } from "./homeMarkup";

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
      HOME_MARKUP.replaceAll("__EMAIL__", email)
        .replaceAll("__CAL__", calendar)
        .replaceAll("__LINKEDIN__", linkedin)
        .replaceAll("__GITHUB__", github)
        .replaceAll("__YEAR__", String(new Date().getFullYear())),
    [email, calendar, linkedin, github],
  );

  useEffect(() => (root.current ? mountHome(root.current, email) : undefined), [email]);

  return <div ref={root} id="page" className={`r ${fontClass}`} dangerouslySetInnerHTML={{ __html: html }} />;
}
