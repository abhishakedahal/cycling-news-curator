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
 * Order stories newest-first, keeping at least `minGap` stories from
 * other sites between repeats from the same site. To preserve recency,
 * stories are only reordered within the same calendar day: a story is
 * never moved ahead of, or behind, a story from a different day.
 * Input must already be sorted newest-first.
 */
export function spreadBySource<T extends StoryEntry>(input: T[], minGap = 5): T[] {
  const list = [...input].sort(
    (a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime()
  );
  const dayKey = (s: T) => s.data.publishedAt.toISOString().slice(0, 10);
  const result: T[] = [];
  let i = 0;
  while (i < list.length) {
    const day = dayKey(list[i]);
    const group: T[] = [];
    while (i < list.length && dayKey(list[i]) === day) group.push(list[i++]);
    while (group.length > 0) {
      let picked = -1;
      for (let gap = Math.min(minGap, result.length); gap >= 0 && picked === -1; gap--) {
        const recentSources = new Set(result.slice(-gap).map((s) => s.data.sourceDomain));
        picked = group.findIndex((s) => !recentSources.has(s.data.sourceDomain));
      }
      if (picked === -1) picked = 0;
      result.push(group.splice(picked, 1)[0]);
    }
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
      siteTitle: 'Aviation News',
      brandPrefix: 'Aviation',
      brandSuffix: 'News',
      localRegion: 'Your region',
      weatherLabel: 'Local airport',
      weatherTemp: '16°C',
      weatherSummary: 'Clear skies · winds 11 km/h',
      featuredTopicTitle: 'Commercial Aviation & Aerospace Briefing',
      curatorBannerText: 'Independent aviation coverage from trusted publications worldwide.',
    }
  );
}
