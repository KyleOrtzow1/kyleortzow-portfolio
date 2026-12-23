export interface Role {
  title: string;
  place: string;
  /** Year and month, as [2026, 5] for May 2026. Leave `to` out for a current role. */
  from: [number, number];
  to?: [number, number];
  text: string;
  kind: 'study' | 'work' | 'community';
}

export const roles: Role[] = [
  {
    title: 'Computer science',
    place: 'San Francisco State University',
    from: [2023, 8],
    to: [2026, 12],
    text: 'Bachelor’s degree, class of 2026.',
    kind: 'study',
  },
  {
    title: 'Learning assistant, data structures',
    place: 'San Francisco State University',
    from: [2025, 1],
    to: [2025, 5],
    text: 'Ran active-learning sessions for a course of about 50 students, and helped them debug one to one.',
    kind: 'work',
  },
  {
    title: 'Outreach officer',
    place: 'ACM at SFSU',
    from: [2025, 2],
    text: 'Planning and partnerships for workshops, speakers and a three-day hackathon of about 400 people.',
    kind: 'community',
  },
  {
    title: 'Campus Expert',
    place: 'GitHub',
    from: [2025, 10],
    text: 'Chosen through a competitive program. I run workshops on Git and open source and mentor other students.',
    kind: 'community',
  },
  {
    title: 'Software engineering intern',
    place: 'Fastly',
    from: [2026, 5],
    to: [2026, 8],
    text: 'I worked on bot detection for the anti-abuse team. I engineered features and trained models, including XGBoost, to spot bots from the fingerprints of their encrypted connections (JA3 and JA4). I also improved the data pipelines behind them with BigQuery and BigFrames.',
    kind: 'work',
  },
];
