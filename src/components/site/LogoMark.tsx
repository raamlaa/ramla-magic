import { LOGO_PATH_D, LOGO_STROKE, LOGO_VIEWBOX } from "./logoPath";

/** Ramla's R logo as a crisp, theme-aware SVG (stroke uses currentColor). */
export function LogoMark({ className, title }: { className?: string; title?: string }) {
  return (
    <svg
      className={className}
      viewBox={LOGO_VIEWBOX}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title ? <title>{title}</title> : null}
      <path
        d={LOGO_PATH_D}
        fill="none"
        stroke="currentColor"
        strokeWidth={LOGO_STROKE}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
