"use client";

import { useMemo, useState } from "react";
import { Column, Flex, Grid, RevealFx, Text, ToggleButton } from "@once-ui-system/core";
import { ProjectCard } from "@/components/ProjectCard";
import { cardMeta, type ProjectCardData } from "@/utils/projectTypes";

interface ProjectGridProps {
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
        <Grid columns="2" m={{ columns: "2" }} s={{ columns: "1" }} fillWidth gap="l">
          {visible.map((project, index) => (
            <ProjectCard
              key={`${project.collection}-${project.slug}`}
              priority={index < priorityCount}
              href={project.href}
              images={project.images}
              title={project.title}
              description={project.subtitle || project.summary}
              category={project.tag}
              tags={project.tags}
              comparison={project.comparison}
              meta={cardMeta(project)}
              coverLabel={project.categories[0]}
              draft={project.draft}
              headingAs="h2"
              slug={project.slug}
            />
          ))}
        </Grid>
      </RevealFx>
    </Column>
  );
}
