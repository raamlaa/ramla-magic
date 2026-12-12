/**
 * Which projects have a live preview (see components/previews.tsx). Kept in a
 * plain module so server components can ask without importing client code.
 */
const withPreview = new Set([
  "klibbr",
  "8flamez-os",
  "content-factory",
  "what-does-your-voice-look-like",
  "paint-my-mood",
  "data-stream-anomaly-detection",
  "free-scribe",
  "research-agents",
]);

// Pages that already embed the full experiment don't need the miniature on top.
const notInHero = new Set(["what-does-your-voice-look-like"]);

export function hasPreview(slug?: string, place: "card" | "hero" = "card") {
  if (!slug || !withPreview.has(slug)) return false;
  return place === "card" || !notInHero.has(slug);
}
