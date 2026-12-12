# Portfolio content needed

Things only you can provide or confirm. This file is for you; it isn't published on the site.
Each item also has a `TODO(ramla)` comment in the matching source file.

## Do these first: exposed keys in public repos

Found while reviewing your GitHub repos. These keys are readable by anyone right now. Rotate them, then remove them from the code and history.

- [ ] **chat-with-mysql**: a real Groq API key (`gsk_…`) is in git history (`.env.local`, added then deleted). Revoke it in the Groq console. The Lab entry stays a draft until this is done.
- [ ] **cc-weather-app**: the OpenWeatherMap key is hardcoded in `FetchingService.ts`. Rotate it and move it to an env var. The archive entry stays a draft until this is done.
- [ ] **spotify_discoverd_saved**: a Spotify client ID and secret are hardcoded in `app.py`, and an OAuth `.cache` token file is committed. Rotate both. This repo isn't on the site.
- [ ] **Location-Tracker-RaspberryPi3**: the Firebase config is hardcoded. Web API keys are designed to be public, but check that the Realtime Database rules don't allow public writes.
- [ ] Private repos `log-ai-streamlit` (`.env` with a Groq key pattern) and `streamlit-log-analyzer` (`.streamlit/secrets.toml`) appear to contain secrets too. Worth rotating.

## Homepage

- [ ] **Stats**: "10+ creators managed" and "7 teams led" are hidden because I couldn't verify them. If they're accurate, uncomment them in `home.stats` (`content.js`). The visible stats are "3+ years in the creator economy" (from your dated roles: TGTV 2021–22, then mid-2024 onwards), the live count of Lab experiments, and 3 languages.
- [ ] **Code Cooperation logo** in the marquee: confirm your connection to it. It isn't mentioned anywhere else on the site.
- [ ] The PRODUCT BUILDER badge overlaps the first marquee logo at around 1440×900. This was already the case on the live site with the old badge. Say if you'd like the badge nudged.

## About

- [ ] **8Flamez**: the date you moved from Operations Manager to Tech Lead / Venture Lead. With it, the roles can be split with their own dates.
- [ ] **CV**: add `public/resume/Ramla-Azouni-Creative-Technologist.pdf`. The Download CV button appears automatically.
- [ ] **Skills**: check the "Familiar with" lists. I based them on what your repos show (e.g. Docker and Java appear in only one or two small projects).

## Work: products & platforms

### KLIBBR (published, in development)
- [ ] Approved public visuals: logo, landing page, screenshots.
- [ ] Start year and current status (in development / beta / launched).
- [ ] In your own words: what made you want to build it.
- [ ] Which parts you personally designed or built, as far as is safe to share.

### 8Flamez OS (published, in development)
- [ ] Confirm the phase table is current (Phase 1 first, Phase 2 current, Phase 3 planned).
- [ ] Optional: a representative prototype screen built with synthetic data.
- [ ] Backend stack, if you're happy to share it.

### Content Factory (published)
- [ ] Approved screenshots of the features you built, the platform's public URL, and its status.
- [ ] What the UGC Creator Toolbox contains and which tools you built.
- [ ] One or two lines on Highlighted Creators.

### AI-powered Media Kit (draft)
- [ ] The creator problem, where AI entered the workflow, your contribution, screenshots, and any verified outcome. Don't name a model provider unless confirmed.

### Samy Chaffai Masterclass (draft)
- [ ] Public URL, what was delivered, your day-to-day role, collaborators, and approved screenshots. Logos are already in the repo.

### TAWA Digital Talents website (published as a card linking to tawa.digital)
- [ ] Confirm the current tawa.digital is the site you led, and what you did on it.

### 8Flamez website / SEAD website (drafts)
- [ ] Your role, URL and screenshots. For SEAD, also the correct brand spelling and the client.

## Work: storytelling

