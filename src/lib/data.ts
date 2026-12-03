import episodesJson from '../../data/episodes.json';
import themesJson from '../../data/themes.json';
import curationJson from '../../data/curation.json';
import questionsJson from '../../data/questions.sample.json';
import aboutJson from '../../data/about.json';
import facetsJson from '../../data/facets.json';
import deckJson from '../../data/deck.json';
import articlesJson from '../../data/articles.json';

export type ThemeId = 'ai' | 'brand' | 'leadership' | 'resilience' | 'health' | 'money';

export interface Theme {
  id: ThemeId;
  name: string;
  bg: string;
  fg: string;
  dot: string;
  hub: { x: number; y: number };
}

export interface Episode {
  ep: number;
  date: string;
  durationSec: number | null;
  title: string;
  guest: string;
  org: string;
  appleUrl?: string;
  /** The episode's page on SoundOn (from the feed's <link>). */
  soundonUrl?: string;
  /** The full interview on YouTube, matched by scripts/fetch_youtube.py. */
  youtubeId?: string;
  themes: ThemeId[];
  /** Draft industry from data/facets.json; null until confirmed. */
  industry: string | null;
  arc: string | null;
  /** Verbatim ☑️ lines from the show notes. Empty until scripts/fetch_episodes.py has run for this episode. */
  takeaways: string[];
  highlight: string;
  /** true when `highlight` is our paraphrase rather than the show's own wording */
  highlightIsSummary: boolean;
}

export interface Phrase { label: string; terms: string[] }
export interface Path { title: string; blurb: string; theme: ThemeId; eps: number[] }

export const episodes = (episodesJson as Episode[]).slice().sort((a, b) => b.ep - a.ep);
export const themes = themesJson as Theme[];
export const themeById = Object.fromEntries(themes.map((t) => [t.id, t])) as Record<ThemeId, Theme>;

export const curation = curationJson as unknown as {
  paths: Path[];
  /** From the team's Notion page (scripts/sync_notion.py). tentative = placeholder until Jason confirms. */
  jasonPicks: { ep: number; reason: string; order: number; tentative: boolean }[];
  /** From Notion; source says where the ranking comes from (e.g. SoundOn). */
  mostListened: { rank: number; ep: number; source: string; period: string; updated: string }[];
  /** Every month's top 3 as recorded in Notion, newest first (the record; the site shows mostListened). */
  mostListenedByMonth?: { month: string; eps: number[]; source: string; note: string }[];
  phrases: Phrase[];
  mapLayout: Record<string, { x: number; y: number }>;
};

export interface Facet { id: string; name: string; color: string; bg: string; fg: string }
/** Industry taxonomy (see data/facets.json). */
export const industries = facetsJson.industries as Facet[];
/** For guests whose industry is null: fits none of the list. */
export const noIndustry: Facet = { id: 'none', name: '其他', color: '#A9AEB4', bg: '#EEF0F2', fg: '#4B5563' };
export const industryOf = (e: Episode): Facet => industries.find((i) => i.id === e.industry) ?? noIndustry;

/** Host bio, book, production company and show links. Sources are noted in data/about.json. */
export const about = aboutJson;

export const questions = questionsJson.questions as {
  text: string;
  answers: { ep: number; text: string; source: 'show-notes' | 'summary' }[];
}[];

/** Who is speaking on a subtitle line; missing until diarization or an editor sets it. */
export type Speaker = 'host' | 'guest';
/** Subtitle line: [start, end] in seconds from the clip start, verbatim text, optional speaker. */
export type Sub = [number, number, string, Speaker?];

/** A reel candidate. hook/quote/subs are verbatim transcript text; title/why/tags/caption are editorial. */
export interface Clip {
  start: number; end: number; speaker: string; hook: string; title: string; why: string; tags: string[];
  quote: string; subs: Sub[]; caption: string; hashtags: string[];
}
const clipFiles = import.meta.glob<{ ep: number; clips: Clip[] }>('../../data/clips/EP*.json', { eager: true, import: 'default' });
/** Clip candidates per episode, from data/clips/EP###.json. */
export const clipSets: Record<number, Clip[]> = Object.fromEntries(Object.values(clipFiles).map((f) => [f.ep, f.clips]));

export const episodeByNumber = (n: number) => episodes.find((e) => e.ep === n);

export function formatDuration(sec: number | null): string {
  if (!sec) return '—';
  const m = Math.round(sec / 60);
  return m >= 60 ? `${Math.floor(m / 60)} 小時 ${m % 60} 分` : `${m} 分鐘`;
}

