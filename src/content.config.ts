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
    // Admin CMS may save a bare domain (e.g. google.com); normalise instead of failing the build.
    url: z.string().transform((value) => (/^https?:\/\//i.test(value) ? value : `https://${value}`)).pipe(z.string().url()),
    source: z.string(),
    sourceDomain: z.string(),
    sourceColor: z.string().nullable().optional().transform((v) => (v?.trim() ? v : undefined)),
    image: z.string().nullable().optional().transform((v) => (v?.trim() ? v : undefined)),
    summary: z.string(),
    topic: z.enum([
      'pro-racing',
      'grand-tours',
      'classics',
      'gear-tech',
      'gravel-mtb',
      'training',
      'womens-pro',
      'local-advocacy',
    ]),
    section: z
      .enum(['top-stories', 'picks-for-you', 'local', 'showcase', 'standard'])
      .default('standard'),
    clusterId: z.string().nullable().optional().transform((v) => (v?.trim() ? v : undefined)),
    clusterTitle: z.string().nullable().optional().transform((v) => (v?.trim() ? v : undefined)),
    isLead: z.boolean().default(false),
    relatedCoverage: z.array(relatedArticleSchema).optional(),
    publishedAt: z.coerce.date(),
    status: z
      .enum(['draft', 'pending_review', 'published', 'archived'])
      .default('pending_review'),
    curatedBy: z.enum(['human', 'muse-agent', 'rss-bot']).default('human'),
    curatorNotes: z.string().nullable().optional().transform((v) => (v?.trim() ? v : undefined)),
    location: z.string().nullable().optional().transform((v) => (v?.trim() ? v : undefined)),
    // Sveltia CMS writes factCheck: null when the optional field is left empty.
    factCheck: z
      .object({
        claim: z.string(),
        rating: z.string(),
        checker: z.string(),
      })
      .nullable()
      .optional()
      .transform((value) => value ?? undefined),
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
      'pro-racing',
      'grand-tours',
      'classics',
      'gear-tech',
      'gravel-mtb',
      'training',
      'womens-pro',
      'local-advocacy',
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
