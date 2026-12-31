"use client";

import { useState } from "react";
import styles from "./ApprovalDemo.module.scss";

/**
 * A hypothetical example of one KLIBBR rule: approval belongs to the exact cut the
 * brand saw. Local state only. Nothing is uploaded, measured or sent anywhere.
 * The rule itself is written out in the case study, so it reads without JavaScript.
 */
type Cut = { n: number; approved: boolean; note: string };

const START: Cut[] = [{ n: 1, approved: true, note: "Brand approved this exact cut." }];

export function ApprovalDemo() {
  const [cuts, setCuts] = useState<Cut[]>(START);
  const [status, setStatus] = useState("Cut 1 is approved and eligible to publish.");
  const current = cuts[cuts.length - 1];

  const change = () => {
    setCuts([...cuts, { n: 2, approved: false, note: "Editor changed the opening. Waiting for the brand." }]);
    setStatus("Cut 2 created. It needs review. Cut 1 keeps its approval in the history.");
  };
  const approve = () => {
    setCuts(cuts.map((c) => (c.n === current.n ? { ...c, approved: true, note: "Brand approved this exact cut." } : c)));
    setStatus("Cut 2 is approved and eligible to publish.");
  };
  const reset = () => {
    setCuts(START);
    setStatus("Example reset. Cut 1 is approved and eligible to publish.");
  };

  return (
    <section className={styles.demo} aria-labelledby="approval-demo-title">
      <p id="approval-demo-title" className={styles.kicker}>
        Hypothetical example · demo data
      </p>
      <div className={styles.current}>
        <span className={styles.label}>Current version</span>
        <strong>
          Cut {current.n} · {current.approved ? "Approved" : "Needs review"}
        </strong>
        <span className={styles.publish} data-ok={current.approved ? "" : undefined}>
          {current.approved
            ? `Cut ${current.n} is eligible to publish.`
            : `Not eligible to publish. Cut 2 can't inherit Cut 1's approval.`}
        </span>
      </div>
      <ol className={styles.history} aria-label="Version history">
        {cuts.map((c) => (
          <li key={c.n} data-current={c.n === current.n ? "" : undefined}>
            <b>
              Cut {c.n} · {c.approved ? "Approved" : "Needs review"}
            </b>
            <span>{c.note}</span>
          </li>
        ))}
      </ol>
      <div className={styles.actions}>
        {current.n === 1 && (
          <button type="button" onClick={change}>
            Change the opening
          </button>
        )}
        {current.n === 2 && !current.approved && (
          <button type="button" onClick={approve}>
            Approve Cut 2
          </button>
        )}
        {cuts.length > 1 && (
          <button type="button" className={styles.quiet} onClick={reset}>
            Reset example
          </button>
        )}
      </div>
      <p className={styles.status} role="status" aria-live="polite">
        {status}
      </p>
    </section>
  );
}
