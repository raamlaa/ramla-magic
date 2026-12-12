import { LiveFrame } from "./LiveFrame";

/**
 * The 8Flamez OS plan as a diagram, taken from the case study: the agency journey
 * (mapped in phase 1), the central backend (phase 2, current) and the planned
 * integrations (phase 3, not built), drawn dashed.
 */
const journey = ["Lead", "Deal", "Creator", "Campaign", "Invoice", "Offboard"];
const records = ["Deals", "Clients", "Creators", "Invoices"];
const planned = ["Email", "WhatsApp", "Zoho", "Web forms", "E-sign", "AI steps"];

export function OsPreview() {
  const jx = (i: number) => 50 + i * 100;
  const rx = (i: number) => 150 + i * 100;
  const px = (i: number) => 50 + i * 100;

  return (
    <LiveFrame
      className="rz-pv-os"
      note="Diagram · from the phase plan"
      label="Diagram of 8Flamez OS: the agency journey from lead to offboarding feeds one central backend holding deals, clients, creators and invoices. Planned integrations such as email, WhatsApp and Zoho are drawn dashed because they are not built yet."
    >
      <svg viewBox="0 0 600 380" className="os" preserveAspectRatio="xMidYMid meet">
        <text x="0" y="22" className="os__phase">
          Journey · mapped
        </text>
        <path d={`M${jx(0)} 62 H${jx(5)}`} className="os__rail" />
        <path d={`M${jx(0)} 62 H${jx(5)}`} className="os__pulse" pathLength={100} />
        {journey.map((label, i) => (
          <g key={label} className="os__node" style={{ ["--n" as string]: i }}>
            <circle cx={jx(i)} cy={62} r={7} />
            <text x={jx(i)} y={92} textAnchor="middle">
              {label}
            </text>
          </g>
        ))}

        {journey.map((label, i) => (
          <path key={`${label}-down`} d={`M${jx(i)} 104 C ${jx(i)} 140, 300 128, 300 166`} className="os__wire" />
        ))}

        <rect x="200" y="166" width="200" height="46" rx="3" className="os__hub" />
        <text x="300" y="195" textAnchor="middle" className="os__hublabel">
          Central backend
        </text>
        <text x="420" y="194" className="os__phase os__phase--now">
          Phase 2 · now
        </text>

        {records.map((label, i) => (
          <g key={label} className="os__record">
            <path d={`M300 212 C 300 236, ${rx(i)} 226, ${rx(i)} 250`} className="os__wire os__wire--solid" />
            <rect x={rx(i) - 40} y={250} width={80} height={26} rx={2} />
            <text x={rx(i)} y={267} textAnchor="middle">
              {label}
            </text>
          </g>
        ))}

        <text x="0" y="314" className="os__phase">
          Phase 3 · planned
        </text>
        {planned.map((label, i) => (
          <g key={label} className="os__planned">
            <rect x={px(i) - 44} y={330} width={88} height={26} rx={13} />
            <text x={px(i)} y={347} textAnchor="middle">
              {label}
            </text>
          </g>
        ))}
      </svg>
    </LiveFrame>
  );
}
