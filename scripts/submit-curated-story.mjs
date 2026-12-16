import fs from 'node:fs';
import path from 'node:path';

/**
 * Helper for AI agents (such as Muse) to submit curated aviation news stories
 * safely into the editorial review queue (status: "pending_review").
 *
 * Usage:
 *   node scripts/submit-curated-story.mjs --file path/to/story.json
 *   cat story.json | node scripts/submit-curated-story.mjs
 */

const ALLOWED_TOPICS = new Set([
  'airlines',
  'aircraft',
  'aerospace-defense',
  'safety-regulation',
  'technology',
  'airports',
  'general-aviation',
  'local-aviation',
]);

const ALLOWED_SECTIONS = new Set([
  'top-stories',
  'picks-for-you',
  'local',
  'showcase',
  'standard',
]);

function slugify(str) {
  return String(str)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function readInput() {
  const fileArgIndex = process.argv.indexOf('--file');
  if (fileArgIndex !== -1 && process.argv[fileArgIndex + 1]) {
    return fs.readFileSync(process.argv[fileArgIndex + 1], 'utf8');
  }
  return fs.readFileSync(0, 'utf8');
}

function main() {
  const raw = readInput();
  const payload = JSON.parse(raw);
  const items = Array.isArray(payload) ? payload : [payload];
  const storiesDir = path.join(process.cwd(), 'src', 'content', 'stories');

  const created = [];

  for (const item of items) {
    if (!item.title || !item.url || !item.source || !item.sourceDomain || !item.summary) {
      throw new Error('Missing required fields: title, url, source, sourceDomain, summary');
    }

    const topic = ALLOWED_TOPICS.has(item.topic) ? item.topic : 'airlines';
    const section = ALLOWED_SECTIONS.has(item.section) ? item.section : 'standard';
    const publishedAt = item.publishedAt ? new Date(item.publishedAt).toISOString() : new Date().toISOString();
    const datePrefix = publishedAt.slice(0, 10);
    const filename = `${datePrefix}-${slugify(item.title)}.md`;
    const filePath = path.join(storiesDir, filename);

    // Enforce human-in-the-loop gate: AI submissions default to pending_review
    const status = item.status === 'draft' ? 'draft' : 'pending_review';

    const lines = [
      '---',
      `title: ${JSON.stringify(item.title)}`,
      `url: ${JSON.stringify(item.url)}`,
      `source: ${JSON.stringify(item.source)}`,
      `sourceDomain: ${JSON.stringify(item.sourceDomain)}`,
      item.sourceColor ? `sourceColor: ${JSON.stringify(item.sourceColor)}` : null,
      item.image ? `image: ${JSON.stringify(item.image)}` : null,
      `summary: ${JSON.stringify(item.summary)}`,
      `topic: ${JSON.stringify(topic)}`,
      `section: ${JSON.stringify(section)}`,
      item.clusterId ? `clusterId: ${JSON.stringify(item.clusterId)}` : null,
      item.clusterTitle ? `clusterTitle: ${JSON.stringify(item.clusterTitle)}` : null,
      typeof item.isLead === 'boolean' ? `isLead: ${item.isLead}` : null,
      `publishedAt: ${publishedAt}`,
      `status: ${JSON.stringify(status)}`,
      `curatedBy: "muse-agent"`,
      item.curatorNotes ? `curatorNotes: ${JSON.stringify(item.curatorNotes)}` : null,
      item.location ? `location: ${JSON.stringify(item.location)}` : null,
    ];

    if (Array.isArray(item.relatedCoverage) && item.relatedCoverage.length > 0) {
      lines.push('relatedCoverage:');
      for (const rel of item.relatedCoverage) {
        lines.push(`  - title: ${JSON.stringify(rel.title)}`);
        lines.push(`    url: ${JSON.stringify(rel.url)}`);
        lines.push(`    source: ${JSON.stringify(rel.source)}`);
        if (rel.sourceDomain) lines.push(`    sourceDomain: ${JSON.stringify(rel.sourceDomain)}`);
        if (rel.publishedAt) lines.push(`    publishedAt: ${new Date(rel.publishedAt).toISOString()}`);
      }
    }

    lines.push(`tags: ${JSON.stringify(Array.isArray(item.tags) ? item.tags : [])}`);
    lines.push('---');
    lines.push('');
    lines.push(item.body || `Curated by Muse Agent from ${item.source}.`);
    lines.push('');

    fs.writeFileSync(filePath, lines.filter((l) => l !== null).join('\n'), 'utf8');
    created.push(path.relative(process.cwd(), filePath));
  }

  console.log(JSON.stringify({ status: 'queued_for_review', files: created }, null, 2));
}

main();
