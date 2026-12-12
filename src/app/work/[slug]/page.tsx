import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { work } from "@/resources";
import { getProject, getProjects, hasDetailPage } from "@/utils/utils";
import { CaseStudy } from "@/components/work/CaseStudy";
import { pageMetadata } from "@/components/seo";

// Only slugs returned by generateStaticParams exist. Drafts are never generated in production.
export const dynamicParams = false;

export async function generateStaticParams(): Promise<{ slug: string }[]> {
  // Entries without a write-up (e.g. a card that links to a live site) get no page.
  return getProjects("work")
    .filter(hasDetailPage)
    .map((post) => ({ slug: post.slug }));
}

type Params = { params: Promise<{ slug: string | string[] }> };

async function resolveSlug(params: Params["params"]) {
  const { slug } = await params;
  return Array.isArray(slug) ? slug.join("/") : slug || "";
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const post = getProject("work", await resolveSlug(params));
  if (!post) return {};

  const cover = post.metadata.image || post.metadata.images[0];
  return pageMetadata({
    title: `${post.metadata.seoTitle || post.metadata.title} – Work`,
    description: post.metadata.seoDescription || post.metadata.summary,
    path: `${work.path}/${post.slug}`,
    image: cover?.startsWith("/") ? cover : undefined,
    type: "article",
    publishedTime: post.metadata.publishedAt,
    noindex: !post.metadata.published,
  });
}

export default async function Project({ params }: Params) {
  const post = getProject("work", await resolveSlug(params));
  if (!post || !hasDetailPage(post)) notFound();

  return <CaseStudy post={post} collection="work" />;
}
