import Link from "next/link";
import { Logo } from "@once-ui-system/core";

const person = {
  firstName: "Ramla",
  lastName: "Azouni",
  get name() {
    return `${this.firstName} ${this.lastName}`;
  },
  role: "Tech Lead at 8Flamez",
  avatar: "/images/avatar.jpg",
  email: "ramlaazouni@outlook.com",
  // Human-readable location, shown in the header and on the About page
  location: "Dubai, UAE",
  // IANA time zone identifier used by the header clock
  timeZone: "Asia/Dubai",
  languages: ["English", "Arabic", "French"], // optional: Leave the array empty if you don't want to display languages
};

const newsletter = {
  display: false,
  title: <>Subscribe to {person.firstName}’s Newsletter</>,
  description: (
    <>
      Notes on building things, AI experiments and the creator economy.
    </>
  ),
};

const social = [
  // Links are automatically displayed.
  // Import new icons in /once-ui/icons.ts
  {
    name: "GitHub",
    icon: "github",
    link: "https://github.com/raamlaa",
  },
  {
    name: "LinkedIn",
    icon: "linkedin",
    link: "https://www.linkedin.com/in/raamlaa",
  },

  {
    name: "Email",
    icon: "email",
    link: `mailto:${person.email}`,
  },
];

const home = {
  path: "/",
  label: "Home",
  title: `${person.name} — Building Tech for the Creator Economy`,
  description:
    "Tech Lead at 8Flamez. A Tunisian computer engineer in Dubai who worked behind the camera with creators before building the software they run on.",
  // Floating hero badges. Keep this to six: on mobile only the 1st, 2nd,
  // 5th and 6th are shown. Use "\n" for a line break.
  badges: [
    "CREATIVE\nTECHNOLOGIST",
    "TECH\nLEAD",
    "AI\nEXPERIMENTER",
    "CONTENT\nCREATOR",
    "PRODUCT\nBUILDER",
    "STORYTELLER",
  ],
  // Animated hero numbers. Only list figures you can back up.
  // A `value` of "lab" is replaced with the live count of published Lab experiments.
  stats: [
    { value: 3, suffix: "+", label: "YEARS IN\nCREATOR\nECONOMY" },
    { value: "lab", suffix: "", label: "EXPERIMENTS\nIN THE\nLAB" },
    { value: 3, suffix: "", label: "LANGUAGES\nI WORK IN" },
    // TODO(ramla): confirm these before re-enabling — see PORTFOLIO_CONTENT_NEEDED.md
    // { value: 10, suffix: "+", label: "CREATORS\nMANAGED" },
    // { value: 7, suffix: "", label: "TEAMS\nLED" },
  ],
  intro: [
    "I'm Ramla, a computer engineer who somehow ended up working with some of the biggest creators in the Arab world.",
    "Along the way, I started building the tools I wished existed.",
    "Today, I lead tech at 8Flamez, build products for the creator economy, and spend an unreasonable amount of time experimenting with AI to see what else it can do.",
  ],
  selectedWork: {
    display: true,
    title: "Selected work",
    // Slugs from src/app/work/projects or src/app/lab/projects, in display order.
    // Drafts are skipped automatically.
    slugs: [
      "klibbr",
      "8flamez-os",
      "content-factory",
      "paint-my-mood",
      "what-does-your-voice-look-like",
      "aburob-yt",
    ],
  },
};

