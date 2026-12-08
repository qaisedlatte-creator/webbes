import type { ColorPreset, Religion } from './types';
import { mix } from './color';

export interface PosterAccent {
  ink: string;
  accent: string;
  gold: string;
  cardBg: string;
}

export interface PosterVariant {
  id: string;
  kind: 'poster';
  religion: Religion;
  label: string;
  /** Background image path — fixed asset, or null when kind is used for the custom flow. */
  backgroundImage: string;
  thumbnail: string;
  accent: PosterAccent;
  demo: { brideName: string; groomName: string; date: string; time: string; venue: string; venueCity: string };
}

export interface EnvelopeVariant {
  id: string;
  kind: 'envelope';
  religion: Religion;
  label: string;
  colorPresetId: string;
  thumbnail: string;
  demo: { brideName: string; groomName: string; date: string; time: string; venue: string; venueCity: string };
}

export type TemplateVariant = PosterVariant | EnvelopeVariant;

export const TEMPLATE_VARIANTS: TemplateVariant[] = [
  // ── Muslim ──────────────────────────────────────────────────────────
  {
    id: 'muslim-blue',
    kind: 'envelope',
    religion: 'islamic',
    label: 'Sinan & Rifa style',
    colorPresetId: 'sky-gold',
    thumbnail: '/gallery/demo-fairooz-wedding.jpg',
    demo: { brideName: 'Rifa', groomName: 'Sinan', date: '2026-11-22', time: '5:00 PM – 8:00 PM', venue: 'Crescent Banquet Hall', venueCity: 'Kozhikode, Kerala' },
  },
  {
    id: 'muslim-red',
    kind: 'poster',
    religion: 'islamic',
    label: 'Rihana & Suhail style',
    backgroundImage: '/backgrounds/muslim-rihana-suhail.jpg',
    thumbnail: '/backgrounds/muslim-rihana-suhail.jpg',
    accent: { ink: '#3D0A0A', accent: '#8B1A1A', gold: '#C9A84C', cardBg: '#FFF6EA' },
    demo: { brideName: 'Rihana', groomName: 'Suhail', date: '2026-12-12', time: '4:00 PM – 7:00 PM', venue: 'Al Fajr Convention Centre', venueCity: 'Kondotty, Kerala' },
  },
  {
    id: 'muslim-navy-poster',
    kind: 'poster',
    religion: 'islamic',
    label: 'Usman & Aisha style',
    backgroundImage: '/backgrounds/muslim-usman-aisha.jpg',
    thumbnail: '/backgrounds/muslim-usman-aisha.jpg',
    accent: { ink: '#1c2438', accent: '#0d1b2e', gold: '#c9a24a', cardBg: '#faf6ec' },
    demo: { brideName: 'Aisha', groomName: 'Usman', date: '2026-05-25', time: '5:00 PM', venue: 'The Grand Hall', venueCity: 'New York, USA' },
  },

  // ── Hindu ───────────────────────────────────────────────────────────
  {
    id: 'hindu-ganesh',
    kind: 'poster',
    religion: 'hindu',
    label: 'Vardhan & Gayathri style',
    backgroundImage: '/backgrounds/hindu-vardhan-gayathri.jpg',
    thumbnail: '/backgrounds/hindu-vardhan-gayathri.jpg',
    accent: { ink: '#3A1408', accent: '#7A2413', gold: '#B8860B', cardBg: '#F7F0DE' },
    demo: { brideName: 'Gayathri Devi', groomName: 'Vardhan', date: '2026-09-05', time: '11:00 AM (Muhurtham)', venue: 'Sri Kalyana Mandapam', venueCity: 'Chennai, Tamil Nadu' },
  },
  {
    id: 'hindu-peacock-poster',
    kind: 'poster',
    religion: 'hindu',
    label: 'Peacock Arch style',
    backgroundImage: '/backgrounds/hindu-peacock-arch.jpg',
    thumbnail: '/backgrounds/hindu-peacock-arch.jpg',
    accent: { ink: '#3a0d16', accent: '#8b1e3f', gold: '#c9a24a', cardBg: '#fbf3e4' },
    demo: { brideName: 'Priya', groomName: 'Arjun', date: '2026-03-03', time: '11:00 AM (Muhurtham)', venue: 'Renuka Mangal Karyalay', venueCity: 'Pargaon, Pune' },
  },
  {
    id: 'hindu-navnath-kaveri-poster',
    kind: 'poster',
    religion: 'hindu',
    label: 'Navnath & Kaveri style',
    backgroundImage: '/backgrounds/hindu-navnath-kaveri.jpg',
    thumbnail: '/backgrounds/hindu-navnath-kaveri.jpg',
    accent: { ink: '#4a2c30', accent: '#8a5a5f', gold: '#c9a24a', cardBg: '#faf3ef' },
    demo: { brideName: 'Kaveri', groomName: 'Navnath', date: '2026-04-28', time: '2:45 PM', venue: 'Renuka Mangal Karyalay', venueCity: 'Daund, Pune' },
  },

  // ── Christian ───────────────────────────────────────────────────────
  {
    id: 'christian-envelope',
    kind: 'poster',
    religion: 'christian',
    label: 'Arjun & Meghana style',
    // 8 Dec 2026 (Friday): christian-arjun-meghana.jpg is a HINDU art (Ganesh, temple arch, lamps) -> Christian leads saw Ganesh. Use the Christian arch.
    backgroundImage: '/backgrounds/christian-chandelier-arch.jpg',
    thumbnail: '/backgrounds/christian-chandelier-arch.jpg',
    accent: { ink: '#3A0D15', accent: '#7B1F2B', gold: '#B8860B', cardBg: '#F3E8D6' },
    demo: { brideName: 'Meghana', groomName: 'Arjun', date: '2026-05-23', time: '4:00 PM', venue: 'St. Thomas Church', venueCity: 'Bengaluru, Karnataka' },
  },
  {
    id: 'christian-church-poster',
    kind: 'poster',
    religion: 'christian',
    label: "Nathaniel & Elizabeth style",
    backgroundImage: '/backgrounds/christian-church.jpg',
    thumbnail: '/backgrounds/christian-church.jpg',
    accent: { ink: '#2c3524', accent: '#5b6f4f', gold: '#c9a24a', cardBg: '#fbfaf3' },
    demo: { brideName: 'Elizabeth', groomName: 'Nathaniel', date: '2026-05-24', time: '4:00 PM', venue: "St. Andrew's Church", venueCity: 'Bangalore, Karnataka' },
  },
  {
    id: 'christian-chandelier-poster',
    kind: 'poster',
    religion: 'christian',
    label: 'Garden Arch style',
    backgroundImage: '/backgrounds/christian-chandelier-arch.jpg',
    thumbnail: '/backgrounds/christian-chandelier-arch.jpg',
    accent: { ink: '#2f3a2a', accent: '#7c8c6e', gold: '#e8dcc0', cardBg: '#fbfbf5' },
    demo: { brideName: 'Sophia', groomName: 'Daniel', date: '2026-06-07', time: '6:00 PM', venue: 'The Ivy Garden Hall', venueCity: 'Bangalore, Karnataka' },
  },
];

