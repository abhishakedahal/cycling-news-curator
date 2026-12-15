import { getCollection, type CollectionEntry } from 'astro:content';

export type StoryEntry = CollectionEntry<'stories'>;

export async function getPublishedStories(): Promise<StoryEntry[]> {
  const all = await getCollection('stories');
  return all
    .filter((entry) => entry.data.status === 'published')
    .sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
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
