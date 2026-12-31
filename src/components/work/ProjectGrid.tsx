"use client";

import { useMemo, useState } from "react";
import { Column, Flex, Grid, Heading, RevealFx, Text, ToggleButton } from "@once-ui-system/core";
import { ProjectCard } from "@/components/ProjectCard";
import { cardMeta, type ProjectCardData } from "@/utils/projectTypes";

export type ProjectSection = { id: string; title: string; line?: string };

interface ProjectGridProps {
  /** Year groups, in order. When set, the filtered list is grouped by `section`. */
  sections?: ProjectSection[];
  projects: ProjectCardData[];
  /** Filter order. Categories without a matching project are hidden. */
  categories?: string[];
  /** Accessible name for the filter group, e.g. "Filter work". */
  filterLabel?: string;
  /** Number of cards that load their image eagerly. */
  priorityCount?: number;
}

const ALL = "All";

export function ProjectGrid({
  projects,
  categories = [],
  filterLabel = "Filter projects",
  priorityCount = 2,
  sections,
}: ProjectGridProps) {
  const [active, setActive] = useState<string>(ALL);

  const available = useMemo(
    () => categories.filter((c) => projects.some((p) => p.categories.includes(c))),
    [categories, projects],
  );

  const visible = useMemo(
    () => (active === ALL ? projects : projects.filter((p) => p.categories.includes(active))),
    [active, projects],
  );

  // Filter first, then group, so one selection updates every year and empty years drop out.
  const groups = useMemo(() => {
    if (!sections) return null;
    const known = new Set(sections.map((s) => s.id));
    const all = [
      ...sections,
      { id: "more", title: "More work" },
      { id: "drafts", title: "Drafts (dev only)", line: "Unpublished entries. These never reach the production site." },
    ];
    let offset = 0;
    return all
      .map((s) => ({
        ...s,
        items: visible.filter((p) => {
          if (p.section && known.has(p.section)) return p.section === s.id;
          return s.id === (p.draft ? "drafts" : "more");
        }),
      }))
      .filter((g) => g.items.length > 0)
      .map((g) => {
        const withOffset = { ...g, offset };
        offset += g.items.length;
        return withOffset;
      });
  }, [sections, visible]);

  const renderGrid = (items: ProjectCardData[], headingAs: "h2" | "h3", offset: number) => (
    <Grid columns="2" m={{ columns: "2" }} s={{ columns: "1" }} fillWidth gap="l">
      {items.map((project, index) => (
        <ProjectCard
          key={`${project.collection}-${project.slug}`}
          priority={offset + index < priorityCount}
          href={project.href}
          images={project.images}
          title={project.cardTitle || project.title}
          description={project.cardSummary || project.subtitle || project.summary}
          category={project.tag}
          tags={project.tags}
          comparison={project.comparison}
          meta={cardMeta(project)}
          coverLabel={project.categories[0]}
          draft={project.draft}
          headingAs={headingAs}
          slug={project.slug}
        />
      ))}
    </Grid>
  );

  return (
    <Column fillWidth gap="l">
      {available.length > 1 && (
        <Flex
          role="group"
          aria-label={filterLabel}
          gap="4"
          wrap
          padding="4"
          radius="m-4"
          border="neutral-alpha-weak"
          background="page"
          fitWidth
          style={{ maxWidth: "100%" }}
        >
          {[ALL, ...available].map((category) => (
            <ToggleButton
              key={category}
              type="button"
              size="m"
              label={category}
              selected={active === category}
              aria-pressed={active === category}
              onClick={() => setActive(category)}
            />
          ))}
        </Flex>
      )}

      <Text
        as="p"
        variant="body-default-s"
        onBackground="neutral-weak"
        aria-live="polite"
        style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}
      >
        {`Showing ${visible.length} ${visible.length === 1 ? "project" : "projects"}`}
      </Text>

      <RevealFx key={active} translateY="4" speed="fast" fillWidth>
        {groups ? (
          <Column fillWidth gap="64">
            {groups.map((group) => (
              <Column key={group.id} as="section" fillWidth gap="l" aria-labelledby={`work-${group.id}`}>
                <Column gap="8">
                  <Heading as="h2" id={`work-${group.id}`} variant="heading-strong-xl">
                    {group.title}
                  </Heading>
                  {group.line && (
                    <Text variant="body-default-m" onBackground="neutral-weak" wrap="balance" style={{ maxWidth: "40em" }}>
                      {group.line}
                    </Text>
                  )}
                </Column>
                {renderGrid(group.items, "h3", group.offset)}
              </Column>
            ))}
          </Column>
        ) : (
          renderGrid(visible, "h2", 0)
        )}
      </RevealFx>
    </Column>
  );
}
