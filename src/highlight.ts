/**
 * fa-search-kit/highlight: engine-agnostic Persian match ranges, safe highlight parts,
 * and centered excerpts over the original text.
 *
 *     import { highlightParts, highlightRanges } from "fa-search-kit/highlight";
 *     highlightRanges("كتابهاي قديمي", "کتاب");   // [[0, 7]]
 *     highlightParts("كتابهاي قديمي", "کتاب");    // [{ text: "كتابهاي", match: true }, { text: " قديمي", match: false }]
 *
 * Returns plain-text parts and original UTF-16 offset ranges (never raw HTML), so any
 * UI framework or vanilla DOM can render `<mark>` safely without innerHTML.
 */
import { createAnalyzer, type Analyzer } from "./analyzer.ts";
import { ZWNJ } from "./normalize.ts";

export interface HighlightOptions {
  /** The analyzer your index uses (defaults to the standard profile). */
  analyzer?: Analyzer;
  /** Match when an indexed term starts with a query term (for prefix engines such as Pagefind or MiniSearch prefix). */
  prefix?: boolean;
}

export interface HighlightPart {
  text: string;
  match: boolean;
}

export interface ExcerptOptions extends HighlightOptions {
  /** Number of tokens in the excerpt window (default 30). */
  words?: number;
}

let standard: Analyzer | undefined;
const getAnalyzer = (a?: Analyzer) => a ?? (standard ??= createAnalyzer());

function matchedTokens(text: string, query: string, options: HighlightOptions = {}) {
  const analyzer = getAnalyzer(options.analyzer);
  const wanted = [...new Set(analyzer.analyze(query, { mode: "query" }))];
  const tokens = analyzer.tokens(text);
  if (!wanted.length || !tokens.length) return { tokens, hit: tokens.map(() => false) };
  const exact = options.prefix ? undefined : new Set(wanted);
  const hit = tokens.map((t) => {
    const terms = analyzer.analyze(t.text, { mode: "index" });
    if (options.prefix) {
      const bare = t.text.replaceAll(ZWNJ, "");
      return wanted.some((w) => bare.startsWith(w) || terms.some((x) => x.startsWith(w)));
    }
    return terms.some((x) => exact!.has(x));
  });
  return { tokens, hit };
}

/** Merged `[start, end]` UTF-16 offset ranges in `text` whose tokens match `query`. */
export function highlightRanges(text: string, query: string, options?: HighlightOptions): [number, number][] {
  const { tokens, hit } = matchedTokens(text, query, options);
  const ranges: [number, number][] = [];
  for (let i = 0; i < tokens.length; i++) {
    if (!hit[i]) continue;
    const { start, end } = tokens[i]!;
    const prev = ranges.at(-1);
    if (prev && start <= prev[1]) prev[1] = Math.max(prev[1], end);
    else ranges.push([start, end]);
  }
  return ranges;
}

/** Split `text` into plain-text segments with `match: true` on tokens matching `query`. */
export function highlightParts(text: string, query: string, options?: HighlightOptions): HighlightPart[] {
  const ranges = highlightRanges(text, query, options);
  if (!ranges.length) return text ? [{ text, match: false }] : [];
  const parts: HighlightPart[] = [];
  let at = 0;
  for (const [start, end] of ranges) {
    if (start > at) parts.push({ text: text.slice(at, start), match: false });
    parts.push({ text: text.slice(start, end), match: true });
    at = end;
  }
  if (at < text.length) parts.push({ text: text.slice(at), match: false });
  return parts;
}

/**
 * A window of about `words` tokens around the densest cluster of matches, returned as
 * plain-text `HighlightPart` segments (no raw HTML).
 */
export function excerpt(text: string, query: string, options: ExcerptOptions = {}): HighlightPart[] {
  const words = Math.max(1, options.words ?? 30);
  const { tokens, hit } = matchedTokens(text, query, options);
  if (!tokens.length) return text ? [{ text: text.slice(0, 200), match: false }] : [];
  let best = 0, bestHits = -1, hits = 0;
  for (let i = 0; i < tokens.length; i++) {
    if (hit[i]) hits++;
    if (i >= words && hit[i - words]) hits--;
    if (hits > bestHits) { bestHits = hits; best = Math.max(0, i - words + 1); }
  }
  const first = hit.indexOf(true, best), last = hit.lastIndexOf(true, best + words - 1);
  if (first >= 0 && first <= last) best = Math.max(0, Math.min(tokens.length - words, Math.round((first + last - words + 1) / 2)));
  const slice = tokens.slice(best, best + words);
  const start = slice[0]!.start, end = slice.at(-1)!.end;
  const parts: HighlightPart[] = [];
  let at = start;
  for (let k = 0; k < slice.length; k++) {
    if (!hit[best + k]) continue;
    const t = slice[k]!;
    if (t.start > at) parts.push({ text: text.slice(at, t.start), match: false });
    const prev = parts.at(-1);
    if (prev?.match && t.start <= at) prev.text += text.slice(at, Math.max(at, t.end));
    else parts.push({ text: text.slice(t.start, t.end), match: true });
    at = Math.max(at, t.end);
  }
  if (at < end) parts.push({ text: text.slice(at, end), match: false });
  return parts;
}
