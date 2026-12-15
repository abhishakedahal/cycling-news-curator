export interface TopicMeta {
  slug: string;
  label: string;
  shortLabel: string;
  accent: string;
  description: string;
}

export const TOPICS: TopicMeta[] = [
  {
    slug: 'pro-racing',
    label: 'Pro Racing',
    shortLabel: 'Pro Racing',
    accent: '#1a73e8',
    description: 'WorldTour results, team transfers, stage race tactics, and UCI rule updates.',
  },
  {
    slug: 'grand-tours',
    label: 'Grand Tours',
    shortLabel: 'Grand Tours',
    accent: '#d93025',
    description: 'Tour de France, Giro d’Italia, and Vuelta a España routes, GC battles, and mountain stages.',
  },
  {
    slug: 'classics',
    label: 'Spring Classics',
    shortLabel: 'Classics',
    accent: '#e37400',
    description: 'Monuments, cobbled classics, Strade Bianche, and one-day race tactics.',
  },
  {
    slug: 'gear-tech',
    label: 'Gear & Tech',
    shortLabel: 'Gear & Tech',
    accent: '#188038',
    description: 'Aero frames, electronic groupsets, wheel tests, power meters, and pro bike checks.',
  },
  {
    slug: 'gravel-mtb',
    label: 'Gravel & MTB',
    shortLabel: 'Gravel & MTB',
    accent: '#8430ce',
    description: 'Unbound, Life Time Grand Prix, XC World Cup, enduro tech, and bikepacking.',
  },
  {
    slug: 'training',
    label: 'Training & Nutrition',
    shortLabel: 'Training',
    accent: '#007b83',
    description: 'Polarized endurance science, fueling strategies, recovery, and coaching insights.',
  },
  {
    slug: 'womens-pro',
    label: "Women's Pro",
    shortLabel: "Women's Pro",
    accent: '#c5221f',
    description: 'Tour de France Femmes, Women’s WorldTour teams, and rising peloton stars.',
  },
  {
    slug: 'local-advocacy',
    label: 'Local & Advocacy',
    shortLabel: 'Local',
    accent: '#1967d2',
    description: 'Protected bike lanes, regional gran fondos, club rides, and urban cycling policy.',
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
      description: 'Curated cycling news coverage.',
    }
  );
}
