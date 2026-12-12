import React from "react";
import {
  AvatarGroup,
  Button,
  Column,
  Flex,
  Grid,
  Heading,
  Line,
  Media,
  SmartLink,
  Text,
} from "@once-ui-system/core";
import { CustomMDX, ScrollToHash } from "@/components";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectVideo } from "@/components/ProjectVideo";
import { TypographicCover } from "@/components/TypographicCover";
import { ProjectPreview } from "@/components/previews";
import { hasPreview } from "@/components/previewSlugs";
import { JsonLd, PageSchema, projectJsonLd } from "@/components/seo";
import { formatDate } from "@/utils/formatDate";
import {
  findProjectAnywhere,
  statusLabels,
  type Collection,
  type Post,
} from "@/utils/utils";
import { cardMeta } from "@/utils/projectTypes";

const backLabel: Record<Collection, string> = { work: "Work", lab: "Lab" };

function Fact({
  label,
  children,
  inRow = false,
}: {
  label: string;
  children: React.ReactNode;
  inRow?: boolean;
}) {
  return (
    <Column gap="4" style={inRow ? { minWidth: "8rem", flex: "1 1 8rem" } : undefined}>
      <Text variant="label-default-s" onBackground="neutral-weak">
        {label}
      </Text>
      <Text variant="body-default-s" onBackground="neutral-strong">
        {children}
      </Text>
    </Column>
  );
}