const about = {
  path: "/about",
  label: "About",
  title: `About – ${person.name}`,
  description: `${person.name} builds tech for the creator economy as Tech Lead at 8Flamez in ${person.location}. Before that: content researcher, strategist and content lead for creators across the Arab world.`,
  tableOfContent: {
    display: true,
    subItems: false,
  },
  avatar: {
    display: true,
  },
  calendar: {
    display: true,
    link: "https://cal.com/raamlaa/30min",
  },
  // Download CV link. The button only renders if this file exists in /public.
  resume: {
    path: "/resume/Ramla-Azouni-Creative-Technologist.pdf",
    label: "Download CV",
  },
  intro: {
    display: true,
    title: "Introduction",
    description: (
      <>
        <p>
          I studied computer engineering, got distracted by YouTube, and spent the next few years
          behind the camera: researching stories for Ahmad Aburob, running content for KoussayBiz,
          packaging videos for Dr. Doug.
        </p>
        <p>
          Working inside those teams, I kept noticing where the tools ran out. So I started
          building them: first features for TAWA’s creator platform, now the technology at 8Flamez.
        </p>
        <p>
          These days I’m Tech Lead at 8Flamez in Dubai. I’m from Tunisia, I speak three languages,
          usually in the same sentence, and I’m a gamer.
        </p>
        <p>I still build things just to see if they’ll work. They end up in the Lab.</p>
      </>
    ),
  },
  work: {
    display: true, // set to false to hide this section
    title: "Work Experience",
    experiences: [
      {
        company: (
          <a href="https://8flamez.co/" target="_blank" rel="noopener noreferrer">
            8Flamez
          </a>
        ),
        timeframe: "11/2025 - Present",
        // Current roles first. The role line under the company is built from this list.
        // TODO(ramla): add the date you moved from Operations Manager into Tech Lead,
        // then split this into two entries if you want the dates shown.
        role: "Tech Lead",
        previousRole: "Operations Manager",
        achievements: [
          <>
            Lead technology across the company: the internal tools we run the agency on, and the
            tech side of new ventures.
          </>,
          <>
            Work on the product and technology behind the agency’s new ventures, including{" "}
            <Link href="/work/klibbr">KLIBBR</Link>, a platform for the short-form video editors
            behind creator content.
          </>,
          <>
            Mapped how work actually moves through the agency, from first lead to invoice, and
            started turning it into one connected system (<Link href="/work/8flamez-os">8Flamez OS</Link>).
          </>,
          <>
            Sit between technical, creative and business teams, and test where AI-assisted
            workflows genuinely save time.
          </>,
          <>
            Before moving into tech, I ran operations for Kings League events: logistics,
            schedules, travel and match-day coordination with organisers and production teams,
            in very live, very unforgiving environments.
          </>,
        ],
        images: [
          {
            src:"/images/brazil/kl.png",
            alt: "Ramla at a Kings League event venue",
            width: 16,
            height: 9,
          },
          {
            src:"/images/brazil/kl-badge.jpg",
            alt: "Kings League event accreditation badge",
            width: 16,
            height: 9,
          },
        ],
      },
      {
        company: "Raffiti Media",
        timeframe: "10/2025 - 11/2025",
        role: "Strategist",
        achievements: [
          <>
            Developing content strategies and creative campaigns for digital media projects.
          </>,
          <>
            Collaborating with creators and brands to optimize content performance and audience engagement.
          </>,
        ],
        images: [],
      },
      {
        company: (
          <a href="https://www.tawa.digital" target="_blank" rel="noopener noreferrer">
            TAWA Digital Talents
          </a>
        ),
        timeframe: "11/2024 - 11/2025",
        role: "Project Manager",
        achievements: [
          <>
            Designed and developed features for{" "}
            <Link href="/work/content-factory">Content Factory</Link>, TAWA’s platform for content
            creators: the UGC Creator Toolbox, the platform’s first AI-powered Media Kit, and the
            Highlighted Creators module.
          </>,
          <>
            Led the Samy Chaffai Masterclass project and the TAWA agency website.
          </>,
        ],
        images: [],
      },
      {
        company: (
          <a href="https://www.youtube.com/@KoussayBiz" target="_blank" rel="noopener noreferrer">
            KoussayBiz
          </a>
        ),
        timeframe: "06/2025 - 07/2025",
        role: "Content Lead",
        achievements: [
          <>
            Led short- and long-form content strategy: pitching concepts and series, writing hooks
            and captions, and turning raw ideas, scripts and footage into platform-native videos.
          </>,
          <>
            Ran the editorial flow from idea to publish while keeping everything in the creator’s
            own voice.
          </>,
        ],
        images: [
          // optional: leave the array empty if you don't want to display images
          {
            src: "/images/gallery/KoussayBiz.png",
            alt: "KoussayBiz video thumbnail",
            width: 16,
            height: 9,
          },
          {
            src: "/images/gallery/Koussaybiz-badhabits.png",
            alt: "KoussayBiz video thumbnail about bad habits",
            width: 16,
            height: 9,
          },
          {
            src: "/images/gallery/Bali 1.png",
            alt: "KoussayBiz Bali video thumbnail",
            width: 16,
            height: 9,
          },
        ],
      },
      {
        company: (
          <a href="https://www.youtube.com/@aburob" target="_blank" rel="noopener noreferrer">
            Aburob’s Productions
          </a>
        ),
        timeframe: "07/2024 - 08/2024",
        role: "Content Researcher",
        achievements: [
          <>
            Researched stories and angles directly with YouTuber Ahmad Aburob, helping shape videos
            before they were scripted.
          </>,
          <>
            Handled pre-travel research and coordinated media access for the production team
            across multiple countries.
          </>,
        ],
        images: [
          {
            src: "/images/gallery/aburob-lie.jpg",
            alt: "Thumbnail from Ahmad Aburob's lie detector video",
            width: 16,
            height: 9,
          },
        ],
      },
      {
        company: (
          <a
            href="https://www.linkedin.com/company/etijah-coaching-consulting"
            target="_blank"
            rel="noopener noreferrer"
          >
            Etijah Coaching & Consulting Services
          </a>
        ),
        timeframe: "05/2024 - 07/2024",
        role: "IT Project Coordinator",
        achievements: [
          <>
            Supported the day-to-day running of generative AI bootcamps and hackathons.
          </>,
          <>
            Reworked the educational material and wrote new problem statements for the hackathons.
          </>,
        ],
      },
      {
        company: (
          <a href="https://www.facebook.com/TGTunisia" target="_blank" rel="noopener noreferrer">
            TGTV - Tunisian Gamers TV
          </a>
        ),
        timeframe: "12/2021 - 10/2022",
        role: "Community Manager",
        achievements: [
          <>
            Developed a content strategy that lifted traffic by 30% within two weeks by working
            around copyright challenges.
          </>,
          <>
            Rebranded the platform’s visual identity and produced multimedia content promoting
            Tunisian e-sports talent.
          </>,
        ],
      },
    ],
  },
  studies: {
    display: true, // set to false to hide this section
    title: "Studies",
    institutions: [
      {
        name: "University of Tunis El Manar",
        description: (
          <>Bachelor’s degree in Computer Engineering · Faculty of Sciences of Tunis · 2021–2024</>
        ),
      },
    ],
  },
  // Grouped by what I use them for. No proficiency bars on purpose.
  // `hands` = things I've built with; `familiar` = things I've used but not built much with.
  skills: {
    display: true,
    title: "Things I work with",
    groups: [
      {
        title: "Build",
        hands: ["Python", "JavaScript", "TypeScript", "React", "Next.js", "HTML & CSS", "Tailwind CSS", "Streamlit", "REST APIs", "Git"],
        familiar: ["Node.js & Express", "PostgreSQL", "Docker", "Java & Android"],
      },
      {
        title: "AI & experimentation",
        hands: ["OpenAI API", "Hugging Face", "Transformers.js", "LangChain", "CrewAI", "Groq", "Vercel AI SDK", "LLM applications", "NLP", "Speech recognition", "Text-to-speech", "Prompt experimentation"],
        familiar: ["Computer vision", "Retrieval-augmented generation"],
      },
      {
        title: "Product & systems",
        hands: ["Rapid prototyping", "Interface design", "User journey mapping", "Workflow mapping", "Technical project management"],
        familiar: [],
      },
      {
        title: "Creative",
        hands: ["Storytelling", "Scriptwriting", "Content strategy", "Audience research", "YouTube packaging", "Thumbnail strategy"],
        familiar: [],
      },
    ],
  },
};

