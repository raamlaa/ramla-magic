"use client";

import { useEffect, useRef, useState } from "react";

/**
 * True while the element is on screen, the tab is visible and motion is allowed.
 * Every animated preview uses this so nothing runs where nobody can see it.
 */
export function useLive<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  const [tabVisible, setTabVisible] = useState(true);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin: "80px 0px",
    });
    io.observe(el);

    const onVisibility = () => setTabVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibility);

    const rm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setReduced(rm.matches);
    onMotion();
    rm.addEventListener("change", onMotion);

    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      rm.removeEventListener("change", onMotion);
    };
  }, []);

  return { ref, live: inView && tabVisible && !reduced, reduced, inView };
}

/** Reads a CSS custom property (from `el`, or the root), for canvas drawing. */
export function cssVar(name: string, fallback: string, el?: Element | null) {
  if (typeof window === "undefined") return fallback;
  const value = getComputedStyle(el ?? document.documentElement).getPropertyValue(name).trim();
  return value || fallback;
}
