import Link from "next/link";
import { person } from "@/resources";
import { inquiryHref, packages, projects, rates, work } from "@/resources/rates";
import { pageMetadata } from "@/components/seo";
import styles from "./rates.module.scss";

// Direct-link page for outreach: readable by anyone with the URL, but not
// indexed, not in the nav and not in the sitemap (see unlistedRoutes).
export async function generateMetadata() {
  const meta = pageMetadata({
    title: rates.title,
    description: rates.description,
    path: rates.path,
  });
  return { ...meta, title: { absolute: rates.title }, robots: { index: false, follow: true } };
}

export default function Rates() {
  const email = person.email;
  return (
    <article className={styles.page}>
      <header className={styles.hero}>
        <p className={styles.kicker}>
          <Link href="/">{person.name}</Link> / YouTube strategy
        </p>
        <h1 className={styles.title}>Which four ideas are worth filming?</h1>
        <p className={styles.lead}>
          You’ve got a month of shoots to plan. I’ll help you pick the ideas worth putting a crew
          behind, figure out the title and thumbnail before you film, and spot where the story slows
          down before you publish.
        </p>
        <p className={styles.heroLinks}>
          <a className={styles.button} href="#packages">
            See rates
          </a>
          <a className="rz-link" href="#work">
            View my work
          </a>
        </p>
        <p className={styles.note}>
          All prices are in USD. Strategy and creative direction cover one channel and up to four
          long-form videos per month.
        </p>
      </header>

      <section id="packages" className={styles.section} aria-labelledby="packages-title">
        <h2 id="packages-title" className={styles.h2}>
          Monthly packages
        </h2>
        <div className={styles.packages}>
          {packages.map((p) => (
            <section
              key={p.id}
              id={p.id}
              className={p.featured ? `${styles.pack} ${styles.featured}` : styles.pack}
              aria-labelledby={`${p.id}-name`}
            >
              <h3 id={`${p.id}-name`} className={styles.packName}>
                {p.name}
              </h3>
              <p className={styles.price}>
                <strong>{p.price}</strong> <span>{p.period}</span>
              </p>
              <p className={styles.audience}>{p.audience}</p>
              {p.includes.length > 0 && (
                <>
                  {p.lead && <p className={styles.includesLead}>{p.lead}</p>}
                  <ul className={styles.includes}>
                    {p.includes.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </>
              )}
              <a className={styles.packCta} href={inquiryHref(email, p.name)}>
                {p.cta}
              </a>
            </section>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="projects-title">
        <h2 id="projects-title" className={styles.h2}>
          One-time projects
        </h2>
        <p className={styles.sub}>These are standalone fees.</p>
        <table className={styles.projects}>
          <thead>
            <tr>
              <th scope="col">Service</th>
              <th scope="col" className={styles.fee}>
                Fee
              </th>
              <th scope="col">What you get</th>
            </tr>
          </thead>
          <tbody>
            {projects.map((p) => (
              <tr key={p.id}>
                <th scope="row">{p.name}</th>
                <td className={styles.fee}>{p.fee}</td>
                <td>{p.details}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <a className="rz-link" href={inquiryHref(email, "One-time project")}>
            Ask about a one-time project
          </a>
        </p>
      </section>

      <section className={styles.section} aria-labelledby="included-title">
        <h2 id="included-title" className={styles.h2}>
          What’s included
        </h2>
        <p className={styles.body}>
          The two four-video packages include one round of revisions per brief. Your team handles
          filming, editing and final thumbnail design. I quote full scripts, extra videos and
          additional channels separately. For performance reviews, I’ll need YouTube Studio
          analytics or exports from your team.
        </p>
      </section>

      <section id="work" className={styles.section} aria-labelledby="work-title">
        <h2 id="work-title" className={styles.h2}>
          Selected work
        </h2>
        <h3 className={styles.workName}>{work.name}</h3>
        <p className={styles.body}>{work.summary}</p>
        <ul className={styles.videos}>
          {work.videos.map((v) => (
            <li key={v.href}>
              <a className="rz-link rz-link--arrow" href={v.href} target="_blank" rel="noopener">
                {v.title}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section id="contact" className={styles.contact} aria-labelledby="contact-title">
        <h2 id="contact-title" className={styles.contactTitle}>
          What are you filming next?
        </h2>
        <p className={styles.body}>
          Send me your channel link, how often you upload and the one thing you’d like help
          figuring out.
        </p>
        <p>
          <a className={styles.button} href={inquiryHref(email)}>
            Let’s talk
          </a>
        </p>
        <p className={styles.email}>
          Or write to <a className="rz-link" href={`mailto:${email}`}>{email}</a>
        </p>
      </section>
    </article>
  );
}
