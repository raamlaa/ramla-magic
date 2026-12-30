import { home, person } from "./content";

// Canonical domain, used for SEO in meta tags, schema, sitemap and robots
const baseURL = "https://ramla.cc";

// Routes listed here are enabled and included in the sitemap.
// Navigation order is defined in components/Header.tsx.
const routes = {
  "/": true,
  "/about": true,
  "/work": true,
  "/lab": true,
  "/blog": true,
  "/gallery": true,
};

const display = {
  location: true,
  time: true,
  themeSwitcher: true
};

// Direct-link pages: reachable by URL, kept out of the navigation and sitemap.
const unlistedRoutes = {
  "/rates": true,
};

// Enable password protection on selected routes
// Set password in the .env file, refer to .env.example
// Example: { "/work/some-private-project": true }
const protectedRoutes = {};

// Import and set font for each variant
import { Archivo, Geist, Geist_Mono } from "next/font/google";

// Display face: Archivo is a grotesk with a width axis, so headlines can be set
// condensed and heavy while staying in the same family.
const heading = Archivo({
  variable: "--font-heading",
  subsets: ["latin"],
  axes: ["wdth"],
  display: "swap",
});

const body = Geist({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const label = Geist({
  variable: "--font-label",
  subsets: ["latin"],
  display: "swap",
});

const code = Geist_Mono({
  variable: "--font-code",
  subsets: ["latin"],
  display: "swap",
});

const fonts = {
  heading: heading,
  body: body,
  label: label,
  code: code,
};

// default customization applied to the HTML in the main layout.tsx
const style = {
  theme: "dark", // dark | light | system
  neutral: "gray", // sand | gray | slate | custom
  brand: "blue", // blue | indigo | violet | magenta | pink | red | orange | yellow | moss | green | emerald | aqua | cyan | custom
  accent: "cyan", // blue | indigo | violet | magenta | pink | red | orange | yellow | moss | green | emerald | aqua | cyan | custom
  solid: "contrast", // color | contrast
  solidStyle: "flat", // flat | plastic
  border: "playful", // rounded | playful | conservative
  surface: "translucent", // filled | translucent
  transition: "all", // all | micro | macro
  scaling: "100" // 90 | 95 | 100 | 105 | 110
};

const dataStyle = {
  variant: "gradient", // flat | gradient | outline
  mode: "categorical", // categorical | divergent | sequential
  height: 24, // default chart height
  axis: {
    stroke: "var(--neutral-alpha-weak)",
  },
  tick: {
    fill: "var(--neutral-on-background-weak)",
    fontSize: 11,
    line: false
  },
};

const effects = {
  mask: {
    cursor: false,
    x: 50,
    y: 0,
    radius: 100,
  },
  gradient: {
    display: false,
    opacity: 30,
    x: 50,
    y: 50,
    width: 120,
    height: 80,
    tilt: 0,
    colorStart: "brand-background-strong",
    colorEnd: "accent-background-strong",
  },
  dots: {
    display: false,
    opacity: 30,
    size: "2",
    color: "brand-background-strong",
  },
  grid: {
    display: false,
    opacity: 100,
    color: "neutral-alpha-medium",
    width: "0.25rem",
    height: "0.25rem",
  },
  lines: {
    display: false,
    opacity: 100,
    color: "neutral-alpha-weak",
    size: "16",
    thickness: 1,
    angle: 45,
  },
};

const mailchimp = {
  action: "https://url/subscribe/post?parameters",
  effects: {
    mask: {
      cursor: true,
      x: 50,
      y: 0,
      radius: 100,
    },
    gradient: {
      display: true,
      opacity: 90,
      x: 50,
      y: 0,
      width: 50,
      height: 50,
      tilt: 0,
      colorStart: "accent-background-strong",
      colorEnd: "static-transparent",
    },
    dots: {
      display: true,
      opacity: 20,
      size: "2",
      color: "brand-on-background-weak",
    },
    grid: {
      display: false,
      opacity: 100,
      color: "neutral-alpha-medium",
      width: "0.25rem",
      height: "0.25rem",
    },
    lines: {
      display: false,
      opacity: 100,
      color: "neutral-alpha-medium",
      size: "16",
      thickness: 1,
      angle: 90,
    },
  }
};

// default schema data (used for Person structured data)
const schema = {
  logo: "",
  type: "Person",
  name: person.name,
  jobTitle: person.role,
  description: home.description,
  email: person.email,
  location: person.location,
};

// profiles that represent the same person, used in structured data
const sameAs = {
  github: "https://github.com/raamlaa",
  linkedin: "https://www.linkedin.com/in/raamlaa/",
};

export { display, mailchimp, routes, unlistedRoutes, protectedRoutes, baseURL, fonts, style, schema, sameAs, effects, dataStyle };
