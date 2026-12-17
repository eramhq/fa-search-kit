---
title: "Recipes and troubleshooting"
description: "Highlight matches safely, customize the lexicon, wire popular frameworks, and diagnose search issues."
---

# Recipes and troubleshooting

When a result is missing, inspect the query terms and the indexed document's terms before changing ranking or enabling fuzzy matching. The examples in [indexing](indexing.md) make the two modes visible.

## Highlight matches for any search engine

Use `fa-search-kit/highlight` (opt-in, zero bytes unless imported) to compute merged UTF-16 ranges, plain-text highlight parts, or centered excerpts over the original string—without raw HTML or `innerHTML`:

```js
import { highlightRanges, highlightParts, excerpt } from "fa-search-kit/highlight";
console.log(JSON.stringify(highlightRanges("😀 كتابهاي قديمي", "کتاب"))); // => [[3,10]]
console.log(JSON.stringify(highlightParts("آیفون16 پرو", "آیفون ۱۶"))); // => [{"text":"آیفون16","match":true},{"text":" پرو","match":false}]
console.log(JSON.stringify(excerpt("متن اول برای نمونه كتابهاي قديمي در پایان", "کتاب", { words: 3 }))); // => [{"text":"نمونه ","match":false},{"text":"كتابهاي","match":true},{"text":" قديمي","match":false}]
```

Pass `{ analyzer }` when using a custom or full-profile analyzer, and `{ prefix: true }` for prefix-matching engines such as Pagefind or MiniSearch with prefix search.

## Add custom brand words and domain synonyms

Use `extendLexicon` from `fa-search-kit/lexicon` to protect domain/brand words or map synonyms without mutating the bundled `lexicon` singleton:

```js
import { createAnalyzer } from "fa-search-kit";
import { lexicon, extendLexicon } from "fa-search-kit/lexicon";
const shopLexicon = extendLexicon(lexicon, {
  keep: ["اسنوا"],
  synonyms: [["گوشی", "موبایل", "تلفن"]],
});
const analyzer = createAnalyzer({ profile: "full", lexicon: shopLexicon });
console.log(JSON.stringify(analyzer.analyze("موبایلها اسنوا", { mode: "query" }))); // => ["گوشی","اسنوا"]
```

Inputs are normalized automatically (Arabic letters, diacritics, and ZWNJ). Rebuild your search index whenever your custom lexicon changes.

## Framework integration patterns

Most static-site and docs frameworks already wrap one of the supported engines:

- **VitePress (MiniSearch):** pass `faMiniSearch({ profile: "full", lexicon })` inside VitePress's `themeConfig.search.options.miniSearch` (both `options` and `searchOptions`, keeping `prefix: true` if you want search-as-you-type).
- **Astro Starlight / Nextra (Pagefind):** run `npx fa-search-kit-pagefind dist --profile full --verbs lemma` after the framework build and before `npx pagefind --site dist`, and pass `fa.processTerm` and `fa.processResult` to Pagefind UI or your search dialog.
- **Fumadocs (Orama):** supply `components: { tokenizer: faTokenizer({ profile: "full", lexicon }) }` when constructing the Orama database (omit `language`). If you rely on Orama's prefix autocomplete while typing, set `exactTerms: false` and measure ranking on your catalog.
- **Search-as-you-type with rescue:** debounce queries (for example 200–300 ms) before calling `rescueSearch`, and discard stale responses when newer input arrives so mid-word keystrokes do not trigger spelling lookups.

## Common integration problems

- Full throws on startup: import `lexicon` explicitly and pass it with `profile: "full"`.
- Results change after a deployment: compare index/query configuration and package versions, then rebuild and deploy compatible artifacts together.
- Pagefind shows stems or a strange title: annotate before indexing and call `processResult` after fetching each result. Confirm the original page is tagged `fa`.
- Pagefind has no expected pages: check `data-pagefind-body`, ignore markers, generated bundle URL, HTTP delivery, and build errors.
- MiniSearch loses variants: merge `fa.searchOptions` when adding your settings.
- Orama rejects configuration: omit `language` with the custom tokenizer; do not use its `exact: true` as a substitute for `exactTerms`.
- FlexSearch misses compound parts: use synchronous `faDocument` writes, not `faEncode` or workers/async writes when you need index alternatives.
- Lunr behaves differently on queries: call `fa.search`, not `index.search`.
- Rescue makes no useful suggestion: inspect the collected vocabulary, `isKnown`, network failures, and whether the candidate actually returns results. Absence of a suggestion is a supported outcome.

## Validate documentation locally

From this repository, run `npm run build`, `npm run typecheck`, `npm test`, `npm run size`, and `npm run docs:check`. The docs checker validates navigation, metadata, locale parity, links, public imports, and the recorded outputs of runnable snippets; browser snippets are bundled but require a live UI for end-to-end behavior. `npm run smoke:pack` checks a fresh tarball consumer and the Pagefind CLI.
