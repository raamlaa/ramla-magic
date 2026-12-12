import { Column } from "@once-ui-system/core";
import { home } from "@/resources";
import { HeroSection } from "@/components/home/HeroSection";
import { SelectedWork } from "@/components/home/SelectedWork";
import { JsonLd, pageMetadata, PageSchema, personJsonLd } from "@/components/seo";
import { getProjects } from "@/utils/utils";

export async function generateMetadata() {
  return pageMetadata({ title: home.title, description: home.description, path: home.path });
}

export default function Home() {
  const labCount = getProjects("lab").filter(
    (p) => p.metadata.published && !p.metadata.archive,
  ).length;

  return (
    <Column fillWidth horizontal="center" vertical="center">
      <PageSchema title={home.title} description={home.description} path={home.path} />
      <JsonLd id="person" data={personJsonLd()} />

      <HeroSection labCount={labCount} />
      <SelectedWork />
    </Column>
  );
}
