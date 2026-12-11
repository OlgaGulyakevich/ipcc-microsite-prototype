# IPCC report microsite prototype

**Unofficial prototype. Not an IPCC product.** A redesign of the IPCC AR6 report pages, one template with a theme per report.

## Before and after

The same Working Group I page, one part at a time, each pair at one scale.

![The first screen. ipcc.ch: the report's name over a world map in bright colours. The redesign: the report's main finding, its source, a button to all chapters and the Summary for Policymakers, a quiet relief beside them](docs/before-after-hero-2026-12.webp)

**The first screen.** A world map and the report's name, or what the report found, with the two ways in under it. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/)

![A document. ipcc.ch: a blue header and three buttons, Explore, Downloads, Figures. The redesign: one card with the file's format, size and pages on one line, its name and what it holds](docs/before-after-document-2026-12.webp)

**A document.** Three buttons on every document, or one card that opens the PDF, its facts on one line. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-documents)

![A chapter. ipcc.ch: a photograph of trees at sunset, the chapter's title, a sentence and three buttons. The redesign: a drawing of what the chapter found, temperatures by decade, and its title](docs/before-after-chapter-2026-12.webp)

**A chapter.** A photograph and three buttons, or a drawing of what the chapter found, made from its own figures. The whole card opens it. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-chapters)

![An annex. ipcc.ch: a tile with the annex's name and a download button. The redesign: one row with the name, the size and the pages](docs/before-after-annex-2026-12.webp)

**An annex.** A tile and a button for each of twelve files, or a row with its size and pages: all twelve fit on one phone screen. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-annexes)

![A chapter on a phone. ipcc.ch: a photograph, the title, a sentence and three buttons stacked, with the Feedback tab over the text. The redesign: one row with a small drawing, the chapter's number and title, and one arrow](docs/before-after-phone-chapter-2026-12.webp)

**A chapter on a phone.** Three buttons stacked under each of the twelve chapters and the Atlas, or one row with one arrow. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-chapters)

## What it redesigns

| Original on ipcc.ch | The redesign | Theme |
| --- | --- | --- |
| [AR6 Working Group I](https://www.ipcc.ch/report/ar6/wg1/) | [report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/) · [chapter](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/chapter-1/) · [français](https://olgagulyakevich.github.io/ipcc-microsite-prototype/fr/wg1/) · [русский](https://olgagulyakevich.github.io/ipcc-microsite-prototype/ru/wg1/) | A, editorial: a quiet serif sheet, the statement first |

## Where the density went

The original is not short of content; it shows all of it at once, at one weight. The redesign keeps every way in and decides what comes first.

| On ipcc.ch | In the redesign | Why |
| --- | --- | --- |
| Three buttons under each of the 13 chapters: Explore, Downloads, Figures | One card per chapter, the whole card opens it, with a drawing of what the chapter found and its own figures from the Executive Summary | One target per thing; the picture says what is inside before the click |
| A photograph over each chapter | The drawings above, in the page’s two blues | A photo of a glacier says “climate”, not “this chapter” |
| A figure on a gallery page, then on a page of its own | The figure stays in the chapter text; full screen, PNG and SVG, and its numbers open in place. The full gallery is one link in the footer | The reader keeps their place in the text |
| FAQ, fact sheets, atlas, press and data as boxed buttons in the page | One menu in the header and one list in the footer | The page leads into the report; the rest is one tap away |
| A Feedback tab fixed over the text on every screen | A button in the header that opens a short form in place; on a phone, a row in the menu | Nothing covers what is being read |

The template is a kit: a report shows the sections it has. The Working Group I page on ipcc.ch has no video; the redesign shows the section because other report pages have one, and it leaves when a report has none.

## Only on the phone

- The menu sits on the right, under the thumb, and opens as a sheet with the languages and the feedback form inside.
- Chapters become rows: the drawing, the number, the title and one arrow, all on one vertical line with the document rows and the FAQ.
- The two main actions stand full width, 44 px tall, 48 px below the statement so they read as the way on.
- Taps answer at once: no grey flash, no 300 ms wait, no hover that sticks after a tap.
- A chapter shows where you are in a pill at the bottom, with the section’s name.

## How it was refined

Each round named the problems first, then changed them one at a time and measured again. Some of the turns:

- **Arrows beside links.** A 24 px arrow turned 45° left 40% of its box as ink: a speck half a word away. Redrawn to fill its box, then the diagonal itself was dropped, too steep beside the words. Three variants side by side; the straight arrow won.
- **Header buttons.** Equal padding by the box read uneven by eye, because a chevron’s tip carries almost no ink. Compared 16, 14 and 12 px on the icon’s side; 14 kept.
- **One right edge.** The hero picture, the header and the chapter cards were measured against each other; the language button stood 32 px past the column. On a phone every arrow and plus now shares one vertical line, checked at 390 and 430 px.
- **Fewer arrows.** An earlier version put an arrow after every link: 23 at rest on a wide screen. Now the arrow comes where the pointer is, and a phone keeps it on the rows that lead away.
- **Document cards.** The page count sat under the description at its size and read as its last sentence. All of a file’s facts now share one quiet line: “PDF · 3.4 MB · 32 pages”.
- **The statement band.** It ran 24 px wider than the page and its heading stood left of the cards' text. Both put on the column’s lines.
- **What a test caught.** A layout test found statement codes 2 px apart on cards with and without a confidence pill; an axe run found an empty footer menu with the same name as the chapter contents. Both fixed at the cause.

## Measured against the original

| | AR6 Working Group I page | Prototype page |
| --- | --- | --- |
| Built on | Gatsby 4.25.5 (February 2023) | Astro 7, static files for any host |
| Third-party servers on page open | 13–14: two icon-font CDNs, Google Fonts, YouTube, analytics, a session recorder | 0 |
| Page weight over the network | 1.9–2.0 MB | 144 KB |
| JavaScript | 1.4–1.5 MB, most of it the YouTube player, Google Tag Manager and Hotjar | No script file; 7 KB inline |
| Video | The YouTube player loads on page open | Loads on click, from `youtube-nocookie.com` |
| Skip link and `<main>` | Neither | Both |
| Links with no accessible name | 5 | 0, checked by axe on every page |
| Languages | English only, no `hreflang` | `/en/ /fr/ /ru/` with `hreflang` |

Measured with Playwright on a phone: the first load plus 5 seconds, two runs per page, cache off. AR6 on 7 December 2026, the prototype with `scripts/measure-weight.ts`. The prototype has no analytics; a real build would add one tag, loaded after the page.

## What the template guarantees

- No IPCC or WMO logos; every page carries the line “Unofficial prototype. Not an IPCC product.” and a `noindex` tag.
- Every page works without JavaScript and from the keyboard: skip link, `<main>`, named links and buttons, visible focus.
- The build stops on a figure without alt text, a PDF without size and page count, or a French or Russian statement that is not from an official IPCC translation.
- Statements are quoted verbatim, each with its SPM code and a link to the source PDF. Charts are redrawn from IPCC numbers and labelled as such.
- Reduced motion softens movement to fades.

## Run and check

Design and front end, solo, self-initiated · November to December 2026 · Astro 7, TypeScript, plain CSS · Playwright and axe on every page

```bash
npm install
npm run dev          # local site
npm run check:full   # types, lint, schema tests, build, Playwright and axe on every page, optikit check
```
