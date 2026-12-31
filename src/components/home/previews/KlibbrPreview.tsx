import { LiveFrame } from "./LiveFrame";

/**
 * A concept interface for KLIBBR built in HTML/CSS, showing one proposed rule:
 * approval belongs to the exact cut the brand saw. Every label is demo data. No
 * real campaign, creator, editor, brand, payout or performance figure appears.
 */
const brief = [
  { name: "Creator challenge", kind: "Demo campaign" },
  { name: "One moment", kind: "Two openings" },
];

const cuts = [
  { label: "Cut 1", hue: "a" },
  { label: "Cut 2", hue: "b" },
];

const history = [
  { text: "Cut 1 · Approved", state: "on" },
  { text: "Cut 2 · Needs review", state: "wait" },
  { text: "Publish: Cut 1 only", state: "on" },
];

export function KlibbrPreview() {
  return (
    <LiveFrame
      className="rz-pv-klibbr"
      note="Concept · in development · demo data"
      label="Concept interface for KLIBBR with demo data: two cuts of the same moment in a campaign brief. Cut 1 is approved; Cut 2 changed the opening, so it needs review and only Cut 1 can be published."
    >
      <div className="kb">
        <div className="kb__top">
          <span className="kb__logo">KLIBBR</span>
          <span className="kb__tabs">
            <span>Brief</span>
            <span data-on="">Cuts</span>
            <span>Approvals</span>
          </span>
        </div>
        <div className="kb__body">
          <div className="kb__campaigns">
            <span className="kb__h">Brief</span>
            {brief.map((c, i) => (
              <div key={c.name} className="kb__campaign kb__campaign--static" data-i={i}>
                <span className="kb__cname">{c.name}</span>
                <span className="kb__ckind">{c.kind}</span>
              </div>
            ))}
          </div>
          <div className="kb__clips">
            {cuts.map((cut, i) => (
              <div key={cut.label} className="kb__phone" data-hue={cut.hue} style={{ ["--d" as string]: `${i * -1.3}s` }}>
                <span className="kb__video" />
                <span className="kb__caption">
                  <i />
                  <i />
                </span>
                <span className="kb__handle">{cut.label}</span>
              </div>
            ))}
          </div>
          <div className="kb__steps">
            <span className="kb__h">Approval history</span>
            {history.map((h) => (
              <div key={h.text} className="kb__step kb__step--static" data-state={h.state}>
                <span className="kb__dot" />
                {h.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </LiveFrame>
  );
}
