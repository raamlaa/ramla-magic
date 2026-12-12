"use client";

import { useLive } from "@/components/site/useLive";

/**
 * Wraps a CSS-animated preview and pauses its animations when it isn't visible.
 * `note` labels what kind of image it is (concept, diagram, real screenshot).
 */
export function LiveFrame({
  children,
  className,
  note,
  label,
}: {
  children: React.ReactNode;
  className?: string;
  note?: string;
  label: string;
}) {
  const { ref, live } = useLive<HTMLDivElement>();
  return (
    <div
      ref={ref}
      className={["rz-preview", className].filter(Boolean).join(" ")}
      data-live={live || undefined}
      role="img"
      aria-label={label}
    >
      <div className="rz-preview__stage" aria-hidden="true">
        {children}
      </div>
      {note && (
        <span className="rz-preview__note" aria-hidden="true">
          {note}
        </span>
      )}
    </div>
  );
}
