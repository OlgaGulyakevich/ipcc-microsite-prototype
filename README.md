# IPCC report microsite prototype

**Unofficial prototype for a consultancy application. Not an IPCC product.** No IPCC or WMO logos are used; every page carries this line and a `noindex` tag.

A working sample for the IPCC report microsites consultancy (AR7 and the Special Report on Cities): one Astro template, a theme per report, shown in three visual directions. Built overnight and refined over a day, to show the approach of the technical proposal on real pages rather than in words.

[![The overview page: one template, three report themes](docs/overview.webp)](https://olgagulyakevich.github.io/ipcc-microsite-prototype/)

**Live:** [olgagulyakevich.github.io/ipcc-microsite-prototype](https://olgagulyakevich.github.io/ipcc-microsite-prototype/), start at the overview.

## The three directions

| Direction | Report theme | Character | Report home | Chapter |
| --- | --- | --- | --- | --- |
| A, editorial | Working Group I | A quiet sheet on a grey backdrop, serif text, mono labels, one accent colour in a few small places | `/en/wg1/` | `/en/wg1/chapter-1/` |
| B, data first | Working Group II | White and dense, numbers and charts lead, the statement steps back | `/en/wg2/` | `/en/wg2/chapter-1/` |
| C, cover first | Special Report on Cities | The generated cover and the report colour set the tone, short blocks, phone first | `/en/cities/` | `/en/cities/chapter-1/` |

The dark bar at the top of every page links the overview, the three reports and the UI kit; between pages its current tab slides to the new one. Each report keeps its own theme. The UI kit at `/ui-kit/` shows every component and its states, with a preview that restyles the kit in each theme and swaps the font pair (kept in the address, `?direction=b&type=city`). Overview screenshots: `npm run previews` against a running build.

## Reading aids, and the reader task each one solves

| Technique | Reader task | Without JavaScript |
| --- | --- | --- |
| Contents as lines, current section marked | Know where you are in a long chapter and jump to a section | Plain list of links |
| On a phone, a pill at the bottom names the current section; a press opens the contents, the arrow beside it goes to the top | Keep your place in a long chapter on a small screen | Contents stay as a list above the chapter |
| Calibrated term explained in the line (*high confidence*, *very likely*) | Understand IPCC confidence and likelihood language without leaving the sentence | Link to the term in “Terms on this page” |
| “Figure 1.2” in the text grows a preview | See which figure the text means before moving to it | Link to the figure |
| Figure lightbox on the native `<dialog>`, with PNG and SVG download | Read a figure large, download it in high resolution for a slide or an article | “Open full screen” opens the SVG file |
| Scenario chart with highlight and a data table | Compare emissions scenarios, read exact values, use a screen reader | Works as is: native radio buttons and CSS `:has()` |
| Space reserved for every figure (`aspect-ratio`) | Text does not jump while figures load | Same |
| Statement cards with the SPM code, confidence and a link to the chapter section, aligned row by row | Scan the headline findings and check where each one comes from | Same |
| Click-to-load video (`youtube-nocookie.com`) | Watch the report video without tracking or a heavy player on page open | Link to the video on YouTube |

## What the template guarantees

- Pages work without JavaScript. Scripts are inline and small: about 1 KB on every page (the theme from the address, the overview’s first entrance), about 8 KB on a chapter (lightbox, term definitions, contents marker and pill); the video player loads on click. Nothing loads from another host before the first click.
- Skip link, `<main>`, named links and buttons, heading order, visible focus, keyboard use throughout.
- Content collections with a schema: a figure without alt text or a PDF without file size and page count stops the build with a message an editor can act on. French and Russian text must come from an official IPCC translation, or the build stops.
- PDF links show size and page count.
- Languages: routes `/en/ /fr/ /ru/` with `hreflang`. Only languages with official IPCC text are published: the Working Group I home in French and Russian quotes the official translations of the AR6 WGI Summary for Policymakers. Layout uses logical CSS properties throughout.
- Fonts and icons are served from this site. Fonts under the SIL Open Font License (Source Serif 4, IBM Plex Sans and Mono, Manrope, Roboto Condensed), subset to Latin and Cyrillic woff2. Icons are inline SVG on one grid, no icon font.
- Colours: the neutrals and the Working Group I blue come from ipcc.ch. The blue is darkened from 3.3:1 to 6:1 so it passes AA as text, and the three report accents share one OKLCH lightness, so one contrast check covers every theme.
- A share image, title and description for every page; sitemap.
- Reduced motion softens movement to fades instead of removing feedback.

## Content

Statements are quoted verbatim from the AR6 Working Group I Summary for Policymakers (2021) and the AR6 Synthesis Report Summary for Policymakers (2023), each with its code and a link to the source PDF; footnote markers are removed. Sample chapters quote whole paragraphs of section A. Charts are redrawn for this prototype from IPCC numbers (Table SPM.1, statements A.1.2, A.1.7, A.2.1, A.4.2) and labelled as such; no IPCC figure or cover art is used. Covers are generated from a key per report: contour lines like isotherms.

## Editing

For editors, a Git-based headless CMS (Decap CMS or its successor Sveltia CMS) at `/admin`, not part of this prototype; the content schema it would follow is in `src/content/schemas.ts`.

## Run and check

```bash
npm install
npm run dev          # local site
npm run build        # static site in dist/
npm run assets       # re-render figure PNGs and share images (Playwright)
npm run check:fast   # types and lint
npm run check:full   # plus schema tests, build, Playwright and axe on every page, language and direction, optikit check
```

Stack: Astro 7 (static output), TypeScript strict, plain CSS with design tokens, Vitest, Playwright with axe-core. Deployed on GitHub Pages as static files; the same `dist/` folder uploads to any LAMP host.
