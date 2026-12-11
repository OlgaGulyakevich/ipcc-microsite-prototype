# IPCC report microsite prototype

**Unofficial prototype. Not an IPCC product.** No IPCC or WMO logos are used; every page carries this line and a `noindex` tag.

An independent redesign study of IPCC report microsites: one Astro template with a theme per report. AR7 reports are not out yet, so the template is shown on three AR6 report sites, filled with their own AR6 texts.

[![Before and after, the first screen of the AR6 Working Group I page: ipcc.ch on a laptop and a phone, then the redesign in theme A on the same two](docs/before-after-a-2026-12.webp)](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/)

[![Before and after, the chapters of the same page on a laptop and a phone](docs/before-after-a-chapters-2026-12.webp)](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/)

**Live:** [olgagulyakevich.github.io/ipcc-microsite-prototype](https://olgagulyakevich.github.io/ipcc-microsite-prototype/), start at the overview. The [Components](https://olgagulyakevich.github.io/ipcc-microsite-prototype/ui-kit/) page shows every part in each theme and state.

[![The overview page: one template, three report themes](docs/overview-2026-12.webp)](https://olgagulyakevich.github.io/ipcc-microsite-prototype/)

## What it redesigns

| Original on ipcc.ch | The redesign | Theme |
| --- | --- | --- |
| [AR6 Working Group I](https://www.ipcc.ch/report/ar6/wg1/) | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/chapter-1/) · [français](https://olgagulyakevich.github.io/ipcc-microsite-prototype/fr/wg1/) · [русский](https://olgagulyakevich.github.io/ipcc-microsite-prototype/ru/wg1/) | A, editorial: a quiet serif sheet, the statement first |
| [AR6 Working Group II](https://www.ipcc.ch/report/ar6/wg2/) | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg2/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg2/chapter-1/) | B, data first: the headline numbers beside the statement |
| [AR6 Synthesis Report](https://www.ipcc.ch/report/ar6/syr/), its statements on cities | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/cities/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/cities/chapter-1/) | C, cover first: the report colour and a large cover, phone first |

## Measured against the originals

| | AR6 Synthesis Report and Working Group I | Prototype report and chapter |
| --- | --- | --- |
| Built on | Gatsby 4.19.2 (July 2022) and 4.25.5 (February 2023) | Astro 7, static files for any host |
| Third-party servers on page open | 16 and 13–14: two icon-font CDNs, Google Fonts, YouTube, analytics, a session recorder | 0 |
| Page weight, unpacked | 7.0–7.2 and 5.1–5.6 MB | 227 and 300 KB |
| Page weight, over the network | 2.3–2.4 and 1.9–2.0 MB | 144 and 204 KB |
| JavaScript | 1.7 and 1.4–1.5 MB over the network, most of it the YouTube player, Google Tag Manager and Hotjar | No script file; 7 and 12 KB inline |
| Video | The YouTube player loads on page open | Loads on click, from `youtube-nocookie.com` |
| Skip link and `<main>` | Neither | Both |
| Links with no accessible name | 5 | 0, checked by axe on every page |
| Languages | English only, no `hreflang` | `/en/ /fr/ /ru/` with `hreflang` |

Measured with Playwright on a phone: the first load plus 5 seconds, two runs per page. AR6 was measured on 7 December 2026, the prototype on 11 December 2026 with `scripts/measure-weight.ts`. The AR6 numbers vary between loads, so they are ranges. Unpacked is what the browser parses; over the network is what it downloads. The prototype has no analytics; a real build would add one tag, loaded after the page.

Kept from AR6: the short menu, the static build, and the Summary for Policymakers one click from the report page.

## Reading aids

| For the reader | How | Without JavaScript |
| --- | --- | --- |
| Know where you are in a long chapter | Contents as lines, the current section marked; on a phone, a pill that names it | A list of links |
| Read IPCC confidence language in place | *High confidence*, *very likely* explained in the line | A link to “Terms on this page” |
| See which figure the text means | “Figure 1.2” grows a preview | A link to the figure |
| Use a figure in a slide or an article | Full screen on the native `<dialog>`, PNG and SVG download | The SVG file opens |
| Compare emissions scenarios | One bar per scenario against the 1.5 and 2 °C goals, the numbers on demand | Works as is: a native `<details>` |
| Check where a finding comes from | Every statement card leads to its section of the chapter | Same |
| Watch the video without tracking | Click to load | A link to YouTube |

## What the template guarantees

- Every page works without JavaScript and from the keyboard: skip link, `<main>`, named links and buttons, visible focus.
- The build stops on a figure without alt text, a PDF without size and page count, or a French or Russian statement that is not from an official IPCC translation.
- Statements are quoted verbatim, each with its SPM code and a link to the source PDF. Charts are redrawn from IPCC numbers and labelled as such; no IPCC figure or cover art is used.
- Colours from ipcc.ch, the Working Group I blue darkened from 3.3:1 to 6:1 to pass AA as text. Fonts under the SIL Open Font License, served from the site; icons as inline SVG.
- Reduced motion softens movement to fades.

Editors would work in a Git-based CMS (Decap or Sveltia), not part of this prototype; the content schema is in `src/content/schemas.ts`.

## Run and check

```bash
npm install
npm run dev          # local site
npm run build        # static site in dist/
npm run check:full   # types, lint, schema tests, build, Playwright and axe on every page, optikit check
```

Astro 7, TypeScript strict, plain CSS with design tokens, Vitest, Playwright with axe-core. Deployed on GitHub Pages.
