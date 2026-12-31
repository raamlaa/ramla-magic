import { Column, Heading, SmartLink, Text } from "@once-ui-system/core";
import { work } from "@/resources";
import { Projects } from "@/components/work/Projects";
import { Credits } from "@/components/work/Credits";
import { pageMetadata, PageSchema } from "@/components/seo";

export async function generateMetadata() {
  return pageMetadata({ title: work.title, description: work.description, path: work.path });
}

export default function Work() {
  return (
    <Column maxWidth="l" fillWidth gap="xl">
      <PageSchema title={work.title} description={work.description} path={work.path} />
      <Column gap="8" paddingX="l">
        <Heading as="h1" variant="display-strong-s">
          Work
        </Heading>
        <Text variant="body-default-l" onBackground="neutral-weak" wrap="balance" style={{ maxWidth: "42em" }}>
          I lead technology and AI at{" "}
          <SmartLink href="https://www.8flamez.co/">8Flamez</SmartLink>, the agency that runs the
          business behind AboFlah, the Arab world’s biggest YouTuber. I design the workflows and
          business rules that connect a brand’s first message to a creator’s campaign and the final invoice.
        </Text>
      </Column>
      <Column paddingX="l" fillWidth>
        <Credits />
      </Column>
      <Column paddingX="l" fillWidth>
        <Projects
          collection="work"
          categories={work.categories}
          sections={work.sections}
          filterLabel="Filter work by type"
        />
      </Column>
    </Column>
  );
}
