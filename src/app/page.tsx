import { home } from "@/resources";
import { Hero } from "@/components/home/Hero";
import { Collaborators } from "@/components/home/Collaborators";
import { Intro } from "@/components/home/Intro";
import { Showcase } from "@/components/home/Showcase";
import { LabSection } from "@/components/home/LabSection";
import { OutsideCode } from "@/components/home/OutsideCode";
import { Proof } from "@/components/home/Proof";
import { Journey } from "@/components/home/Journey";
import { JsonLd, pageMetadata, PageSchema, personJsonLd } from "@/components/seo";
import { getProjects } from "@/utils/utils";

export async function generateMetadata() {
  return pageMetadata({ title: home.title, description: home.description, path: home.path });
}

export default function Home() {
  const labCount = getProjects("lab").filter((p) => p.metadata.published && !p.metadata.archive).length;

  return (
    <div className="rz-home">
      <PageSchema title={home.title} description={home.description} path={home.path} />
      <JsonLd id="person" data={personJsonLd()} />

      <Hero />
      <Collaborators />
      <Proof labCount={labCount} />
      <Intro />
      <Journey labCount={labCount} />
      <Showcase />
      <LabSection count={labCount} />
      <OutsideCode />
    </div>
  );
}
