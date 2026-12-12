import { LiveFrame } from "./LiveFrame";

/**
 * A concept interface for KLIBBR built in HTML/CSS. Every name and label here is
 * demo data: no real campaign, creator, editor or payout appears.
 */
const campaigns = [
  { name: "Gaming channel", kind: "Clip campaign", state: "Open" },
  { name: "Tech reviews", kind: "Shorts", state: "Open" },
  { name: "Weekly podcast", kind: "Highlights", state: "Filling up" },
  { name: "Travel vlog", kind: "Reels", state: "Closed" },
];

const clips = [
  { handle: "@editor_one", hue: "a" },
  { handle: "@cuts.by.sara", hue: "b" },
  { handle: "@clipsmith", hue: "c" },
];

const steps = ["Clip submitted", "In review", "Approved", "Paid out"];

export function KlibbrPreview() {
  return (
    <LiveFrame
      className="rz-pv-klibbr"
      note="Concept preview · demo data"
      label="Concept interface for KLIBBR: a list of campaigns, three short-form clips being made for one of them, and the steps a clip goes through from submission to payout."
    >
      <div className="kb">
        <div className="kb__top">
          <span className="kb__logo">KLIBBR</span>
          <span className="kb__tabs">
            <span data-on="">Discover</span>
            <span>My clips</span>
            <span>Earnings</span>
          </span>
        </div>
        <div className="kb__body">
          <div className="kb__campaigns">
            <span className="kb__h">Campaigns</span>
            {campaigns.map((c, i) => (
              <div key={c.name} className="kb__campaign" data-i={i}>
                <span className="kb__cname">{c.name}</span>
                <span className="kb__ckind">{c.kind}</span>
                <span className="kb__cstate" data-state={c.state === "Closed" ? "closed" : "open"}>
                  {c.state}
                </span>
              </div>
            ))}
          </div>
          <div className="kb__clips">
            {clips.map((clip, i) => (
              <div key={clip.handle} className="kb__phone" data-hue={clip.hue} style={{ ["--d" as string]: `${i * -1.3}s` }}>
                <span className="kb__video" />
                <span className="kb__caption">
                  <i />
                  <i />
                </span>
                <span className="kb__handle">{clip.handle}</span>
                <span className="kb__progress">
                  <i />
                </span>
              </div>
            ))}
          </div>
          <div className="kb__steps">
            <span className="kb__h">Clip status</span>
            {steps.map((step, i) => (
              <div key={step} className="kb__step" style={{ ["--s" as string]: i }}>
                <span className="kb__dot" />
                {step}
              </div>
            ))}
          </div>
        </div>
      </div>
    </LiveFrame>
  );
}
