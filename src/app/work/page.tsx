import { Column, Heading, Text } from "@once-ui-system/core";
import { work } from "@/resources";
import { Projects } from "@/components/work/Projects";
import { pageMetadata, PageSchema } from "@/components/seo";

export async function generateMetadata() {
  return pageMetadata({ title: work.title, description: work.description, path: work.path });
}

export default function Work() {
  return (
    <Column maxWidth="l" fillWidth gap="l">
      <PageSchema title={work.title} description={work.description} path={work.path} />
      <Column gap="8" paddingX="l">
        <Heading as="h1" variant="display-strong-s">
          Work
        </Heading>
        <Text variant="body-default-l" onBackground="neutral-weak" wrap="balance">
          Products I’ve led, platforms I’ve helped build, and the storytelling work for creators
          that taught me who I’m building for.
        </Text>
      </Column>
      <Column paddingX="l" fillWidth>
        <Projects collection="work" categories={work.categories} filterLabel="Filter work by type" />
      </Column>
    </Column>
  );
}