const blog = {
  path: "/blog",
  label: "Blog",
  title: "Writing about everything & nothing",
  description: `Notes, breakdowns and personal observations from ${person.name}.`,
  // Create new blog posts by adding a new .mdx file to src/app/blog/posts
};

const work = {
  path: "/work",
  label: "Work",
  title: `Work – ${person.name}`,
  description: `Products, platforms, web experiences and storytelling work by ${person.name}: from creator-economy software to research for some of the biggest YouTubers in the Arab world.`,
  // Projects live in src/app/work/projects as .mdx files. See CONTENT_GUIDE.md.
  // Filter order. A filter only appears if at least one project uses it.
  categories: ["Products & Platforms", "Creative Technology", "Storytelling", "Web Experiences"],
};

const lab = {
  path: "/lab",
  label: "Lab",
  title: `The Lab – ${person.name}`,
  heading: "The Lab",
  description:
    "Small experiments, questionable ideas and things I learned by building them: AI prototypes, browser-based machine learning and creative coding.",
  intro: [
    "Sometimes I build things because I need them.",
    "Sometimes I build things because I want to know if they'll work.",
    "This is where most of the second category ends up.",
  ],
  // Experiments live in src/app/lab/projects as .mdx files. See CONTENT_GUIDE.md.
  // Filter order. A filter only appears if at least one experiment uses it.
  categories: [
    "Artificial Intelligence",
    "Creative Coding",
    "Computer Vision",
    "Voice & Audio",
    "Web Experiments",
    "Engineering",
  ],
  archive: {
    title: "Before I got distracted by AI",
    description: "University and engineering projects from the archives.",
  },
};

