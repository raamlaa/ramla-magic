import type { ReactNode } from "react";
import { SmartLink, Text } from "@once-ui-system/core";
import { isLiveRoute } from "@/utils/utils";

/**
 * A paragraph with one internal link that only renders when the target page is
 * part of this build. Links to drafts show in `npm run dev` and vanish from
 * production, so a published page never points at a page that 404s.
 */
export function PublishedLink({ href, children }: { href: string; children: ReactNode }) {
  if (!isLiveRoute(href)) return null;
  return (
    <Text
      as="p"
      style={{ lineHeight: "175%" }}
      variant="body-default-m"
      onBackground="neutral-medium"
      marginTop="8"
      marginBottom="12"
    >
      <SmartLink href={href}>{children}</SmartLink>
    </Text>
  );
}