export function CaseStudy({ post, collection }: { post: Post; collection: Collection }) {
  const m = post.metadata;
  const path = `/${collection}/${post.slug}`;
  const description = m.seoDescription || m.summary;
  const cover = m.image || m.images[0];

  const avatars = m.team?.map((member) => ({ src: member.avatar })) || [];

  const facts: { label: string; value?: React.ReactNode }[] = [
    { label: "Role", value: m.role },
    { label: "Company", value: m.company },
    { label: "Type", value: m.projectType },
    { label: "Status", value: m.status ? statusLabels[m.status] : undefined },
    { label: "Year", value: m.year },
  ];
  const shownFacts = facts.filter((f) => f.value);

  const links = [
    m.demo && { label: "Live demo", href: m.demo, icon: "arrowUpRightFromSquare" },
    m.url && { label: "Visit project", href: m.url, icon: "arrowUpRightFromSquare" },
    m.github && { label: "Source code", href: m.github, icon: "github" },
  ].filter(Boolean) as { label: string; href: string; icon: string }[];

  const related = m.related
    .map((slug) => findProjectAnywhere(slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  // Legacy case studies already open with their own comparison/hero inside the MDX body.
  const showCover = !m.comparison;

  return (
    <Column as="section" maxWidth="m" horizontal="center" gap="l" fillWidth>
      <PageSchema
        as="blogPosting"
        title={m.seoTitle || m.title}
        description={description}
        path={path}
        image={cover && cover.startsWith("/") ? cover : undefined}
        datePublished={m.publishedAt}
      />
      <JsonLd
        id={`project-${collection}-${post.slug}`}
        data={projectJsonLd({
          title: m.title,
          description,
          path,
          image: cover,
          datePublished: m.publishedAt,
          github: m.github,
          stack: m.stack,
        })}
      />

      <Column maxWidth="xs" gap="16" fillWidth>
        <Button
          data-border="rounded"
          href={`/${collection}`}
          variant="tertiary"
          weight="default"
          size="s"
          prefixIcon="chevronLeft"
        >
          {backLabel[collection]}
        </Button>
        {(m.status || m.year || !m.published) && (
          <Text variant="label-default-s" onBackground="neutral-weak">
            {!m.published && (
              <Text as="span" onBackground="danger-weak">
                Draft (dev only) ·{" "}
              </Text>
            )}
            {cardMeta(m)}
          </Text>
        )}
        <Heading as="h1" variant="display-strong-s" wrap="balance">
          {m.title}
        </Heading>
        {m.subtitle && (
          <Text variant="heading-default-m" onBackground="neutral-weak" wrap="balance">
            {m.subtitle}
          </Text>
        )}
      </Column>

      {showCover && (
        <Column maxWidth="s" fillWidth>
          {m.video ? (
            <ProjectVideo src={m.video} poster={m.videoPoster || cover} title={`${m.title} demo`} />
          ) : cover ? (
            <Media
              priority
              radius="l"
              aspectRatio="16 / 9"
              border="neutral-alpha-medium"
              sizes="(max-width: 960px) 100vw, 960px"
              alt={`${m.title} cover image`}
              src={cover}
            />
          ) : hasPreview(post.slug, "hero") ? (
            <ProjectPreview slug={post.slug} className="rz-previewbox--hero" />
          ) : (
            <TypographicCover title={m.title} text={m.summary} eyebrow={m.categories[0]} size="hero" />
          )}
        </Column>
      )}

      <Column style={{ margin: "auto" }} as="article" maxWidth="xs" fillWidth>
        {(shownFacts.length > 0 || m.stack.length > 0 || links.length > 0) && (
          <Column gap="20" paddingBottom="24" marginBottom="8">
            {shownFacts.length > 0 && (
              <Flex wrap gap="20">
                {shownFacts.map((f) => (
                  <Fact key={f.label} label={f.label} inRow>
                    {f.value}
                  </Fact>
                ))}
              </Flex>
            )}
            {m.stack.length > 0 && (
              <Fact label={collection === "lab" ? "Built with" : "Tools"}>{m.stack.join(" · ")}</Fact>
            )}
            {links.length > 0 && (
              <Flex gap="8" wrap>
                {links.map((l) => (
                  <Button
                    key={l.href}
                    href={l.href}
                    prefixIcon={l.icon}
                    label={l.label}
                    size="s"
                    variant="secondary"
                    data-border="rounded"
                  />
                ))}
              </Flex>
            )}
            <Line background="neutral-alpha-weak" />
          </Column>
        )}

        {/* The publish date only means something for dated write-ups, not for products with a status. */}
        {(m.team.length > 0 || (m.publishedAt && !m.year && !m.status)) && (
          <Flex gap="12" marginBottom="24" vertical="center">
            {m.team.length > 0 && <AvatarGroup reverse avatars={avatars} size="m" />}
            {m.publishedAt && !m.year && !m.status && (
              <Text variant="body-default-s" onBackground="neutral-weak">
                {formatDate(m.publishedAt)}
              </Text>
            )}
          </Flex>
        )}

        <CustomMDX source={post.content} />

        {(m.contribution || m.collaborators.length > 0 || m.credits) && (
          <Column
            gap="12"
            marginTop="32"
            padding="20"
            radius="l"
            border="neutral-alpha-weak"
            background="surface"
          >
            {m.contribution && (
              <Column gap="4">
                <Text variant="label-default-s" onBackground="neutral-weak">
                  What I did
                </Text>
                <Text variant="body-default-s">{m.contribution}</Text>
              </Column>
            )}
            {m.collaborators.length > 0 && (
              <Column gap="4">
                <Text variant="label-default-s" onBackground="neutral-weak">
                  Collaborators
                </Text>
                <Text variant="body-default-s">
                  {m.collaborators.map((c, i) => (
                    <React.Fragment key={c.name}>
                      {i > 0 && ", "}
                      {c.url ? <SmartLink href={c.url}>{c.name}</SmartLink> : c.name}
                      {c.note && ` (${c.note})`}
                    </React.Fragment>
                  ))}
                </Text>
              </Column>
            )}
            {m.credits && (
              <Column gap="4">
                <Text variant="label-default-s" onBackground="neutral-weak">
                  Credits
                </Text>
                <Text variant="body-default-s">{m.credits}</Text>
              </Column>
            )}
          </Column>
        )}
      </Column>

      {related.length > 0 && (
        <Column maxWidth="s" fillWidth gap="m" marginTop="40">
          <Heading as="h2" variant="heading-strong-l">
            Related
          </Heading>
          <Grid columns="2" s={{ columns: "1" }} gap="l" fillWidth>
            {related.slice(0, 2).map((p) => (
              <ProjectCard
                key={`${p.collection}-${p.slug}`}
                href={p.href}
                images={p.images}
                title={p.title}
                description={p.subtitle || p.summary}
                slug={p.slug}
                meta={cardMeta(p)}
                coverLabel={p.categories[0]}
                draft={p.draft}
              />
            ))}
          </Grid>
        </Column>
      )}
      <ScrollToHash />
    </Column>
  );
}
