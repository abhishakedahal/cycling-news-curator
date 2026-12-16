# Aviation News Curator

A Google News-inspired aviation news aggregator built for **GitHub Pages**, powered by **Astro**, **Tailwind CSS**, and **Sveltia CMS** with an AI-agent editorial workflow for **Muse**.

## Architecture

- **Static Site Generator:** [Astro 5](https://astro.build) + Tailwind CSS v4 (`output: 'static'`)
- **Admin Dashboard (WordPress-style):** [Sveltia CMS](https://sveltiacms.app) hosted statically at `/admin/` with:
  - `publish_mode: editorial_workflow` (Draft → In Review → Ready → Published via GitHub Pull Requests)
  - Explicit `status` frontmatter gate (`draft`, `pending_review`, `published`, `archived`)
  - Built-in views for **Pending Review (AI / RSS)**, **RSS Sources**, and **Site Settings**
- **Editorial Queue Inspector:** `/editorial/` shows all drafts, AI-curated `pending_review` items, and live stories in a WordPress-style table.
- **AI Agent (Muse) Integration:** `scripts/curate-feeds.mjs` + `scripts/submit-curated-story.mjs` + `.github/workflows/rss-curation.yml`

## Quick Start (Local)

```bash
npm install
npm run dev
```

- Public site: `http://localhost:4321/`
- Editorial queue: `http://localhost:4321/editorial/`
- Admin dashboard: `http://localhost:4321/admin/` (in Chromium browsers, Sveltia CMS lets you click **"Work with Local Repository"** to edit `src/content/` files directly on disk!)

## Deploying to GitHub Pages

1. Edit `public/admin/config.yml` and replace `abhishakedahal/aviation-news-curator` with your GitHub `username/repo` if you forked or renamed this repository.
2. Push this repository to GitHub (`main` branch).
3. In your GitHub repo settings: **Settings → Pages → Source → GitHub Actions**.
4. Visit `https://<username>.github.io/<repo>/admin/` and sign in with a **GitHub Fine-grained Personal Access Token** (`Contents: Read and write` + `Pull requests: Read and write`).

See [docs/MUSE_AGENT_WORKFLOW.md](docs/MUSE_AGENT_WORKFLOW.md) for connecting Muse to curate stories into your review queue.
