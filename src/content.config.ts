import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const relatedArticleSchema = z.object({
  title: z.string(),
  url: z.string().url(),
  source: z.string(),
  sourceDomain: z.string().optional(),
  publishedAt: z.coerce.date().optional(),
});

const stories = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/stories' }),
  schema: z.object({
    title: z.string(),
    url: z.string().url(),
    source: z.string(),
    sourceDomain: z.string(),
    sourceColor: z.string().optional(),
    image: z.string().optional(),
    summary: z.string(),
    topic: z.enum([
      'airlines',
      'aircraft',
      'aerospace-defense',
      'safety-regulation',
      'technology',
      'airports',
      'general-aviation',
      'local-aviation',
    ]),
    section: z
      .enum(['top-stories', 'picks-for-you', 'local', 'showcase', 'standard'])
      .default('standard'),
    clusterId: z.string().optional(),
    clusterTitle: z.string().optional(),
    isLead: z.boolean().default(false),
    relatedCoverage: z.array(relatedArticleSchema).optional(),
    publishedAt: z.coerce.date(),
    status: z
      .enum(['draft', 'pending_review', 'published', 'archived'])
      .default('pending_review'),
    curatedBy: z.enum(['human', 'muse-agent', 'rss-bot']).default('human'),
    curatorNotes: z.string().optional(),
    location: z.string().optional(),
    factCheck: z
      .object({
        claim: z.string(),
        rating: z.string(),
        checker: z.string(),
      })
      .optional(),
    tags: z.array(z.string()).default([]),
  }),
});

const sources = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/sources' }),
  schema: z.object({
    name: z.string(),
    domain: z.string(),
    rssUrl: z.string().url(),
    defaultTopic: z.enum([
      'airlines',
      'aircraft',
      'aerospace-defense',
      'safety-regulation',
      'technology',
      'airports',
      'general-aviation',
      'local-aviation',
    ]),
    enabled: z.boolean().default(true),
    trustTier: z.enum(['primary', 'secondary']).default('primary'),
    logoColor: z.string().default('#1a73e8'),
  }),
});

const settings = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/content/settings' }),
  schema: z.object({
    siteTitle: z.string(),
    brandPrefix: z.string(),
    brandSuffix: z.string(),
    localRegion: z.string(),
    weatherLabel: z.string(),
    weatherTemp: z.string(),
    weatherSummary: z.string(),
    featuredTopicTitle: z.string(),
    curatorBannerText: z.string().optional(),
  }),
});

export const collections = { stories, sources, settings };
