# IPCC report microsite prototype

**Unofficial prototype. Not an IPCC product.** A redesign of the IPCC AR6 report pages: one design system and three themes on it, one per report. Theme A, for Working Group&nbsp;I, is done; themes B and C are in progress.

## On a phone

The same Working Group&nbsp;I page, ipcc.ch against the redesign. Most people open it on a phone, where the difference is widest: four places, one screen each.

![The first screen on a phone. ipcc.ch: a world map, the report's name and a paragraph about it, the Feedback tab over the text, the Summary for Policymakers below. The redesign: the report's finding, its source, the two ways in](docs/phone-top-2026-12.webp)

**The first screen.** ipcc.ch describes the report under a map, a Feedback tab over the words. The redesign opens with what the report found, the first statement of its Summary for Policymakers word for word, and the two ways in. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/)

![Documents on a phone. ipcc.ch: two documents fill the screen, each with a blue header, a paragraph and three buttons stacked. The redesign: all three documents, one line each with format, size and pages, and the next section under them](docs/phone-docs-2026-12.webp)

**Documents.** Two documents to a screen, each with three buttons stacked, or all three on one line each, the next section already in view. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-documents)

![Chapters on a phone. ipcc.ch: a photograph, a sentence and three buttons stacked for each chapter. The redesign: chapter 1 as a card with its drawing and the same sentence, then one row per chapter with a small drawing, its number and title](docs/phone-ch-2026-12.webp)

**Chapters.** The same chapter 1 and its sentence from ipcc.ch. Three buttons stacked under each of the twelve chapters and the Atlas, or one row per chapter that opens as a whole. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-chapters)

![Annexes on a phone. ipcc.ch: four annexes on a screen, a download button under each. The redesign: all twelve annexes on one screen, as rows with size and pages](docs/phone-annex-2026-12.webp)

**Annexes.** Four files to a screen, a button under each, or all twelve on one screen with their size and pages. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-annexes)

## On a wide screen

The same page on a laptop, one element at a time, each pair at one scale.

![The first screen. ipcc.ch: the report's name over a world map in bright colours. The redesign: the report's main finding, its source, a button to all chapters and the Summary for Policymakers, a quiet relief beside them](docs/before-after-hero-2026-12.webp)

**The first screen.** A world map and the report's name, or what the report found, with the two ways in under it. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/)

![A document. ipcc.ch: a blue header and three buttons, Explore, Downloads, Figures. The redesign: one card with the file's format, size and pages on one line, its name and what it holds](docs/before-after-document-2026-12.webp)

**A document.** Three buttons on every document, or one card that opens the PDF, its facts on one line. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-documents)

![A chapter. ipcc.ch: a photograph of trees at sunset, the chapter's title, a sentence and three buttons. The redesign: a drawing of what the chapter found, temperatures by decade, and its title](docs/before-after-chapter-2026-12.webp)

**A chapter.** A photograph and three buttons, or a drawing of what the chapter found, made from its own figures. The whole card opens it. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-chapters)

![An annex. ipcc.ch: a tile with the annex's name and a download button. The redesign: one row with the name, the size and the pages](docs/before-after-annex-2026-12.webp)

**An annex.** A tile and a button for each of twelve files, or a row with its size and pages. [On ipcc.ch](https://www.ipcc.ch/report/ar6/wg1/) · [In the redesign](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/#h-annexes)

## Live

[The report](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/) · [Chapter&nbsp;1](https://olgagulyakevich.github.io/ipcc-microsite-prototype/en/wg1/chapter-1/) · [français](https://olgagulyakevich.github.io/ipcc-microsite-prototype/fr/wg1/) · [русский](https://olgagulyakevich.github.io/ipcc-microsite-prototype/ru/wg1/)

Chapter&nbsp;1 is built to show the chapter template. Its text is quoted from the Summary for Policymakers, and the page says so under its title.

## Two decisions

**A drawing, not a photograph.** ipcc.ch puts a photograph over each chapter: a glacier says “climate”, not “this chapter”. Each card draws what its chapter found, with figures from the chapter’s own Executive Summary. Lost: the photographs’ colour. The page is quieter for it.

**Sixty blue buttons, then one way in.** ipcc.ch sets more than 60 buttons in one blue at one size. Explore, Downloads and Figures stand under every document and chapter, Download under every annex, and nothing says which one is the way in. Here one dark button leads to the chapters, a quiet one to the Summary for Policymakers. A document or a chapter is a card that opens as a whole. An annex is a row with its size. Lost: one tap from the home page straight to a chapter's PDF.

## Measured against the original

| | ipcc.ch | Redesign |
| --- | --- | --- |
| Third-party servers on page open | 13–14 | 0 |
| Page weight over the network | 1.9–2.0&nbsp;MB | 257&nbsp;KB |
| Links with no accessible name | 5 | 0 |
| Languages | English | English, French, Russian |

Playwright on a phone, first load plus 5 seconds, cache off; ipcc.ch on 7 December 2026, the redesign on 12 December 2026.

## What the template guarantees

- No IPCC or WMO logos. Every page says “Unofficial prototype. Not an IPCC product.” and is kept out of search.
- Every page works without JavaScript and from the keyboard.
- Statements are quoted word for word with their SPM code. The build stops on a figure without alt text, or a French or Russian statement that is not from an official IPCC translation.

## Run and check

Design and front end, solo, self-initiated · November to December 2026 · Astro&nbsp;7, TypeScript, plain CSS

```bash
npm install
npm run dev          # local site
npm run check:full   # types, lint, tests, build, Playwright and axe on every page
```
