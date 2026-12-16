export interface TopicMeta {
  slug: string;
  label: string;
  shortLabel: string;
  accent: string;
  description: string;
}

export const TOPICS: TopicMeta[] = [
  {
    slug: 'airlines',
    label: 'Airlines',
    shortLabel: 'Airlines',
    accent: '#1a73e8',
    description: 'Airline strategy, route networks, fleet plans, and the passenger experience.',
  },
  {
    slug: 'aircraft',
    label: 'Aircraft',
    shortLabel: 'Aircraft',
    accent: '#d93025',
    description: 'New aircraft, fleet deliveries, commercial programs, and aircraft operations.',
  },
  {
    slug: 'aerospace-defense',
    label: 'Aerospace & Defense',
    shortLabel: 'Aerospace',
    accent: '#e37400',
    description: 'Military aviation, space programs, manufacturers, and aerospace industry news.',
  },
  {
    slug: 'safety-regulation',
    label: 'Safety & Regulation',
    shortLabel: 'Safety',
    accent: '#188038',
    description: 'Accident investigations, safety practices, certification, and aviation policy.',
  },
  {
    slug: 'technology',
    label: 'Technology',
    shortLabel: 'Technology',
    accent: '#8430ce',
    description: 'Avionics, propulsion, sustainable fuels, autonomy, and next-generation flight.',
  },
  {
    slug: 'airports',
    label: 'Airports & Infrastructure',
    shortLabel: 'Airports',
    accent: '#007b83',
    description: 'Airport development, air traffic management, infrastructure, and operations.',
  },
  {
    slug: 'general-aviation',
    label: 'General Aviation',
    shortLabel: 'General Aviation',
    accent: '#c5221f',
    description: 'Business aviation, private flying, pilot communities, and light aircraft.',
  },
  {
    slug: 'local-aviation',
    label: 'Local Aviation',
    shortLabel: 'Local Aviation',
    accent: '#1967d2',
    description: 'Regional aviation, local airports, community impacts, and air services.',
  },
];

export const TOPIC_MAP = Object.fromEntries(TOPICS.map((t) => [t.slug, t]));

export function getTopicMeta(slug: string): TopicMeta {
  return (
    TOPIC_MAP[slug] ?? {
      slug,
      label: slug,
      shortLabel: slug,
      accent: '#1a73e8',
      description: 'Curated aviation news coverage.',
    }
  );
}
