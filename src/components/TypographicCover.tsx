import React from "react";

interface TypographicCoverProps {
  title: string;
  /** The project's question or one-line summary, set large on the cover. */
  text?: string;
  /** Small label in the corner, e.g. a category. */
  eyebrow?: string;
  /** Larger covers (case study headers) use a bigger type size. */
  size?: "card" | "hero";
}

/**
 * A cover for projects without a screenshot or a live preview. Instead of
 * repeating the title (the card already shows it), it sets the project's own
 * question in display type, so each cover reads differently.
 * Styles live in resources/site.css.
 */
export const TypographicCover: React.FC<TypographicCoverProps> = ({ title, text, eyebrow, size = "card" }) => {
  return (
    <div className="typographic-cover" data-size={size} role="img" aria-label={`${title}: ${text || title}`}>
      {eyebrow && (
        <span className="typographic-cover__eyebrow" aria-hidden="true">
          {eyebrow}
        </span>
      )}
      <span className="typographic-cover__title" aria-hidden="true">
        {text || title}
      </span>
    </div>
  );
};
