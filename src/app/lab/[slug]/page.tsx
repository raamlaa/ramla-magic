import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { lab } from "@/resources";
import { getProject, getProjects, hasDetailPage } from "@/utils/utils";
import { CaseStudy } from "@/components/work/CaseStudy";
import { pageMetadata } from "@/components/seo";

// Only slugs returned by generateStaticParams exist. Drafts are never generated in production.
export const dynamicParams = false;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  // Archive entries without a write-up link straight to their repository instead.
  return getProjects("lab")
    .filter(hasDetailPage)
    .map((post) => ({ slug: post.slug }));
}

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = getProject("lab", (await params).slug);
  if (!post) return {};

  const cover = post.metadata.image || post.metadata.images[0];
  return pageMetadata({
    title: `${post.metadata.seoTitle || post.metadata.title} – Lab`,
    description: post.metadata.seoDescription || post.metadata.summary,
    path: `${lab.path}/${post.slug}`,
    image: cover?.startsWith("/") ? cover : undefined,
    type: "article",
    publishedTime: post.metadata.publishedAt,
    noindex: !post.metadata.published,
  });
}

export default async function LabProject({ params }: Params) {
  const post = getProject("lab", (await params).slug);
  if (!post || !hasDetailPage(post)) notFound();

  return <CaseStudy post={post} collection="lab" />;
}
