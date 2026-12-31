import { Column } from "@once-ui-system/core";
import { getProjects, toCardData, type Collection } from "@/utils/utils";
import { ProjectGrid, type ProjectSection } from "./ProjectGrid";

interface ProjectsProps {
  collection?: Collection;
  range?: [number, number?];
  /** Filter order; pass an empty array to hide filters. */
  categories?: string[];
  filterLabel?: string;
  /** Leave out archived (`archive: true`) entries, e.g. the Lab's engineering archive. */
  excludeArchive?: boolean;
  /** Group the list into these year sections (work index). */
  sections?: ProjectSection[];
}

export function Projects({
  collection = "work",
  range,
  categories = [],
  filterLabel,
  excludeArchive = false,
  sections,
}: ProjectsProps) {
  const all = getProjects(collection).filter((p) => !(excludeArchive && p.metadata.archive));

  const displayed = range ? all.slice(range[0] - 1, range[1] ?? all.length) : all;

  if (displayed.length === 0) return null;

  return (
    <Column fillWidth marginBottom="40">
      <ProjectGrid
        projects={displayed.map((post) => toCardData(post, collection))}
        categories={categories}
        filterLabel={filterLabel}
        sections={sections}
      />
    </Column>
  );
}
