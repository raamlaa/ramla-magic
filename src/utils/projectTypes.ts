// Types and labels shared by server code (utils.ts) and client components.
// Keep this file free of Node APIs such as fs.

/**
 * Where a project stands. Shown as a small label on cards and case studies,
 * so visitors can tell launched work from experiments and things in progress.
 */
export type ProjectStatus =
  | "launched"
  | "live"
  | "in-development"
  | "prototype"
  | "experiment"
  | "concept"
  | "archived";

export const statusLabels: Record<ProjectStatus, string> = {
  launched: "Launched",
  live: "Live",
  "in-development": "In development",
  prototype: "Prototype",
  experiment: "Experiment",
  concept: "Concept",
  archived: "Archived",
};

export type Collection = "work" | "lab";

/**
 * The serialisable subset of a project that client components (cards, filters) need.
 * The MDX body is deliberately left out to keep client bundles small.
 */
export type ProjectCardData = {
  slug: string;
  collection: Collection;
  href: string;
  external: boolean;
  title: string;
  subtitle?: string;
  summary: string;
  images: string[];
  comparison: boolean;
  tag?: string;
  tags: string[];
  categories: string[];
  status?: ProjectStatus;
  year?: string;
  stack: string[];
  draft: boolean;
  /** Year group on /work ("2026", "2025", "earlier"). */
  section?: string;
  /** Card-only overrides, so a case study can keep a longer page title. */
  cardTitle?: string;
  cardSummary?: string;
  cardLabel?: string;
};


/** "In development · 2025" style line shown above a card title. */
export function cardMeta(project: Pick<ProjectCardData, "status" | "year"> & { cardLabel?: string }) {
  if (project.cardLabel) return project.cardLabel;
  return [project.status ? statusLabels[project.status] : undefined, project.year]
    .filter(Boolean)
    .join(" · ");
}
