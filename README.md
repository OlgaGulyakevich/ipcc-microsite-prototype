# IPCC report microsite prototype

**Unofficial prototype. Not an IPCC product.** No IPCC or WMO logos are used; every page carries this line and a `noindex` tag.

An independent study of IPCC report microsites, AR7 and the Special Report on Cities. One Astro template with a theme per report, shown on real pages in three visual directions.

[![The overview page: one template, three report themes](docs/overview-2026-12.webp)](https://olgagulyakevich.github.io/ipcc-microsite-prototype/)

**Live:** [olgagulyakevich.github.io/ipcc-microsite-prototype](https://olgagulyakevich.github.io/ipcc-microsite-prototype/), start at the overview.

## What it redesigns

The IPCC gives each report its own microsite on ipcc.ch. AR7 reports are not out yet, so the prototype redesigns three AR6 report sites and fills them with their own AR6 texts, as a template for AR7.

| Original on ipcc.ch | The redesign | Theme |
| --- | --- | --- |
| [AR6 Working Group I](https://www.ipcc.ch/report/ar6/wg1/) | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/chapter-1/) · [français](https://olgagulyakevich.github.io/ipcc-microsite-prototype/fr/wg1/) · [русский](https://olgagulyakevich.github.io/ipcc-microsite-prototype/ru/wg1/) | A, editorial |
| [AR6 Working Group II](https://www.ipcc.ch/report/ar6/wg2/) | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg2/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg2/chapter-1/) | B, data first |
| [AR6 Synthesis Report](https://www.ipcc.ch/report/ar6/syr/), its statements on cities | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/cities/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/cities/chapter-1/) | C, cover first, for the Special Report on Cities in AR7 |

## The AR6 sites today, and what changes

Two AR6 report pages against the prototype’s report home and chapter, measured the same way.

| | AR6 today ([Synthesis Report](https://www.ipcc.ch/report/ar6/syr/), [Working Group I](https://www.ipcc.ch/report/ar6/wg1/)) | This prototype ([report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/), [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/chapter-1/)) |
| --- | --- | --- |
| Built on | Gatsby 4.19.2 (July 2022) and 4.25.5 (February 2023) | Astro 7, static files for any LAMP host |
| Third-party servers contacted on page open | 16 and 13–14: two icon-font CDNs, Google Fonts for Roboto (IPCC Sans itself is on the site), YouTube, analytics, a session recorder | 0: fonts and icons served from the site |
| Page weight on first load | 7.0–7.2 and 5.1–5.6 MB unpacked, 2.3–2.4 and 1.9–2.0 MB over the network | 227 KB report, 300 KB chapter unpacked; 144 and 204 KB over the network |
| JavaScript on first load | 5.4–5.6 and 4.2–4.7 MB unpacked, 1.7 and 1.4–1.5 MB over the network. The site’s own code is under 1 MB; the rest is the YouTube player, Google Tag Manager loading the same library up to five times, and Hotjar on Working Group I | No script file: 7 KB inline on the report, 12 KB on a chapter |
| Video | The YouTube player loads on page open (Synthesis Report) | Loads on click, from `youtube-nocookie.com` |
| Skip link and `<main>` | Neither | Both, and every page works from the keyboard |
| Links with no accessible name | 5: the logo and the social icons | 0, checked by axe on every page |
| Languages | The page in English only, no `hreflang` | `/en/ /fr/ /ru/` with `hreflang`; report text only from official IPCC translations |

The AR6 pages were checked on 7 December 2026, the prototype again on 11 December 2026 after its redesign. Both were measured with Playwright on a phone: the first load plus 5 seconds, two runs per page. The prototype’s script is `scripts/measure-weight.ts`. The AR6 numbers change from load to load, so they are ranges; the prototype gave the same numbers both times. Unpacked is what the browser parses, over the network is what it downloads. The desktop request got a bot check instead of the page, so these are the phone numbers.

The prototype has no analytics. A real build would add one tag, loaded after the page.

What works on AR6 stays: the short menu, the static build, and the Summary for Policymakers one click from the landing page.

## Three directions on one template

| Direction | Report | Character | Pages |
| --- | --- | --- | --- |
| A, editorial | Working Group I | A quiet sheet on a grey backdrop, serif text, mono labels, one accent in a few small places | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/chapter-1/) |
| B, data first | Working Group II | White and dense, numbers and charts lead | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg2/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg2/chapter-1/) |
| C, cover first | Special Report on Cities | The generated cover and the report colour set the tone, phone first | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/cities/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/cities/chapter-1/) |

The [Components](https://olgagulyakevich.github.io/ipcc-microsite-prototype/ui-kit/) page shows every component and its states in each theme. The dark bar on top links the overview, the three themes and the components.

## Reading aids

| For the reader | How | Without JavaScript |
| --- | --- | --- |
| Know where you are in a long chapter | Contents as lines, the current section marked; on a phone, a pill that names the section | A list of links |
| Read IPCC confidence language in place | *High confidence*, *very likely* explained in the line | A link to “Terms on this page” |
| See which figure the text means | “Figure 1.2” grows a preview | A link to the figure |
| Use a figure in a slide or an article | Lightbox on the native `<dialog>`, PNG and SVG download | The SVG file opens |
| Compare emissions scenarios | One bar per scenario against the 1.5 and 2 °C goals, the numbers on demand | Works as is: a native `<details>` |
| Check where a finding comes from | Statement cards with the SPM code, confidence and a link to the section | Same |
| Watch the video without tracking | Click to load | A link to YouTube |

## What the template guarantees

- Every page works without JavaScript and from the keyboard: skip link, `<main>`, named links and buttons, visible focus.
- The build stops on a figure without alt text, a PDF without size and page count, or a French or Russian statement that is not from an official IPCC translation. Interface words, such as the line that says what a number means, are the prototype’s own.
- Fonts under the SIL Open Font License, subset to Latin and Cyrillic; icons as inline SVG, no icon font.
- Colours from ipcc.ch. The Working Group I blue is darkened from 3.3:1 to 6:1 to pass AA as text, and the three accents share one OKLCH lightness, so one contrast check covers every theme.
- Reduced motion softens movement to fades.

## Content and editing

Statements are quoted verbatim from the AR6 Working Group I and Synthesis Report Summaries for Policymakers, each with its code and a link to the source PDF. Charts are redrawn from IPCC numbers and labelled as such; no IPCC figure or cover art is used. Editors would work in a Git-based CMS (Decap or Sveltia) at `/admin`, not part of this prototype; the schema is in `src/content/schemas.ts`.

## Run and check

```bash
npm install
npm run dev          # local site
npm run build        # static site in dist/
npm run check:full   # types, lint, schema tests, build, Playwright and axe on every page, optikit check
```

Astro 7, TypeScript strict, plain CSS with design tokens, Vitest, Playwright with axe-core. Deployed on GitHub Pages.
