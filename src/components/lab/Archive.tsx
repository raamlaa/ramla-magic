import { Column, Flex, Heading, Icon, SmartLink, Text } from "@once-ui-system/core";
import type { Post } from "@/utils/utils";

/** Compact list for older university and engineering projects. */
export function Archive({
  title,
  description,
  items,
}: {
  title: string;
  description?: string;
  items: Post[];
}) {
  if (items.length === 0) return null;

  return (
    <Column as="section" fillWidth gap="m" aria-labelledby="lab-archive">
      <Column gap="4">
        <Heading as="h2" id="lab-archive" variant="display-strong-xs">
          {title}
        </Heading>
        {description && (
          <Text variant="body-default-m" onBackground="neutral-weak">
            {description}
          </Text>
        )}
      </Column>
      <Column as="ul" fillWidth style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {items.map((post) => {
          const m = post.metadata;
          const href = m.github || m.url || m.demo;
          const team = m.collaborators.map((c) => c.name);
          return (
            <Column
              as="li"
              key={post.slug}
              fillWidth
              gap="4"
              paddingY="16"
              borderTop="neutral-alpha-weak"
            >
              <Flex fillWidth horizontal="between" vertical="start" gap="16">
                <Text variant="heading-strong-s">
                  {href ? (
                    <SmartLink href={href} suffixIcon="arrowUpRight">
                      {m.title}
                    </SmartLink>
                  ) : (
                    m.title
                  )}
                </Text>
                {m.year && (
                  <Text variant="label-default-s" onBackground="neutral-weak">
                    {m.year}
                  </Text>
                )}
              </Flex>
              <Text variant="body-default-s" onBackground="neutral-medium">
                {m.summary}
              </Text>
              {(m.stack.length > 0 || team.length > 0 || m.projectType) && (
                <Text variant="label-default-s" onBackground="neutral-weak">
                  {[m.projectType, m.stack.join(", "), team.length > 0 && `with ${team.join(", ")}`]
                    .filter(Boolean)
                    .join(" · ")}
                </Text>
              )}
              {!m.published && (
                <Flex gap="4" vertical="center">
                  <Icon name="eyeOff" size="xs" onBackground="danger-weak" />
                  <Text variant="label-default-s" onBackground="danger-weak">
                    Draft (dev only)
                  </Text>
                </Flex>
              )}
            </Column>
          );
        })}
      </Column>
    </Column>
  );
}
