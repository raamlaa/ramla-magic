import { LiveFrame } from "./LiveFrame";

/**
 * Content Factory as a production line through the three features Ramla designed
 * and developed. Illustrative: the cards are abstract, not real platform data.
 */
const stations = [
  { name: "Media Kit", note: "AI-assisted" },
  { name: "UGC Creator Toolbox", note: "for brand content" },
  { name: "Highlighted Creators", note: "showcase" },
];

export function FactoryPreview() {
  return (
    <LiveFrame
      className="rz-pv-factory"
      note="Illustrative"
      label="Illustration of Content Factory as a production line: content cards move through three stations, the AI-assisted Media Kit, the UGC Creator Toolbox and Highlighted Creators."
    >
      <div className="cf">
        <div className="cf__stations">
          {stations.map((s, i) => (
            <div key={s.name} className="cf__station">
              <span className="cf__num">{i + 1}</span>
              <span className="cf__name">{s.name}</span>
              <span className="cf__note">{s.note}</span>
            </div>
          ))}
        </div>
        <div className="cf__belt">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i} className="cf__card" style={{ ["--c" as string]: i }}>
              <i />
              <i />
              <i />
            </span>
          ))}
        </div>
      </div>
    </LiveFrame>
  );
}
