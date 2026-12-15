# Muse & AI Agent Curation Workflow

This project is designed so an AI agent (such as **Meta Muse**, a custom MCP agent, or a scheduled GitHub Action) can research, cluster, and draft cycling news stories **without ever publishing directly without your approval**.

## The "Trust Ladder" Editorial Gate

Every story file in `src/content/stories/*.md` has a mandatory `status` field:
- `draft` — Incomplete work-in-progress (hidden from public site)
- `pending_review` — Curated by Muse or RSS bot, waiting in your review queue (hidden from public site)
- `published` — Approved by you and live on the public Google News layout
- `archived` — Removed from public feeds without deleting history

Because Astro filters strictly on `status === 'published'` in `src/lib/stories.ts`, **nothing goes live unless `status` is `published` on `main`**.

---

## Option A: Muse Agent Submitting via GitHub PRs or Local Repo

1. **Fetch fresh candidates from your configured cycling feeds:**
   ```bash
   node scripts/curate-feeds.mjs --limit=5
   ```
   This outputs clean JSON of unseen articles from all enabled sources in `src/content/sources/`.

2. **Have Muse evaluate, cluster, and summarize:**
   Prompt Muse with instructions like:
   > "Review the JSON candidates from `node scripts/curate-feeds.mjs`. Select the top 5 cycling stories, group any overlapping stories from different outlets into `relatedCoverage` clusters, write a neutral 1–2 sentence curator summary with proper source attribution, assign `topic` and `section`, and submit them using `scripts/submit-curated-story.mjs`."

3. **Submit safely into the review queue:**
   ```bash
   node scripts/submit-curated-story.mjs --file curated-batch.json
   ```
   Example JSON accepted by `submit-curated-story.mjs`:
   ```json
   {
     "title": "WorldTour Teams Test 32mm Tubeless Setups Ahead of Flanders",
     "url": "https://www.cyclingnews.com/...",
     "source": "Cyclingnews",
     "sourceDomain": "cyclingnews.com",
     "summary": "Several squads are trialing wider tire clearances for spring cobbles.",
     "topic": "classics",
     "section": "top-stories",
     "clusterId": "flanders-tire-width",
     "clusterTitle": "Classics Tire Width Shift",
     "isLead": true,
     "curatorNotes": "Selected by Muse: high multi-outlet convergence.",
     "relatedCoverage": [
       {
         "title": "Why 32mm tubeless is becoming the classics baseline",
         "url": "https://escapecollective.com/...",
         "source": "Escape Collective",
         "sourceDomain": "escapecollective.com"
       }
     ],
     "tags": ["Classics", "Tubeless"]
   }
   ```

## Option B: Reviewing & Publishing Like WordPress

1. Open `/editorial/` on your site to inspect all `pending_review` and `draft` stories alongside Muse's `curatorNotes`.
2. Open `/admin/` (**Sveltia CMS**) and filter by **Pending Review (AI / RSS)** or **Editorial Workflow**.
3. Edit the headline, summary, topic, or `relatedCoverage`, change **Publish Status** to **Published**, and click **Publish**.
4. Sveltia commits to GitHub (or merges the workflow PR), triggering `.github/workflows/deploy.yml` to rebuild and deploy to GitHub Pages in ~30 seconds.
