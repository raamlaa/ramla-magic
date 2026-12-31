import { Column, Grid, Heading, SmartLink, Text } from "@once-ui-system/core";
import { credits } from "@/resources";

/**
 * The five featured credits on /work. Names are typeset here; the homepage shows the logos.
 * Each credit sits under
 * its name at every width.
 */
export function Credits() {
  return (
    <Column as="section" gap="16" fillWidth aria-labelledby="credits-title">
      <Heading as="h2" id="credits-title" variant="heading-strong-m">
        {credits.title}
      </Heading>
      <Grid as="ul" columns="5" m={{ columns: "3" }} s={{ columns: "1" }} gap="16" fillWidth style={{ listStyle: "none", padding: 0, margin: 0 }}>
        {credits.items.map((c) => (
          <li key={c.name}>
            <SmartLink href={c.href} unstyled style={{ display: "block", textDecoration: "none" }}>
              <Text as="span" variant="heading-strong-s" onBackground="neutral-strong" style={{ display: "block" }}>
                {c.name}
              </Text>
              <Text as="span" variant="body-default-s" onBackground="neutral-weak" style={{ display: "block", marginTop: 4 }}>
                {c.credit}
              </Text>
            </SmartLink>
          </li>
        ))}
      </Grid>
    </Column>
  );
}
