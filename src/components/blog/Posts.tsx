import { getPosts, storyYearOf, type Post as PostType } from "@/utils/utils";
import { Column, Grid, Heading } from "@once-ui-system/core";
import Post from "./Post";

/** Newest publication first; drafts (no real date yet) lead their year. */
function byDate(a: PostType, b: PostType) {
  if (a.metadata.published !== b.metadata.published) return a.metadata.published ? 1 : -1;
  return new Date(b.metadata.publishedAt).getTime() - new Date(a.metadata.publishedAt).getTime();
}

/**
 * Every post exactly once, grouped by the year the story is about (newest year
 * first). New retrospectives carry `storyYear`; older posts fall back to the year
 * they were published.
 */
export function Posts() {
  const posts = getPosts(["src", "app", "blog", "posts"]);
  const years = Array.from(new Set(posts.map(storyYearOf))).sort((a, b) => b.localeCompare(a));

  return (
    <Column fillWidth gap="48">
      {years.map((year) => {
        const items = posts.filter((p) => storyYearOf(p) === year).sort(byDate);
        return (
          <Column key={year} as="section" fillWidth gap="16" aria-labelledby={`posts-${year}`}>
            <Heading as="h2" id={`posts-${year}`} variant="heading-strong-xl">
              {year}
            </Heading>
            <Grid columns="2" s={{ columns: "1" }} fillWidth gap="12">
              {/* Card data only: Post is a client component, so a full body would ship to the browser. */}
              {items.map((post) => (
                <Post key={post.slug} post={{ slug: post.slug, metadata: post.metadata }} thumbnail={Boolean(post.metadata.image)} headingAs="h3" />
              ))}
            </Grid>
          </Column>
        );
      })}
    </Column>
  );
}
