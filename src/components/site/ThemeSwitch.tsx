"use client";

import { useEffect, useState } from "react";
import { useTheme } from "@once-ui-system/core";

/** Text-only theme switch that matches the header's typographic chrome. */
export function ThemeSwitch({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const [current, setCurrent] = useState<"dark" | "light" | null>(null);

  useEffect(() => {
    const read = () =>
      setCurrent(document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark");
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    return () => observer.disconnect();
  }, [theme]);

  const next = current === "light" ? "dark" : "light";

  return (
    <button
      type="button"
      className={className}
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      data-theme-current={current ?? undefined}
    >
      <span className="rz-theme-dot" aria-hidden="true" />
      <span className="rz-theme-label">{current === "light" ? "Light" : "Dark"}</span>
    </button>
  );
}
