"use client";

import dynamic from "next/dynamic";

/**
 * Client-only, lazily loaded wrapper. The experiment's code is split into its own
 * chunk and only downloaded on the page that renders <VoiceVisualizer />.
 */
export const VoiceVisualizer = dynamic(() => import("./VoiceVisualizer"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      style={{
        width: "100%",
        aspectRatio: "4 / 3",
        marginTop: "16px",
        marginBottom: "24px",
        borderRadius: "var(--radius-l)",
        border: "1px solid var(--neutral-alpha-medium)",
        background: "var(--neutral-alpha-weak)",
      }}
    />
  ),
});
