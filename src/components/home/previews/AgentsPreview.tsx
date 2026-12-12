import { LiveFrame } from "./LiveFrame";

/**
 * The meeting-prep crew: four agents hand their work down the line until the
 * briefing is written. Roles follow the CrewAI meeting-prep example the
 * experiment was adapted from.
 */
// `step` is when each agent works: the first two run at the same time.
const agents = [
  { name: "Research Specialist", step: 0 },
  { name: "Industry Analyst", step: 0 },
  { name: "Meeting Strategy Advisor", step: 1 },
  { name: "Briefing Coordinator", step: 2 },
];

export function AgentsPreview() {
  return (
    <LiveFrame
      className="rz-pv-agents"
      label="Four AI agents, a research specialist and an industry analyst working at the same time, then a meeting strategy advisor and a briefing coordinator, pass work along until a meeting briefing is written."
    >
      <div className="ag">
        <ol className="ag__crew">
          {agents.map((agent) => (
            <li key={agent.name} className="ag__agent" style={{ ["--a" as string]: agent.step }}>
              <span className="ag__node" />
              <span className="ag__name">{agent.name}</span>
            </li>
          ))}
        </ol>
        <div className="ag__doc">
          <span className="ag__doctitle">Briefing</span>
          {Array.from({ length: 6 }, (_, i) => (
            <i key={i} style={{ ["--l" as string]: i }} />
          ))}
        </div>
      </div>
    </LiveFrame>
  );
}
