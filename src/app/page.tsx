import localFont from "next/font/local";
import { IBM_Plex_Sans_Arabic } from "next/font/google";

import "@/resources/home.css";
import "@/resources/home-lab.css";

import { HomePage } from "@/components/home/HomePage";
import { JsonLd, pageMetadata, PageSchema, personJsonLd } from "@/components/seo";
import { about, home, person, social } from "@/resources";

// Neue Haas Grotesk, as supplied with the design export.
const neueHaas = localFont({
  src: [
    { path: "./fonts/NeueHaas-400.woff2", weight: "400" },
    { path: "./fonts/NeueHaas-500.woff2", weight: "500" },
    { path: "./fonts/NeueHaas-700.woff2", weight: "600 700" },
  ],
  variable: "--rh-sans",
  display: "swap",
});
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: "700", variable: "--rh-ar", display: "swap" });

export async function generateMetadata() {
  return pageMetadata({ title: home.title, description: home.description, path: home.path });
}

const link = (name: string) => social.find((s) => s.name === name)?.link || undefined;

export default function Home() {
  return (
    <>
      <PageSchema title={home.title} description={home.description} path={home.path} />
      <JsonLd id="person" data={personJsonLd()} />
      <HomePage
        fontClass={`${neueHaas.variable} ${arabic.variable}`}
        email={person.email}
        calendar={about.calendar.link}
        linkedin={link("LinkedIn")}
        github={link("GitHub")}
      />
    </>
  );
}
