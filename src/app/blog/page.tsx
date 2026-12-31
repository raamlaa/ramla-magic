import { Column, Heading, Schema, Text } from "@once-ui-system/core";
import { Mailchimp } from "@/components";
import { Posts } from "@/components/blog/Posts";
import { pageMetadata } from "@/components/seo";
import { baseURL, blog, person, newsletter } from "@/resources";

export async function generateMetadata() {
  return pageMetadata({ title: blog.title, description: blog.description, path: blog.path });
}

export default function Blog() {
  return (
    <Column maxWidth="s">
      <Schema
        as="blogPosting"
        baseURL={baseURL}
        title={blog.title}
        description={blog.description}
        path={blog.path}
        image={`/api/og/generate?title=${encodeURIComponent(blog.title)}`}
        author={{
          name: person.name,
          url: `${baseURL}/blog`,
          image: `${baseURL}${person.avatar}`,
        }}
      />
      <Heading marginBottom="m" variant="display-strong-s">
        {blog.title}
      </Heading>
      <Text as="p" variant="body-default-l" onBackground="neutral-weak" wrap="balance" marginBottom="xl">
        {blog.intro}
      </Text>
      <Posts />
      {newsletter.display && <Mailchimp newsletter={newsletter} />}
    </Column>
  );
}
