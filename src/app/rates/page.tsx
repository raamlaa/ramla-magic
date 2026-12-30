import localFont from "next/font/local";

import "@/resources/rates.css";

import { RatesPage } from "@/components/rates/RatesPage";
import { pageMetadata } from "@/components/seo";
import { about, person, social } from "@/resources";
import { rates } from "@/resources/rates";

// Neue Haas Grotesk, the same files the homepage uses.
const neueHaas = localFont({
  src: [
    { path: "../fonts/NeueHaas-400.woff2", weight: "400" },
    { path: "../fonts/NeueHaas-500.woff2", weight: "500" },
    { path: "../fonts/NeueHaas-700.woff2", weight: "600 700" },
  ],
  variable: "--rh-sans",
  display: "swap",
});

// Direct-link page for outreach: readable by anyone with the URL, but not
// indexed, not in the nav and not in the sitemap (see unlistedRoutes).
export async function generateMetadata() {
  const meta = pageMetadata({ title: rates.title, description: rates.description, path: rates.path });
  return { ...meta, title: { absolute: rates.title }, robots: { index: false, follow: true } };
}

const link = (name: string) => social.find((s) => s.name === name)?.link || undefined;

export default function Rates() {
  return (
    <RatesPage
      fontClass={neueHaas.variable}
      email={person.email}
      calendar={about.calendar.link}
      linkedin={link("LinkedIn")}
      github={link("GitHub")}
    />
  );
}
