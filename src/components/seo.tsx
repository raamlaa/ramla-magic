import { Meta, Schema } from "@once-ui-system/core";
import type { Metadata } from "next";
import { about, baseURL, person, sameAs } from "@/resources";

const ogImage = (title: string) => `/api/og/generate?title=${encodeURIComponent(title)}`;

/**
 * Once UI's Meta.generate plus a canonical URL on every page.
 * `image` defaults to the generated Open Graph card for the title.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  type,
  publishedTime,
  noindex,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  noindex?: boolean;
}): Metadata {
  const meta = Meta.generate({
    title,
    description,
    baseURL,
    path,
    image: image || ogImage(title),
    type,
    publishedTime,
    noindex,
  });
  return {
    ...meta,
    metadataBase: new URL(baseURL),
    alternates: { ...(meta.alternates ?? {}), canonical: `${baseURL}${path === "/" ? "" : path}` },
  };
}

const author = {
  name: person.name,
  url: `${baseURL}${about.path}`,
  image: `${baseURL}${person.avatar}`,
};

/** Once UI's WebPage/Article schema with the site author filled in. */
export function PageSchema({
  title,
  description,
  path,
  as = "webPage",
  image,
  datePublished,
}: {
  title: string;
  description: string;
  path: string;
  as?: "webPage" | "blogPosting" | "article";
  image?: string;
  datePublished?: string;
}) {
  return (
    <Schema
      as={as}
      baseURL={baseURL}
      path={path}
      title={title}
      description={description}
      image={image || ogImage(title)}
      datePublished={datePublished}
      author={author}
    />
  );
}

/** Renders a JSON-LD block. Content is serialised, never user input. */
export function JsonLd({ id, data }: { id: string; data: Record<string, unknown> }) {
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return (
    <script
      id={id}
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: serialised structured data
      dangerouslySetInnerHTML={{ __html: json }}
    />
  );
}

export const personJsonLd = () => ({
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": `${baseURL}/#person`,
  name: person.name,
  jobTitle: person.role,
  url: baseURL,
  image: `${baseURL}${person.avatar}`,
  email: `mailto:${person.email}`,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Dubai",
    addressCountry: "AE",
  },
  knowsLanguage: person.languages,
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: "Faculty of Sciences of Tunis, University of Tunis El Manar",
  },
  worksFor: { "@type": "Organization", name: "8Flamez", url: "https://8flamez.co/" },
  sameAs: Object.values(sameAs),
});

/** CreativeWork (case studies) or SoftwareSourceCode (experiments with a public repo). */
export function projectJsonLd({
  title,
  description,
  path,
  image,
  datePublished,
  github,
  stack,
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  datePublished?: string;
  github?: string;
  stack?: string[];
}) {
  const base = {
    "@context": "https://schema.org",
    name: title,
    description,
    url: `${baseURL}${path}`,
    ...(image && { image: image.startsWith("http") ? image : `${baseURL}${image}` }),
    ...(datePublished && { datePublished }),
    author: { "@id": `${baseURL}/#person`, "@type": "Person", name: person.name },
  };
  if (github) {
    return {
      ...base,
      "@type": "SoftwareSourceCode",
      codeRepository: github,
      ...(stack && stack.length > 0 && { programmingLanguage: stack }),
    };
  }
  return { ...base, "@type": "CreativeWork" };
}
