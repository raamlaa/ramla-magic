// YouTube strategy rates for /rates. This file is the single source of truth
// for prices, scopes and package copy: the page only renders what is here.
// /rates is a direct-link page: unlisted in the nav and sitemap, noindex.

export const rates = {
  path: "/rates",
  title: "YouTube Strategy & Rates | Ramla Azouni",
  description:
    "Explore Ramla Azouni’s YouTube strategy, creative direction and one-time channel reviews. See rates, deliverables and selected work.",
  /** Prefix for every prefilled email subject. */
  subject: "YouTube strategy inquiry",
};

export type Package = {
  id: string;
  name: string;
  price: string;
  period?: string;
  audience: string;
  lead?: string;
  includes: string[];
  cta: string;
  featured?: boolean;
};

export const packages: Package[] = [
  {
    id: "creative-direction",
    name: "Creative direction",
    price: "$4,000",
    period: "/ month",
    audience:
      "For creators who want a second pair of eyes from the first pitch to the final cut.",
    lead: "Everything in Monthly strategy, plus",
    includes: [
      "A story outline for each video, with the opening scene, turning points and payoff.",
      "A pre-shoot brief covering the moments the crew needs to capture.",
      "One rough-cut review per video with timestamped notes for your editor.",
      "A first-week performance review for each upload, with a recommendation on what to repeat or change.",
    ],
    cta: "Talk through my next four videos",
    featured: true,
  },
  {
    id: "monthly-strategy",
    name: "Monthly strategy",
    price: "$2,500",
    period: "/ month",
    audience:
      "For creators with a production team who want help choosing and packaging the next four videos.",
    includes: [
      "12 researched ideas each month, including examples of videos that beat a channel’s usual performance and why they stood out.",
      "A shortlist of up to four videos and a publishing calendar.",
      "Three title options, two thumbnail concepts and an opening hook for each selected video.",
      "A weekly 30-minute strategy call and a monthly review of click-through rate, audience retention and average view duration.",
    ],
    cta: "Plan my next month",
  },
  {
    id: "dedicated-creative-strategist",
    name: "Dedicated creative strategist",
    price: "$6,000–$8,000",
    period: "/ month",
    audience:
      "For teams looking for a full-time creative lead. We’ll agree on channel ownership, publishing volume, team responsibilities and working hours before setting the final rate. Availability and start date are by discussion.",
    includes: [],
    cta: "Discuss a dedicated role",
  },
];

export type Project = { id: string; name: string; fee: string; details: string };

export const projects: Project[] = [
  {
    id: "strategy-call",
    name: "Strategy call",
    fee: "$250",
    details:
      "60 minutes to work through one decision, from choosing a format to fixing a video idea.",
  },
  {
    id: "channel-audit",
    name: "Channel audit",
    fee: "$750",
    details:
      "A review of your last 10 long-form uploads, including titles, thumbnails, retention and comparable channels. Includes a 30-day action plan and a 45-minute walkthrough.",
  },
  {
    id: "strategy-blueprint",
    name: "30-day strategy blueprint",
    fee: "$1,500",
    details:
      "A plan for your next 30 days with three repeatable formats, 12 researched ideas and four prioritized video briefs, each with a title, thumbnail direction and hook.",
  },
];

// Verified: both links resolve to Aburob uploads (titles checked via YouTube
// oEmbed). 10M+ matches the aburob-yt case study and the homepage counts.
export const work = {
  name: "Ahmad Aburob",
  summary:
    "I researched stories and helped shape scripts for videos that reached more than 10 million views combined across the projects I worked on.",
  videos: [
    {
      title: "I Made the Most Expensive Knife in the World",
      href: "https://www.youtube.com/watch?v=e__Grmeyjt0",
    },
    {
      title: "This Creature Is Killing Us Without Us Knowing",
      href: "https://www.youtube.com/watch?v=qCXnKe2sZs8",
    },
  ],
};

/** A mailto link with a prefilled subject and the three things to send. */
export function inquiryHref(email: string, service?: string) {
  const subject = service ? `${rates.subject} — ${service}` : rates.subject;
  const body = "Channel link:\nHow often you upload:\nThe one thing you’d like help figuring out:\n";
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
