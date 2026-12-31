import styles from "./ContentFactory.module.scss";

/** The four steps of a private request on Content Factory, for its case study. */
const STEPS = ["Accept request", "Upload watermarked video", "Brand evaluation", "Secure payment"];

export function RequestSteps() {
  return (
    <>
      <ol className={styles.steps} aria-label="How a private request works">
        {STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <p className={styles.note}>
        This is a private request. Some ask you to publish the video before the payment is released,
        and public briefs can work differently.
      </p>
    </>
  );
}

const BRIEFS = [
  {
    brand: "LG Tunisie",
    challenge: "Turn an everyday LG product into an original video concept.",
    channels: "TikTok or Instagram",
    live: "12 Dec 2024",
  },
  {
    brand: "Monoprix",
    challenge: "Show how the shopping app saves time in a way that feels natural.",
    channels: "TikTok",
    live: "16 Dec 2024",
  },
  {
    brand: "Laboratoires Nihel",
    challenge:
      "Show a haircare routine. Submit a mock-up for approval before buying the products for the final shoot.",
    channels: "TikTok or Instagram",
    live: "13 Jan 2025",
  },
];

/** Three archived briefs. A table on wide screens, stacked records on phones. */
export function BriefArchive() {
  // Explicit roles: changing `display` on phones would otherwise drop the table semantics.
  return (
    <table className={styles.briefs} role="table" aria-label="Three briefs from the archive">
      <thead role="rowgroup">
        <tr role="row">
          <th role="columnheader" scope="col">Brand</th>
          <th role="columnheader" scope="col">Creative challenge</th>
          <th role="columnheader" scope="col">Channels</th>
          <th role="columnheader" scope="col">Live date</th>
        </tr>
      </thead>
      <tbody role="rowgroup">
        {BRIEFS.map((b) => (
          <tr key={b.brand} role="row">
            <th role="rowheader" scope="row">{b.brand}</th>
            <td role="cell">{b.challenge}</td>
            <td role="cell" data-label="Channels">{b.channels}</td>
            <td role="cell" data-label="Live">{b.live}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
