"use client";

import { useEffect, useState } from "react";

/**
 * A live clock for a given IANA time zone. Renders an empty, fixed-width slot on
 * the server so the first client paint doesn't shift the layout.
 */
export function LocalTime({
  timeZone,
  seconds = false,
  className,
}: {
  timeZone: string;
  seconds?: boolean;
  className?: string;
}) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone,
      hour: "2-digit",
      minute: "2-digit",
      ...(seconds ? { second: "2-digit" } : {}),
      hour12: false,
    });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const id = window.setInterval(tick, seconds ? 1000 : 10_000);
    return () => window.clearInterval(id);
  }, [timeZone, seconds]);

  return (
    <time className={className} suppressHydrationWarning style={{ fontVariantNumeric: "tabular-nums" }}>
      {time || (seconds ? "--:--:--" : "--:--")}
    </time>
  );
}
