"use client";

import { KlibbrPreview } from "@/components/home/previews/KlibbrPreview";
import { OsPreview } from "@/components/home/previews/OsPreview";
import { FactoryPreview } from "@/components/home/previews/FactoryPreview";
import { VoicePreview } from "@/components/home/previews/VoicePreview";
import { MoodPreview } from "@/components/home/previews/MoodPreview";
import { AnomalyPreview } from "@/components/home/previews/AnomalyPreview";
import { ScribePreview } from "@/components/home/previews/ScribePreview";
import { AgentsPreview } from "@/components/home/previews/AgentsPreview";

/**
 * Live previews built for specific projects, keyed by slug. Cards and case-study
 * headers use these when a project has no screenshot of its own, so a project
 * looks the same everywhere it appears.
 */
const registry: Record<string, () => React.ReactNode> = {
  klibbr: () => <KlibbrPreview />,
  "8flamez-os": () => <OsPreview />,
  "content-factory": () => <FactoryPreview />,
  "what-does-your-voice-look-like": () => <VoicePreview />,
  "paint-my-mood": () => <MoodPreview />,
  "data-stream-anomaly-detection": () => <AnomalyPreview />,
  "free-scribe": () => <ScribePreview />,
  "research-agents": () => <AgentsPreview />,
};

export { hasPreview } from "./previewSlugs";

export function ProjectPreview({ slug, className }: { slug: string; className?: string }) {
  const render = registry[slug];
  if (!render) return null;
  return <div className={["rz-previewbox", className].filter(Boolean).join(" ")}>{render()}</div>;
}
