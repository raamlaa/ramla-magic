# Content guide

How to update ramla.cc without touching components. Everything below is a file edit.

Preview locally with `npm run dev` and open http://localhost:3000. **Drafts only appear in `npm run dev`**, marked "Draft (dev only)". They are never built into the production site, the sitemap or any client bundle.

## Where things live

| What | File or folder |
| --- | --- |
| Name, role, location, time zone, email, languages | `src/resources/content.js` → `person` |
| Homepage badges, stats, intro, Selected Work | `src/resources/content.js` → `home` |
| About intro, experience, studies, skills, CV link | `src/resources/content.js` → `about` |
| Lab intro, filter order, archive heading | `src/resources/content.js` → `lab` |
| Work filter order | `src/resources/content.js` → `work.categories` |
| Work case studies | `src/app/work/projects/*.mdx` |
| Lab experiments and the archive | `src/app/lab/projects/*.mdx` |
| Blog posts | `src/app/blog/posts/*.mdx` |
| Gallery | `src/resources/content.js` → `gallery.items` |
| Domain, enabled routes, theme | `src/resources/once-ui.config.js` |

## Add a project

1. Create `src/app/work/projects/my-project.mdx` (or `src/app/lab/projects/…` for an experiment). The file name becomes the URL: `/work/my-project`.
2. Start it with front matter. Only `title`, `summary` and `publishedAt` are required:

```yaml
---
title: "Project name"
subtitle: "One line that makes someone want to click."
summary: "One or two sentences. Used on cards and in search results."
publishedAt: "2026-12-12"        # used for sorting and structured data
year: "2025"                     # shown on cards
status: "in-development"         # launched | live | in-development | prototype | experiment | concept | archived
projectType: "Personal experiment"
categories: ["Products & Platforms"]   # must match a filter name in content.js
company: "8Flamez"
role: "Tech Lead"
stack: ["Next.js", "TypeScript"]
images: ["/images/projects/my-project/cover.webp"]
video: "/videos/my-project.mp4"  # or a YouTube link
github: "https://github.com/raamlaa/…"
demo: "https://…"                # live demo — check it works first
url: "https://…"                 # external project / website
contribution: "What I personally did."
collaborators:
  - name: "Name"
    url: "https://…"             # optional
    note: "designed the logo"    # optional
credits: "Based on … by …"       # tutorials, templates, open-source bases
related: ["other-slug", "another-slug"]
featured: false
order: 5                         # lower comes first; leave out to sort by date
published: true                  # false = draft
---
```

3. Write the case study below the front matter in Markdown. **If you leave the body empty**, the project gets no page of its own and its card links straight to `url`, `demo` or `github`.

Every optional field can be left out. Sections with no data don't render.

### Suggested shapes

Professional case study: what I built → why it needed to exist → what I was responsible for → how I approached it → what it looks like → decisions → what worked → what I learned → what's next.

Experiment: the question → the experiment → how it works → demo → technology → what surprised me → limitations.

Skip any section you don't have real material for. A short, true page beats a long, vague one.

### Notes to yourself

Use MDX comments for anything only you should see. They never render:

```mdx
{/* TODO(ramla): add the launch date */}
```

## Images

- Put files in `public/images/…` and reference them without `public`, e.g. `/images/lab/paint-my-mood.webp`.
- Prefer `.webp`, about 1600px wide. Covers are shown at 16:9.
- No image? The card uses a typographic cover automatically.
- Inside a case study: `![Alt text that describes the image](/images/…)`.

## Videos

- Local files go in `public/videos/…`. Keep them short and small (under about 5 MB).
- As the project's hero: `video: "/videos/demo.mp4"` (add `videoPoster:` for a still frame).
- Inside a case study: `<Video src="/videos/demo.mp4" title="Demo" />` or `<Video src="https://youtu.be/ID" title="Demo" />`.
- YouTube only loads when someone presses play, and files only load their metadata. Nothing autoplays.

## Feature a project on the homepage

Edit `home.selectedWork.slugs` in `content.js`. It takes slugs from Work and the Lab, in display order, and drafts are skipped automatically.

## Change the order

Set `order:` in the project's front matter. Lower numbers come first. Projects without `order` come after, newest first.

## Publish a draft

Change `published: false` to `published: true` (or delete the line). Run `npm run build` to check it, then deploy.

## Update your experience

Edit `about.work.experiences` in `content.js`. Each entry has `company`, `timeframe`, `role`, an optional `previousRole`, `achievements` (one bullet per item) and optional `images`.

## Replace the CV

Save the PDF as `public/resume/Ramla-Azouni-Creative-Technologist.pdf`. The "Download CV" button appears on the About page automatically once the file exists. To use another file name, change `about.resume.path`.

## Lab experiments

- Experiments live in `src/app/lab/projects/`. Use categories from `lab.categories`. A filter only shows when at least one experiment uses it.
- **Archive** (the compact "Before I got distracted by AI" list): add `archive: true` and leave the body empty. Each row links to `github`.
- **Interactive experiments**: build a client component in `src/components/lab/`, wrap it in `next/dynamic` with `ssr: false` (see `VoiceVisualizerLazy.tsx`), and register it in `src/components/mdx.tsx`. Then use it in an experiment's MDX, e.g. `<VoiceVisualizer />`. It only loads on that page.
- If a project is based on a tutorial or someone else's code, say so in `credits`.

## Homepage stats

`home.stats` in `content.js`. Only list numbers you can back up. `value: "lab"` counts published Lab experiments automatically.

## Year sections, card copy and draft posts

- Work entries pick a year group with `section: "2026"`, `"2025"` or `"earlier"`. The groups and their intro lines are in `content.js` → `work.sections`. A published entry without one appears under "More work".
- `card:` with `title`, `summary` and `label` changes only the card on /work. The case study keeps its own title.
- Blog posts are grouped by `storyYear`, or by the year in `publishedAt` when it is missing. Drafts show "2026 retrospective" instead of a date. When you publish one, set `publishedAt` to the real date and remove `published: false`.
- To link to a post that may still be a draft, use `<PublishedLink href="/blog/slug">Text</PublishedLink>`. It is hidden in production until the post is published.
- The five featured credits on the homepage and /work are in `content.js` → `credits`.
