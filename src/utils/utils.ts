import fs from "fs";
import path from "path";
import matter from "gray-matter";
import { notFound } from "next/navigation";
import type { ProjectCardData, ProjectStatus } from "./projectTypes";

export { statusLabels } from "./projectTypes";
export type { ProjectCardData, ProjectStatus } from "./projectTypes";

type Team = {
  name: string;
  role: string;
  avatar: string;
  linkedIn: string;
};

export type Collaborator = {
  name: string;
  url?: string;
  note?: string;
};

export type Metadata = {
  // Original fields (blog posts and work case studies)
  title: string;
  publishedAt: string;
  summary: string;
  image?: string;
  images: string[];
  tag?: string;
  tags?: string[];
  team: Team[];
  link?: string;
  comparison?: boolean;

  // Extended project fields. All optional.
  subtitle?: string;
  categories: string[];
  company?: string;
  role?: string;
  year?: string;
  status?: ProjectStatus;
  projectType?: string;
  contribution?: string;
  collaborators: Collaborator[];
  credits?: string;
  stack: string[];
  video?: string;
  videoPoster?: string;
  github?: string;
  demo?: string;
  url?: string;
  featured: boolean;
  published: boolean;
  order?: number;
  related: string[];
  archive: boolean;
  seoTitle?: string;
  seoDescription?: string;

  // /work grouping and card overrides
  section?: string;
  card?: { title?: string; summary?: string; label?: string };

  // Blog: the year a story is about, shown as "2025 retrospective" on drafts.
  storyYear?: string;
};

export type Post = {
  metadata: Metadata;
  slug: string;
  content: string;
};

/** Drafts are only visible while running `npm run dev`. */
export const showDrafts = process.env.NODE_ENV === "development";

function getMDXFiles(dir: string) {
  if (!fs.existsSync(dir)) {
    notFound();
  }

  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx");
}

const asArray = <T,>(value: unknown): T[] => (Array.isArray(value) ? (value as T[]) : []);
const asString = (value: unknown): string | undefined =>
  value === undefined || value === null || value === "" ? undefined : String(value);

function readMDXFile(filePath: string) {
  if (!fs.existsSync(filePath)) {
    notFound();
  }

  const rawContent = fs.readFileSync(filePath, "utf-8");
  const { data, content } = matter(rawContent);

  const metadata: Metadata = {
    title: data.title || "",
    publishedAt: data.publishedAt,
    summary: data.summary || "",
    image: data.image || "",
    images: asArray<string>(data.images),
    tag: data.tag || "",
    tags: asArray<string>(data.tags),
    team: asArray<Team>(data.team),
    link: data.link || "",
    comparison: data.comparison || false,

    subtitle: asString(data.subtitle),
    categories: asArray<string>(data.categories),
    company: asString(data.company),
    role: asString(data.role),
    year: asString(data.year),
    status: asString(data.status) as ProjectStatus | undefined,
    projectType: asString(data.projectType),
    contribution: asString(data.contribution),
    collaborators: asArray<Collaborator>(data.collaborators),
    credits: asString(data.credits),
    stack: asArray<string>(data.stack),
    video: asString(data.video),
    videoPoster: asString(data.videoPoster),
    github: asString(data.github),
    demo: asString(data.demo),
    url: asString(data.url),
    featured: data.featured === true,
    // Anything not explicitly marked `published: false` is published.
    published: data.published !== false,
    order: typeof data.order === "number" ? data.order : undefined,
    related: asArray<string>(data.related),
    archive: data.archive === true,
    seoTitle: asString(data.seoTitle),
    seoDescription: asString(data.seoDescription),
    section: asString(data.section),
    card:
      data.card && typeof data.card === "object"
        ? { title: asString(data.card.title), summary: asString(data.card.summary), label: asString(data.card.label) }
        : undefined,
    storyYear: asString(data.storyYear),
  };

  return { metadata, content };
}

function getMDXData(dir: string): Post[] {
  const mdxFiles = getMDXFiles(dir);
  return mdxFiles.map((file) => {
    const { metadata, content } = readMDXFile(path.join(dir, file));
    const slug = path.basename(file, path.extname(file));

    return {
      metadata,
      slug,
      content,
    };
  });
}