const gallery = {
  path: "/gallery",
  label: "Gallery",
  title: `Photo gallery – ${person.name}`,
  description: `A photo collection by ${person.name}`,
  // type: "image" (default) | "instagram" | "linkedin"
  // For instagram: provide the post URL
  // For linkedin: provide the post URL
  items: [
    
    {
      type: "image",
      src: "/images/gallery/ramla-post1.png",
      alt: "Ramla post 1",
    },
    {
      type: "image",
      src: "/images/gallery/ramla-post2.png",
      alt: "Ramla post 2",
    },
    {
      type: "image",
      src: "/images/gallery/ramla-tawa.png",
      alt: "Ramla at TAWA",
    },
    {
      type: "image",
      src: "/images/qatar/IMG_2811.png (2).jpg",
      alt: "Ramla in Qatar",
    },
    {
      type: "image",
      src: "/images/qatar/IMG_3017.png",
      alt: "Qatar moment",
    },
    {
      type: "image",
      src: "/images/tawa/IMG-20250228-WA0009.jpg",
      alt: "TAWA team moment",
    },
    {
      type: "image",
      src: "/images/tawa/IMG-20250228-WA0044.jpg",
      alt: "TAWA behind the scenes",
    },
    {
      type: "image",
      src: "/images/tawa/IMG_20250123_154235.jpg",
      alt: "Ramla at TAWA event",
    },
    {
      type: "image",
      src: "/images/tawa/IMG_20250404_185543.jpg",
      alt: "TAWA work session",
    },
    {
      type: "image",
      src: "/images/tawa/IMG_20250529_114021.jpg",
      alt: "TAWA day-in-the-life",
    },
    {
      type: "image",
      src: "/images/tawa/WhatsApp Image 2025-11-10 at 14.01.16_ca301e0e.jpg",
      alt: "TAWA collaboration moment",
    },
    {
      type: "image",
      src: "/images/tawa/WhatsApp Image 2025-11-13 at 5.15.55 PM.jpeg",
      alt: "TAWA team capture",
    },
    {
      type: "image",
      src: "/images/brazil/ramla-brazil.png",
      alt: "Ramla in Brazil",
    },
    {
      type: "image",
      src: "/images/brazil/2206.jpg",
      alt: "Brazil memory",
    },
    {
      type: "image",
      src: "/images/brazil/IMG_0359.JPG",
      alt: "Brazil street moment",
    },
    {
      type: "image",
      src: "/images/brazil/IMG_0370.JPG",
      alt: "Brazil behind the scenes",
    },
    {
      type: "image",
      src: "/images/brazil/IMG_1555.jpg",
      alt: "Brazil creator moment",
    },
    {
      type: "image",
      src: "/images/brazil/kl.png",
      alt: "Kings League Brazil",
    },
    {
      type: "image",
      src: "/images/brazil/kl-badge.jpg",
      alt: "Kings League badge",
    },
    // LinkedIn embed example — replace with your actual post URL:
    // {
    //   type: "linkedin",
    //   url: "https://www.linkedin.com/embed/feed/update/urn:li:share:YOUR_POST_ID",
    // },
  ],
  // keep images for backward compat
  get images() {
    return this.items.filter((i) => i.type === "image" || !i.type);
  },
};

export { person, social, newsletter, home, about, blog, work, lab, gallery };