export function formatClock(sec: number): string {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

/** Every takeaway line, flattened, for phrase counting and the takeaway deck. */
export const takeawayLines = episodes.flatMap((e) =>
  e.takeaways.map((text) => ({ ep: e.ep, guest: e.guest, org: e.org, title: e.title, text })),
);

/**
 * Lines for the 抽一句 card: show-note takeaways picked by scripts/pick_deck.py (rule filter,
 * then Claude selects; text stays verbatim). A line no longer found in its episode's
 * takeaways is dropped, so the card can never show text the show notes don't contain.
 */
export const deckLines = (deckJson.lines as { ep: number; text: string }[]).flatMap((d) => {
  const e = episodeByNumber(d.ep);
  return e && e.takeaways.includes(d.text) ? [{ ep: e.ep, guest: e.guest, org: e.org, title: e.title, text: d.text }] : [];
});

export function findTerm(text: string, terms: string[]) {
  for (const term of terms) {
    const at = text.indexOf(term);
    if (at >= 0) return { at, term };
  }
  return null;
}

/** Episodes sharing at least one theme with `ep`, best match first. */
export function relatedEpisodes(ep: Episode, limit = 4) {
  return episodes
    .filter((e) => e.ep !== ep.ep)
    .map((e) => ({ e, shared: e.themes.filter((t) => ep.themes.includes(t)) }))
    .filter((x) => x.shared.length > 0)
    .sort((a, b) => b.shared.length - a.shared.length || b.e.ep - a.e.ep)
    .slice(0, limit);
}

/** Cleaned transcript: paragraphs of [start second, text]. Built by scripts/clean_transcripts.py. */
export interface Transcript { ep: number; model: string | null; paragraphs: [number, string, Speaker?][] }

// Each transcript is its own lazily loaded chunk, so pages only download the ones they show.
const transcriptFiles = import.meta.glob<{ default: Transcript }>('../../data/transcripts-web/EP*.json');
const transcriptKey = (ep: number) => Object.keys(transcriptFiles).find((k) => k.endsWith(`EP${String(ep).padStart(3, '0')}.json`));
export const transcriptEps = episodes.map((e) => e.ep).filter((ep) => !!transcriptKey(ep));

/**
 * The episode's audio file from the RSS feed (hosted by SoundOn, so plays still count there).
 * Loaded on demand as its own small chunk, only by episode pages that show a transcript.
 */
export async function loadAudioUrl(ep: number): Promise<string | null> {
  const urls = (await import('../../data/audio_urls.json')).default as Record<string, string>;
  return urls[String(ep)] ?? null;
}

export async function loadTranscript(ep: number): Promise<Transcript | null> {
  const key = transcriptKey(ep);
  return key ? (await transcriptFiles[key]()).default : null;
}

/** Topic pages (/topics/<theme>/): a theme's episodes, newest first, and the facts its intro states. */
export function topicFacts(id: ThemeId) {
  const eps = episodes.filter((e) => e.themes.includes(id));
  const byIndustry = new Map<string, number>();
  eps.forEach((e) => { const n = industryOf(e).name; byIndustry.set(n, (byIndustry.get(n) ?? 0) + 1); });
  const topIndustries = [...byIndustry].filter(([n]) => n !== noIndustry.name).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n);
  return { eps, topIndustries, latest: eps[0], first: eps[eps.length - 1], paths: curation.paths.filter((p) => p.theme === id) };
}

/**
 * Blog articles (/articles/), written from episodes for search and AI answers. Body text is an
 * editorial summary (labelled 編輯整理 in the UI); quotes are verbatim transcript lines with
 * their audio time in seconds. Drafts are shown only in dev until the team approves them.
 */
export interface ArticleQuote { text: string; t: number; ep: number; who: string; org?: string }
export interface ArticleSection { h: string; body: string[]; quote?: ArticleQuote; quotes?: ArticleQuote[] }
export interface Article {
  slug: string;
  status: 'draft' | 'published';
  /** episode: one episode in depth; roundup: several guests on one question. */
  kind: 'episode' | 'roundup';
  title: string;
  dek: string;
  date: string;
  eps: number[];
  themes: ThemeId[];
  author: string;
  keyPoints: string[];
  sections: ArticleSection[];
  guestBox?: { name: string; role: string; lines: string[] };
  faq: { q: string; a: string }[];
  sources: { label: string; url: string }[];
  related: { ep: number; why: string }[];
  /** A comparison table (roundups). */
  table?: { caption: string; cols: string[]; rows: string[][] };
  /** Later public news about the guests, from 來賓近況; always with a source. */
  updates: { who: string; text: string; source: string; url: string }[];
}
const allArticles = (articlesJson.articles as Article[]).slice().sort((a, b) => b.date.localeCompare(a.date));
/** Published articles, plus drafts on the dev server and in demo builds (VITE_SHOW_DRAFTS=1). */
export const articles = allArticles.filter((a) => a.status === 'published' || import.meta.env.DEV || import.meta.env.VITE_SHOW_DRAFTS === '1');
export const articleBySlug = (slug: string) => articles.find((a) => a.slug === slug);
/** Articles that draw on an episode, for the 相關文章 link on episode pages. */
export const articlesForEpisode = (ep: number) => articles.filter((a) => a.eps.includes(ep));