### KoussayBiz (published, existing)
- [ ] **Date conflict**: the case study says "since late 2023" and "Head of Content", but About says Content Lead, 06/2025–07/2025. Which is right?
- [ ] Metrics need a source date: 41K subscribers, 3–4 min watch time, 15% Freelancer Academy conversion, Shorts at 100K–500K views.

### Ahmad Aburob (published, existing)
- [ ] Confirm the source for 10M+ combined views, 7+ min watch time and >10% CTR (are these across the videos you worked on?).
- [ ] The first embedded video's iframe title says "The Truth About Rich Arabs" but the heading is "هل ممكن جد تكشف الكذب؟". Check it's the right video.

### Dr. Doug (published, existing)
- [ ] More before/after thumbnail pairs if you have permission.

### Dr. Jill Ritchie (draft)
- [ ] Dates, role, 1–3 examples you can show, permission, and how you handled accuracy.

### Kings League MENA (draft case study; already on About)
- [ ] Only if you want a longer story: events, countries, scope, and which photos to use.

### Personal content creation (draft)
- [ ] Your channel link, real examples, and what making your own videos taught you.

## Creative technology (all drafts)

- [ ] **Building My Digital Twin**: approved character assets, the tools you actually used, and the current state.
- [ ] **Designing the Way I Explain Technology**: your design system files.
- [ ] **Let Me Teach You How to Talk to Claude**: the video link, plus script and process notes.
- [ ] **How I Make Things With AI**: the tools and workflows you really use.

## Lab

- [ ] **Your own takeaways.** Most experiments have a `TODO(ramla)` asking what surprised you. I only wrote what the code shows, not experiences I can't know.
- [ ] **Paint My Mood, EveryAnswer, Free Scribe, AI BFF**: `publishedAt` uses the repo creation date. Adjust it if you built them earlier.
- [ ] **EveryAnswer**: the live demo (llm-every-answer.vercel.app) returns a 500, so it isn't linked. Fix it or leave the video as the demo. The repo also links `https://https://github.com/raamlaa` (double scheme).
- [ ] **Counting What's in a Photo**: the README screenshot uses an iStock comp image, so it isn't used. A screenshot with your own photo would help.
- [ ] **An AI Marketing Team**: the README image is a stock llama photo, so it isn't used. A screenshot of real output would help.
- [ ] **AI Notes**: the demo video is 22 MB. Trim it to under 5 MB and add it as `video:`.
- [ ] **Research agents / Llama 3 Instagram / AI BFF / Data stream anomaly**: no demo media. Short screen recordings would make these much stronger.
- [ ] **Attribution in the repos themselves**: several repos are based on tutorials or examples but their READMEs don't say so. The site now credits them. Consider adding the same credit to each README:
  - llm-every-answer → developersdigest/llm-answer-engine
  - ml-free-scribe → jamezmca/free-scribe (Smoljames)
  - plan-brief-research-agents → crewAI-examples / prep-for-a-meeting
  - llama3-instagram → crewAI-examples / instagram_post
  - ai-notes-app → Elliott Chong's tutorial
  - chat-with-mysql → alejandro-ao/chat-with-mysql
  - cpu-scheduler → a widely shared open-source scheduler visualiser (the README says it's in Python, but it's JavaScript)
- [ ] **Department Management System**: left out. Its `GUI.java` closely matches K-Konstantinidis/Student-Management-System. If you did substantial work on top, tell me what and I'll add it.
- [ ] **Free Scribe** header links to `ramla-azouni-portfolio.vercel.app`, which now 404s.

## Suggested recordings

Short (20–40 s) silent screen recordings would make the biggest difference:

1. KLIBBR: any public-safe flow.
2. Paint My Mood: typing a few sentences and watching the colour change.
3. Free Scribe: recording, transcribing, translating.
4. Research agents: the Streamlit form and the generated briefing.
5. 8Flamez OS: a prototype screen with synthetic data.
