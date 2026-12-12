import React from "react";

interface TypographicCoverProps {
  title: string;
  /** Small label in the corner, e.g. a category or year. */
  eyebrow?: string;
  /** Larger covers (case study headers) use a bigger type size. */
  size?: "card" | "hero";
}

/**
 * A cover for projects that don't have a screenshot yet. It borrows the homepage
 * hero's type treatment (heavy, uppercase, tight tracking) and the site's own
 * colour tokens, so it reads as intentional rather than as a missing image.
 * Styles live in resources/custom.css.
 */
export const TypographicCover: React.FC<TypographicCoverProps> = ({
  title,
  eyebrow,
  size = "card",
}) => {
  return (
    <div
      className="typographic-cover"
      data-size={size}
      role="img"
      aria-label={`${title} cover`}
    >
      {eyebrow && <span className="typographic-cover__eyebrow">{eyebrow}</span>}
      <span className="typographic-cover__title" aria-hidden="true">
        {title}
      </span>
    </div>
  );
};
