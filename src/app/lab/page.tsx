import { Column, Heading, Text } from "@once-ui-system/core";
import { lab } from "@/resources";
import { getProjects, toCardData } from "@/utils/utils";
import { ProjectGrid } from "@/components/work/ProjectGrid";
import { Archive } from "@/components/lab/Archive";
import { SmallTools } from "@/components/lab/SmallTools";
import { pageMetadata, PageSchema } from "@/components/seo";

export async function generateMetadata() {
  return pageMetadata({ title: lab.title, description: lab.description, path: lab.path });
}

export default function Lab() {
  const all = getProjects("lab");
  const experiments = all.filter((p) => !p.metadata.archive);
  const archive = all.filter((p) => p.metadata.archive);

  return (
    <Column maxWidth="l" fillWidth gap="xl">
      <PageSchema title={lab.title} description={lab.description} path={lab.path} />

      <Column gap="16" paddingX="l">
        <Heading as="h1" variant="display-strong-s">
          {lab.heading}
        </Heading>
        <Column gap="4">
          {lab.intro.map((line) => (
            <Text key={line} variant="body-default-l" onBackground="neutral-weak" wrap="balance">
              {line}
            </Text>
          ))}
        </Column>
      </Column>

      <Column paddingX="l" fillWidth>
        <ProjectGrid
          projects={experiments.map((p) => toCardData(p, "lab"))}
          categories={lab.categories}
          filterLabel="Filter experiments by type"
        />
      </Column>

      <Column paddingX="l" fillWidth>
        <SmallTools />
      </Column>

      <Column paddingX="l" fillWidth marginBottom="40">
        <Archive
          title={lab.archive.title}
          description={lab.archive.description}
          items={archive}
        />
      </Column>
    </Column>
  );
}
