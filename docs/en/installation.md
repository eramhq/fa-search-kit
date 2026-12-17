---
title: "Install fa-search-kit"
description: "Install fa-search-kit from npm with the search engine dependencies you need."
---

# Install fa-search-kit

Install `fa-search-kit` from npm (Node.js 22+ or any modern ESM browser bundler) alongside whichever search engine you use:

```sh
npm install fa-search-kit
npm install minisearch@7.2.0
```

Set `"type": "module"` in your application's `package.json` or use `.mjs` files for Node examples. Do not import files from `src/` or `dist/` directly; use the public package exports.

## Build from source

Contributors or offline setups can build and pack a local tarball from the repository (Node.js 22+; documentation validated with Node.js 24.8.0):

```sh
git clone https://github.com/eramhq/fa-search-kit.git
cd fa-search-kit
npm ci
npm run build
npm pack
```

`npm run build` creates `dist/`. Run it before packing: there is no automatic prepack build.

## Optional engine dependencies

The package has no runtime dependencies. Engine peers are optional and must be installed by the application that uses them:

| Engine | Declared peer range | Version tested here |
| --- | --- | --- |
| `pagefind` | `^1.5.0` | `1.5.2` |
| `@orama/orama` | `^3.1.0` | `3.1.18` |
| `minisearch` | `^7.0.0` | `7.2.0` |
| `flexsearch` | `^0.8.0` | `0.8.212` |
| `lunr` | `^2.3.0` | `2.3.9` |

Adapters accept hooks or the engine object; they do not install engines. Pagefind browser integration imports the generated `pagefind.js` bundle, and the optional UI rescue loads that bundle by URL.

## Browser requirements

Bundle public imports as ESM with your application's bundler. The source targets ES2022 and uses Unicode property escapes, `Map`, and typed arrays. Remote rescue vocabulary loading also uses `fetch`, `Response`, `Blob`, streams, and `DecompressionStream("gzip")`. There is no declared legacy-browser support matrix. Keep Node-only `/pagefind/build` and `/rescue/build` out of browser bundles. See [browser loading](browser-loading.md).
