import { Column, Flex, Grid, Heading, SmartLink, Text } from "@once-ui-system/core";
import { ProjectCard } from "@/components/ProjectCard";
import { home, lab, work } from "@/resources";
import { findProjectAnywhere } from "@/utils/utils";
import { cardMeta } from "@/utils/projectTypes";

/** A short personal intro, then a handful of hand-picked projects from Work and the Lab. */
export function SelectedWork() {
  const projects = home.selectedWork.slugs
    .map((slug: string) => findProjectAnywhere(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <Column fillWidth maxWidth="m" gap="80" paddingX="l" paddingBottom="80">
      {home.intro?.length > 0 && (
        <Column as="section" gap="16" maxWidth="s" aria-label="About me">
          {home.intro.map((line: string) => (
            <Text key={line} variant="heading-default-l" onBackground="neutral-medium" wrap="balance">
              {line}
            </Text>
          ))}
        </Column>
      )}

      {home.selectedWork.display && projects.length > 0 && (
        <Column as="section" gap="l" fillWidth aria-labelledby="selected-work">
          <Flex fillWidth horizontal="between" vertical="end" gap="16" wrap>
            <Heading as="h2" id="selected-work" variant="display-strong-xs">
              {home.selectedWork.title}
            </Heading>
            <Flex gap="20" wrap>
              <SmartLink href={work.path} suffixIcon="arrowRight">
                <Text variant="body-default-m">All work</Text>
              </SmartLink>
              <SmartLink href={lab.path} suffixIcon="arrowRight">
                <Text variant="body-default-m">Visit the Lab</Text>
              </SmartLink>
            </Flex>
          </Flex>
          <Grid columns="2" s={{ columns: "1" }} gap="l" fillWidth>
            {projects.map((p) => (
              <ProjectCard
                key={`${p.collection}-${p.slug}`}
                href={p.href}
                images={p.images}
                title={p.title}
                description={p.subtitle || p.summary}
                category={p.tag}
                tags={p.tags}
                comparison={p.comparison}
                meta={cardMeta(p)}
                coverLabel={p.categories[0]}
                draft={p.draft}
              />
            ))}
          </Grid>
        </Column>
      )}
    </Column>
  );
}
