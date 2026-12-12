import { getPosts, getProjects, hasDetailPage } from "@/utils/utils";
import { baseURL, routes as routesConfig } from "@/resources";

// Drafts are filtered out by getPosts/getProjects in production builds.
export default async function sitemap() {
  const blogs = getPosts(["src", "app", "blog", "posts"]).map((post) => ({
    url: `${baseURL}/blog/${post.slug}`,
    lastModified: post.metadata.publishedAt,
  }));

  const projectPages = (["work", "lab"] as const).flatMap((collection) =>
    getProjects(collection)
      .filter((post) => post.metadata.published && hasDetailPage(post))
      .map((post) => ({
        url: `${baseURL}/${collection}/${post.slug}`,
        lastModified: post.metadata.publishedAt,
      })),
  );

  const activeRoutes = Object.keys(routesConfig).filter(
    (route) => routesConfig[route as keyof typeof routesConfig],
  );

  const routes = activeRoutes.map((route) => ({
    url: `${baseURL}${route !== "/" ? route : ""}`,
    lastModified: new Date().toISOString().split("T")[0],
  }));

  return [...routes, ...blogs, ...projectPages];
}
