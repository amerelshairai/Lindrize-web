/**
 * "Systems we've built": the four case studies.
 *
 * src/data/work.json is the owner's file, kept exactly as supplied (single source of truth).
 * src/data/work.ar.json holds the Arabic for the fields that file has only in English.
 * The build stops if the two ever disagree in shape, so nothing can silently show in English
 * on an Arabic page.
 *
 * Honesty rules (SPEC 12, case-study brief 6): `roi.confirm` is the owner's private blank list
 * and is never read here, so it can never be shown.
 */
import workJson from '@/data/work.json';
import workArJson from '@/data/work.ar.json';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Lang } from './i18n';

type Source = (typeof workJson)['systems'][number];
type SourceWorkflow = Source['workflows'][number] & { status?: string; view_note?: string };
type Arabic = {
  tags: string[];
  problem: string[];
  solution: string;
  how_it_works: string[];
  features: string[];
  kpis: string[];
  roi: { summary: string; points: string[] };
  privacy: string;
  workflows: { trigger: string; what_it_does: string[]; status?: string; view_note?: string }[];
};

export interface Workflow {
  number: number;
  title: string;
  trigger: string;
  steps: number;
  whatItDoes: string[];
  image: string;
  /** The diagram's real size, so the page does not jump while it loads. */
  width: number;
  height: number;
  /** Shown only when the workflow is not live, e.g. "Pilot, not live". */
  status: string | null;
  viewNote: string | null;
  group: WorkGroup | null;
}

export type WorkGroup = 'find' | 'qualify' | 'reach' | 'control';

export interface WorkSystem {
  slug: string;
  order: number;
  kind: string;
  isDemo: boolean;
  name: string;
  badge: string;
  clientLine: string;
  cardTitle: string;
  cardLine: string;
  tags: string[];
  cover: string;
  problem: string[];
  solution: string;
  howItWorks: string[];
  features: string[];
  kpis: string[];
  roi: { summary: string; points: string[] };
  privacy: string;
  builtWith: string[];
  workflows: Workflow[];
  demoLinks: { instagram: string; dm: string } | null;
}

const arabic = workArJson.systems as Record<string, Arabic>;

/** The owner's Arabic card lines spell some brand names in Arabic letters; the site keeps them in Latin letters. */
const BRANDS: [RegExp, string][] = [
  [/تيليغرام|تلغرام|تيلجرام/g, 'Telegram'],
  [/إنستغرام|انستغرام|إنستجرام/g, 'Instagram'],
  [/ماسنجر/g, 'Messenger'],
  [/واتساب/g, 'WhatsApp'],
  [/خرائط جوجل/g, 'Google Maps'],
];
const latinBrands = (text: string): string => BRANDS.reduce((t, [re, name]) => t.replace(re, name), text);

/** Public paths of the images the owner supplied (copied into public/work/). */
const coverPath = (file: string): string => `/work/covers/${file.split('/').pop()}`;
const diagramPath = (file: string): string => `/work/diagrams/${file.split('/').pop()}`;
const sizeOf = (publicPath: string): { width: number; height: number } => {
  const svg = readFileSync(join(process.cwd(), 'public', publicPath), 'utf8').slice(0, 400);
  const m = /width="(\d+)" height="(\d+)"/.exec(svg);
  if (!m) throw new Error(`public${publicPath}: width and height are missing`);
  return { width: Number(m[1]), height: Number(m[2]) };
};

/** Growth Engine groups, worked out from the workflow title prefixes (brief, section 2.4). */
const groupOf = (title: string): WorkGroup | null => {
  if (/^WF(1|2b?)\b/.test(title)) return 'find';
  if (/^(WF3|Bridge)\b/.test(title)) return 'qualify';
  if (/^(Email 0[234]|WF4|WF5)\b/.test(title)) return 'reach';
  if (/^(WF6|WF7|Failure alarm)\b/.test(title)) return 'control';
  return null;
};

const same = (slug: string, field: string, en: unknown[], ar: unknown[] | undefined): void => {
  if (!ar || ar.length !== en.length) {
    throw new Error(`src/data/work.ar.json: ${slug}.${field} has ${ar?.length ?? 0} items, English has ${en.length}`);
  }
};

function build(source: Source, lang: Lang): WorkSystem {
  const ar = arabic[source.slug];
  if (!ar) throw new Error(`src/data/work.ar.json: no Arabic for "${source.slug}"`);
  for (const field of ['tags', 'problem', 'how_it_works', 'features', 'kpis', 'workflows'] as const) {
    same(source.slug, field, source[field], ar[field]);
  }
  same(source.slug, 'roi.points', source.roi.points, ar.roi.points);
  source.workflows.forEach((w, i) => same(source.slug, `workflows[${i}].what_it_does`, w.what_it_does, ar.workflows[i]?.what_it_does));

  const en = lang === 'en';
  const grouped = source.slug === 'lindrize-growth-engine';
  const pick = (english: string, arabicText: string): string => (en ? english : latinBrands(arabicText));
  return {
    slug: source.slug,
    order: source.order,
    kind: source.kind,
    isDemo: source.kind === 'demo' || source.slug === 'darb-al-yasmeen',
    name: pick(source.name, source.name_ar),
    badge: pick(source.badge, source.badge_ar),
    clientLine: pick(source.client_line, source.client_line_ar),
    cardTitle: pick(source.card_title, source.card_title_ar),
    cardLine: pick(source.card_line, source.card_line_ar),
    tags: en ? source.tags : ar.tags,
    cover: coverPath(source.cover),
    problem: en ? source.problem : ar.problem,
    solution: en ? source.solution : ar.solution,
    howItWorks: en ? source.how_it_works : ar.how_it_works,
    features: en ? source.features : ar.features,
    kpis: en ? source.kpis : ar.kpis,
    roi: en ? { summary: source.roi.summary, points: source.roi.points } : ar.roi,
    privacy: en ? source.privacy : ar.privacy,
    builtWith: source.built_with,
    workflows: (source.workflows as SourceWorkflow[]).map((w, i) => {
      const a = ar.workflows[i]!;
      const live = !w.status || w.status === 'Live';
      return {
        number: i + 1,
        title: pick(w.title, w.title_ar),
        trigger: en ? w.trigger : a.trigger,
        steps: w.steps,
        whatItDoes: en ? w.what_it_does : a.what_it_does,
        image: diagramPath(w.image),
        ...sizeOf(diagramPath(w.image)),
        status: live ? null : en ? (w.status ?? null) : (a.status ?? w.status ?? null),
        viewNote: w.view_note ? (en ? w.view_note : (a.view_note ?? w.view_note)) : null,
        group: grouped ? groupOf(w.title) : null,
      };
    }),
    demoLinks: 'demo_links' in source && source.demo_links ? (source.demo_links as { instagram: string; dm: string }) : null,
  };
}

export const getWork = (lang: Lang): WorkSystem[] =>
  [...workJson.systems].sort((a, b) => a.order - b.order).map((s) => build(s, lang));

export const workMeta = (lang: Lang) => {
  const m = workJson.meta;
  const en = lang === 'en';
  return {
    heading: en ? m.section_heading : m.section_heading_ar,
    sub: en ? m.section_sub : latinBrands(m.section_sub_ar),
    caption: en ? m.diagram_caption : m.diagram_caption_ar,
    cta: en ? m.cta : m.cta_ar,
  };
};

export const workPath = (slug: string): string => `/work/${slug}/`;
