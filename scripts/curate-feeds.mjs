import fs from 'node:fs';
import path from 'node:path';
import { XMLParser } from 'fast-xml-parser';

const ROOT = process.cwd();
const SOURCES_DIR = path.join(ROOT, 'src', 'content', 'sources');
const STORIES_DIR = path.join(ROOT, 'src', 'content', 'stories');

const args = new Set(process.argv.slice(2));
const writePending = args.has('--write-pending');
const limitPerSource = Number(
  process.argv.find((a) => a.startsWith('--limit='))?.split('=')[1] ?? 5
);

function loadSources() {
  const files = fs.readdirSync(SOURCES_DIR).filter((f) => f.endsWith('.json'));
  return files
    .map((file) => JSON.parse(fs.readFileSync(path.join(SOURCES_DIR, file), 'utf8')))
    .filter((src) => src.enabled);
}

function getExistingUrls() {
  const urls = new Set();
  if (!fs.existsSync(STORIES_DIR)) return urls;
  for (const file of fs.readdirSync(STORIES_DIR).filter((f) => f.endsWith('.md'))) {
    const content = fs.readFileSync(path.join(STORIES_DIR, file), 'utf8');
    const match = content.match(/^url:\s*["']?([^"'\r\n]+)["']?/m);
    if (match?.[1]) urls.add(match[1].trim());
  }
  return urls;
}

function stripHtml(input = '') {
  return String(input)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
}

function extractImage(item) {
  const media = item['media:content'] || item['media:thumbnail'] || item.enclosure;
  if (Array.isArray(media)) {
    const first = media.find((m) => m?.['@_url']);
    if (first) return first['@_url'];
  } else if (media?.['@_url']) {
    return media['@_url'];
  }
  const html = item['content:encoded'] || item.description || '';
  const imgMatch = String(html).match(/<img[^>]+src=["']([^"']+)["']/i);
  return imgMatch?.[1] || '';
}

function yamlEscape(str) {
  return JSON.stringify(String(str ?? ''));
}

async function fetchFeed(source) {
  const res = await fetch(source.rssUrl, {
    headers: { 'User-Agent': 'AviationNewsCurator/1.0 (+https://github.com)' },
    signal: AbortSignal.timeout(12000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${source.rssUrl}`);
  const xml = await res.text();
  const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: '@_' });
  const parsed = parser.parse(xml);

  const rssItems = parsed?.rss?.channel?.item;
  const atomItems = parsed?.feed?.entry;
  const rawItems = Array.isArray(rssItems)
    ? rssItems
    : rssItems
      ? [rssItems]
      : Array.isArray(atomItems)
        ? atomItems
        : atomItems
          ? [atomItems]
          : [];

  return rawItems.slice(0, limitPerSource).map((item) => {
    const link =
      typeof item.link === 'string'
        ? item.link
        : item.link?.['@_href'] || item.id || '';
    const title = stripHtml(item.title?.['#text'] ?? item.title ?? 'Untitled');
    const summary = stripHtml(item.description ?? item.summary ?? '').slice(0, 260);
    const pubRaw = item.pubDate || item.published || item.updated || new Date().toISOString();
    const publishedAt = new Date(pubRaw);
    const image = extractImage(item);

    return {
      title,
      url: String(link).trim(),
      source: source.name,
      sourceDomain: source.domain,
      sourceColor: source.logoColor || '#1a73e8',
      image: image || undefined,
      summary: summary || `Curated dispatch from ${source.name}.`,
      topic: source.defaultTopic,
      publishedAt: Number.isNaN(publishedAt.getTime())
        ? new Date().toISOString()
        : publishedAt.toISOString(),
    };
  });
}

async function main() {
  const sources = loadSources();
  const existingUrls = getExistingUrls();
  const candidates = [];

  for (const source of sources) {
    try {
      const items = await fetchFeed(source);
      for (const item of items) {
        if (!item.url || existingUrls.has(item.url)) continue;
        existingUrls.add(item.url);
        candidates.push(item);
      }
    } catch (err) {
      console.error(`[warn] Skipping ${source.name}: ${err.message}`);
    }
  }

  if (!writePending) {
    console.log(JSON.stringify({ fetchedAt: new Date().toISOString(), count: candidates.length, candidates }, null, 2));
    return;
  }

  let written = 0;
  for (const item of candidates) {
    const datePrefix = item.publishedAt.slice(0, 10);
    const filename = `${datePrefix}-${slugify(item.title)}.md`;
    const targetPath = path.join(STORIES_DIR, filename);
    if (fs.existsSync(targetPath)) continue;

    const frontmatter = [
      '---',
      `title: ${yamlEscape(item.title)}`,
      `url: ${yamlEscape(item.url)}`,
      `source: ${yamlEscape(item.source)}`,
      `sourceDomain: ${yamlEscape(item.sourceDomain)}`,
      `sourceColor: ${yamlEscape(item.sourceColor)}`,
      item.image ? `image: ${yamlEscape(item.image)}` : null,
      `summary: ${yamlEscape(item.summary)}`,
      `topic: ${yamlEscape(item.topic)}`,
      `section: "standard"`,
      `publishedAt: ${item.publishedAt}`,
      `status: "pending_review"`,
      `curatedBy: "rss-bot"`,
      `curatorNotes: "Imported by RSS feed scanner. Review headline, topic, and summary before publishing."`,
      `tags: []`,
      '---',
      '',
      `Imported from ${item.source} RSS feed.`,
      '',
    ]
      .filter((line) => line !== null)
      .join('\n');

    fs.writeFileSync(targetPath, frontmatter, 'utf8');
    written++;
  }

  console.log(`Wrote ${written} pending_review story files to src/content/stories/.`);
}

main();