/** Expands a poster variant's 4-color accent into the full ColorPreset InviteTemplate expects. */
export function accentToColorPreset(accent: PosterAccent, id: string, name: string): ColorPreset {
  return {
    id,
    name,
    ink: accent.ink,
    accent: accent.accent,
    accentDeep: mix(accent.accent, accent.ink, 0.35),
    accentDarkest: mix(accent.accent, accent.ink, 0.7),
    gold: accent.gold,
    goldBright: mix(accent.gold, '#ffffff', 0.35),
    label: mix(accent.gold, accent.ink, 0.25),
    cardBg: accent.cardBg,
    bodyBg: mix(accent.cardBg, accent.gold, 0.06),
    pageBgStops: [
      mix(accent.cardBg, accent.gold, 0.18),
      mix(accent.cardBg, '#ffffff', 0.4),
      mix(accent.cardBg, accent.gold, 0.1),
      mix(accent.cardBg, accent.ink, 0.08),
    ],
    petalPrimary: accent.accent,
    petalSecondary: accent.ink,
  };
}

export function getVariantsByReligion(religion: Religion): TemplateVariant[] {
  return TEMPLATE_VARIANTS.filter((v) => v.religion === religion);
}

export function getVariant(id: string): TemplateVariant | undefined {
  return TEMPLATE_VARIANTS.find((v) => v.id === id);
}
