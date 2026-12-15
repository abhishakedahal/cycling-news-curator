import { getCollection, type CollectionEntry } from 'astro:content';

export type StoryEntry = CollectionEntry<'stories'>;

export async function getPublishedStories(): Promise<StoryEntry[]> {
  const all = await getCollection('stories');
  const published = all
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
  return spreadBySource(published);
}


/**
 * Reorder stories (newest first) so the same source does not repeat
 * within `minGap` positions: at least `minGap` stories from other
 * sites sit between two stories from the same site. Recency order is
 * preserved as much as the gap allows; when a list is too small or too
 * dominated by one source to honour the full gap, the gap is relaxed
 * step by step rather than dropping any story.
 */
export function spreadBySource<T extends StoryEntry>(list: T[], minGap = 5): T[] {
  const remaining = [...list];
  const result: T[] = [];
  while (remaining.length > 0) {
    let picked = -1;
    for (let gap = Math.min(minGap, result.length); gap >= 0 && picked === -1; gap--) {
      const recentSources = new Set(result.slice(-gap).map((s) => s.data.sourceDomain));
      picked = remaining.findIndex((s) => !recentSources.has(s.data.sourceDomain));
    }
    if (picked === -1) picked = 0;
    result.push(remaining.splice(picked, 1)[0]);
  }
  return result;
}

export async function getAllStoriesForAdmin(): Promise<StoryEntry[]> {
  const all = await getCollection('stories');
  return all.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export async function getEnabledSources() {
  const sources = await getCollection('sources');
  return sources.filter((s) => s.data.enabled);
}

export async function getSiteSettings() {
  const entries = await getCollection('settings');
  return (
    entries[0]?.data ?? {
      siteTitle: 'Cycling News',
      brandPrefix: 'Cycling',
      brandSuffix: 'News',
      localRegion: 'Girona & Boulder',
      weatherLabel: 'Girona, ES',
      weatherTemp: '16°C',
      weatherSummary: 'Clear · Ideal tailwinds on Els Àngels',
      featuredTopicTitle: 'Tour & Classics Tracker',
      curatorBannerText: 'Curated from independent cycling publications worldwide.',
    }
  );
}