/**
 * Reads every .mdx file in a folder. Drafts (`published: false`) are left out
 * of production builds, so they never reach a route, the sitemap or a client bundle.
 */
export function getPosts(customPath = ["", "", "", ""], options: { includeDrafts?: boolean } = {}) {
  const includeDrafts = options.includeDrafts ?? showDrafts;
  const postsDir = path.join(process.cwd(), ...customPath);
  return getMDXData(postsDir).filter((post) => includeDrafts || post.metadata.published);
}

/* ------------------------------------------------------------------ */
/* Projects: work case studies and lab experiments                     */
/* ------------------------------------------------------------------ */

export type { Collection } from "./projectTypes";
import type { Collection } from "./projectTypes";

const collectionPaths: Record<Collection, string[]> = {
  work: ["src", "app", "work", "projects"],
  lab: ["src", "app", "lab", "projects"],
};

/** `order` first (lowest wins), then newest `publishedAt`. */
export function sortProjects(posts: Post[]) {
  return [...posts].sort((a, b) => {
    const ao = a.metadata.order ?? Number.POSITIVE_INFINITY;
    const bo = b.metadata.order ?? Number.POSITIVE_INFINITY;
    if (ao !== bo) return ao - bo;
    return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
  });
}

export function getProjects(collection: Collection, options: { includeDrafts?: boolean } = {}) {
  return sortProjects(getPosts(collectionPaths[collection], options));
}

export function getProject(collection: Collection, slug: string) {
  return getProjects(collection).find((post) => post.slug === slug);
}

/** The year a blog post is grouped under: its story year, else the year it was published. */
export const storyYearOf = (post: Post) =>
  post.metadata.storyYear || (post.metadata.publishedAt || "").slice(0, 4);

/** Reading time from the MDX body: words at 220 a minute, MDX comments and tags left out. */
export function readingMinutes(content: string) {
  const text = content
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_>`\[\]()|-]/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/**
 * Whether an internal link points at a page that exists in this build. Drafts only
 * exist in development, so links to them disappear from production on their own.
 */
export function isLiveRoute(href: string) {
  const [path] = href.split("#");
  const m = path.match(/^\/(blog|work|lab)\/([^/]+)$/);
  if (!m) return true;
  const [, section, slug] = m;
  if (section === "blog") return getPosts(["src", "app", "blog", "posts"]).some((p) => p.slug === slug);
  return getProjects(section as Collection).some((p) => p.slug === slug);
}

/** A project has its own page when its MDX file has a body. */
export const hasDetailPage = (post: Post) => post.content.trim().length > 0;

export function toCardData(post: Post, collection: Collection): ProjectCardData {
  const detail = hasDetailPage(post);
  const externalLink = post.metadata.link || post.metadata.url || post.metadata.demo || post.metadata.github;
  return {
    slug: post.slug,
    collection,
    href: detail || !externalLink ? `/${collection}/${post.slug}` : externalLink,
    external: !detail && Boolean(externalLink),
    title: post.metadata.title,
    subtitle: post.metadata.subtitle,
    summary: post.metadata.summary,
    images: post.metadata.images,
    comparison: post.metadata.comparison ?? false,
    tag: post.metadata.tag,
    tags: post.metadata.tags ?? [],
    categories: post.metadata.categories,
    status: post.metadata.status,
    year: post.metadata.year,
    stack: post.metadata.stack,
    draft: !post.metadata.published,
    section: post.metadata.section,
    cardTitle: post.metadata.card?.title,
    cardSummary: post.metadata.card?.summary,
    cardLabel: post.metadata.card?.label,
  };
}

/** Looks a slug up in work first, then the lab. Used for related projects and the homepage. */
export function findProjectAnywhere(slug: string): ProjectCardData | undefined {
  for (const collection of ["work", "lab"] as Collection[]) {
    const post = getProject(collection, slug);
    if (post) return toCardData(post, collection);
  }
  return undefined;
}
