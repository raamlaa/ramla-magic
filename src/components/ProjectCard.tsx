"use client";

import {
  AvatarGroup,
  Column,
  Flex,
  Heading,
  SmartLink,
  Tag,
  Text,
} from "@once-ui-system/core";
import Image from "next/image";
import { ImageComparison } from "./ImageComparison";
import { TypographicCover } from "./TypographicCover";
import { ProjectPreview } from "./previews";
import { hasPreview } from "./previewSlugs";

interface ProjectCardProps {
  href: string;
  priority?: boolean;
  images: string[];
  title: string;
  /** Legacy: when set and non-empty, the card links to `href`, otherwise to `link`. */
  content?: string;
  description: string;
  avatars?: { src: string }[];
  link?: string;
  category?: string;
  tags?: string[];
  comparison?: boolean;
  /** Small meta line above the title, e.g. "In development · 2025". */
  meta?: string;
  /** Label for the typographic cover shown when there are no images. */
  coverLabel?: string;
  /** Only ever true in `npm run dev`; drafts never reach production. */
  draft?: boolean;
  /** Heading level for the title: h2 on index pages, h3 under a section heading. */
  headingAs?: "h2" | "h3";
  /** Used to look up a live preview when the project has no images. */
  slug?: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  href,
  images = [],
  title,
  content,
  description,
  avatars,
  link,
  category,
  tags = [],
  priority = false,
  comparison = false,
  meta,
  coverLabel,
  draft = false,
  headingAs = "h3",
  slug,
}) => {
  const livePreview = images.length === 0 && hasPreview(slug);
  // A typographic cover carries the description, so the body doesn't repeat it.
  const typographic = images.length === 0 && !livePreview;
  const target = content === undefined ? href : content.trim() ? href : link || href;
  return (
    <SmartLink
      fillWidth
      unstyled
      style={{ borderRadius: 'var(--radius-l)' }}
      href={target}>
      <Column
        fillWidth
        gap="l"
        radius="l"
        background="surface"
        border="neutral-alpha-weak"
        style={{
          transition: "all 0.3s ease",
          cursor: "pointer",
          overflow: "hidden",
          minHeight: "400px",
          height: "100%",
        }}
        className="project-card"
      >
        {livePreview && slug && <ProjectPreview slug={slug} className="rz-previewbox--card" />}
        {typographic && <TypographicCover title={title} text={description} eyebrow={coverLabel} />}
        {images.length > 0 && (
          comparison && images.length >= 2 ? (
            <ImageComparison
              beforeImage={images[0]}
              afterImage={images[1]}
              alt={title}
            />
          ) : (
            <div style={{ 
              position: 'relative', 
              width: '100%', 
              aspectRatio: '16 / 9',
              overflow: 'hidden',
            }}>
              <Image
                src={images[0]}
                alt={title || 'Project thumbnail'}
                fill
                style={{ objectFit: 'cover' }}
                sizes="(max-width: 768px) 100vw, 960px"
                priority={priority}
              />
            </div>
          )
        )}
        <Column
          fillWidth
          gap="m"
          paddingX="l"
          paddingBottom="l">
          {(meta || draft) && (
            <Text variant="label-default-s" onBackground="neutral-weak">
              {draft && (
                <Text as="span" onBackground="danger-weak">
                  Draft (dev only){meta ? " · " : ""}
                </Text>
              )}
              {meta}
            </Text>
          )}
          {title && (
            <Heading 
              as={headingAs} 
              wrap="balance" 
              variant="heading-strong-l"
              style={{ 
                display: '-webkit-box',
                WebkitLineClamp: '2',
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}>
              {title}
            </Heading>
          )}
          {!typographic && description?.trim() && (
            <Text 
              wrap="balance" 
              variant="body-default-s" 
              onBackground="neutral-weak"
              style={{ 
                display: '-webkit-box',
                WebkitLineClamp: '3',
                WebkitBoxOrient: 'vertical',
                overflow: 'hidden'
              }}>
              {description}
            </Text>
          )}
          <Flex gap="s" wrap paddingTop="s">
            {category && (
              <Tag
                label={category}
                variant="brand"
                size="s"/>
            )}
            {tags?.map((tag, index) => {
              // Assign different colors to tags based on their content
              const getTagVariant = (tagName: string) => {
                const tagLower = tagName.toLowerCase();
                if (tagLower.includes("strategy") || tagLower.includes("content")) return "accent";
                if (tagLower.includes("youtube") || tagLower.includes("video")) return "brand";
                if (tagLower.includes("research") || tagLower.includes("ideation")) return "info";
                if (tagLower.includes("story") || tagLower.includes("script")) return "success";
                if (tagLower.includes("design") || tagLower.includes("creative")) return "warning";
                return "neutral";
              };
              
              return (
                <Tag
                  key={index}
                  label={tag}
                  variant={getTagVariant(tag) as any}
                  size="s"/>
              );
            })}
          </Flex>
        </Column>

        <style jsx global>{`
          .project-card:hover {
            transform: translateY(-4px);
            box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
            border-color: var(--neutral-border-medium);
          }
        `}</style>
      </Column>
    </SmartLink>
  );
};
