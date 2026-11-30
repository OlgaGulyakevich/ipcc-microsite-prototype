import { withBase } from "../lib/base.ts";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { figureHtml, readFigure } from "../lib/figure-html.ts";
import { t, type Lang } from "../lib/i18n.ts";
import { typo } from "../lib/typo.ts";

/**
 * Turns the light markup editors write in chapter Markdown into the reading aids:
 *   {A.1.2} at the start of a paragraph  → paragraph code label
 *   [high confidence](term:high-confidence) → first time: inline definition; later: italics,
 *                                            as IPCC typesets calibrated language
 *   [Figure 1.1](figure:wg1-observed-warming) → link to the figure with a preview card
 *   <div data-figure="id"></div>          → the figure itself
 * Every result is plain HTML that works without JavaScript.
 */

type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

// VFile from unified; only the Astro frontmatter slot is used here.
type FileLike = { data: object };
type AstroData = { astro?: { frontmatter?: Record<string, unknown> } };

type GlossaryItem = { id: string; term: string; definition: string };

const glossary = (): Map<string, GlossaryItem> => {
  const path = join(process.env.CONTENT_ROOT ?? "./src/content", "glossary.json");
  const items = existsSync(path) ? (JSON.parse(readFileSync(path, "utf-8")) as GlossaryItem[]) : [];
  return new Map(items.map((g) => [g.id, g]));
};

const el = (tagName: string, properties: Record<string, unknown>, children: Node[]): Node => ({
  type: "element",
  tagName,
  properties,
  children,
});
const text = (value: string): Node => ({ type: "text", value });
const raw = (value: string): Node => ({ type: "raw", value });

const textOf = (node: Node): string =>
  node.type === "text" ? (node.value ?? "") : (node.children ?? []).map(textOf).join("");

const CODE = /^\{([A-DАБВГ]\.\d+(?:\.\d+)?)\}\s*/;

export const rehypeIpcc = () => (tree: Node, file: FileLike) => {
  const data = file.data as AstroData;
  const frontmatter = data.astro?.frontmatter ?? {};
  const lang = (frontmatter["lang"] as Lang | undefined) ?? "en";
  const terms = glossary();
  const seenTerms = new Set<string>();
  const usedTerms: string[] = [];
  const l = t(lang);

  const transformInline = (node: Node, paragraph: { hasLookup: boolean }): Node[] => {
    if (node.type === "text") return [text(typo(node.value ?? "", lang))];
    if (node.type !== "element") return [node];

    const href = typeof node.properties?.["href"] === "string" ? (node.properties["href"] as string) : "";

    if (node.tagName === "a" && href.startsWith("term:")) {
      const id = href.slice(5);
      const entry = terms.get(id);
      if (!entry) throw new Error(`Chapter uses the term "${id}", but it is not in glossary.json.`);
      const label = textOf(node);
      if (seenTerms.has(id)) return [el("em", { className: ["calibrated"] }, [text(label)])];
      seenTerms.add(id);
      usedTerms.push(id);
      paragraph.hasLookup = true;
      return [
        el("a", { className: ["term"], href: `#term-${id}`, dataTerm: id }, [
          el("em", { className: ["calibrated"] }, [text(label)]),
        ]),
      ];
    }

    if (node.tagName === "a" && href.startsWith("figure:")) {
      const id = href.slice(7);
      const figure = readFigure(id);
      return [
        el("a", { className: ["fig-ref"], href: `#fig-${id}`, dataFigureRef: id }, [
          text(textOf(node)),
          el("span", { className: ["fig-ref__card"], ariaHidden: "true" }, [
            el("img", { src: withBase(`/figures/${id}.svg`), alt: "", width: 240, height: 135, loading: "lazy", decoding: "async" }, []),
            el("span", { className: ["fig-ref__title"] }, [text(`${l.figure} ${figure.number}. ${figure.title}`)]),
          ]),
        ]),
      ];
    }

    return [{ ...node, children: (node.children ?? []).flatMap((c) => transformInline(c, paragraph)) }];
  };

  const transformBlock = (node: Node): Node => {
    // Raw HTML from Markdown stays a raw string in this pipeline: <div data-figure="id"></div>.
    if (node.type === "raw") {
      const match = /^\s*<div data-figure="([\w-]+)"><\/div>\s*$/.exec(node.value ?? "");
      return match?.[1] ? raw(figureHtml(match[1], lang)) : node;
    }
    if (node.type !== "element") return node;

    if (node.tagName === "div" && typeof node.properties?.["dataFigure"] === "string") {
      return raw(figureHtml(node.properties["dataFigure"] as string, lang));
    }

    if (node.tagName === "p") {
      const children = [...(node.children ?? [])];
      let code: string | undefined;
      const first = children[0];
      if (first?.type === "text" && CODE.test(first.value ?? "")) {
        code = CODE.exec(first.value ?? "")?.[1];
        children[0] = text((first.value ?? "").replace(CODE, ""));
      }
      const paragraph = { hasLookup: false };
      const inner = children.flatMap((c) => transformInline(c, paragraph));
      const props: Record<string, unknown> = { ...node.properties };
      if (code) {
        props["id"] = `spm-${code.replace(/\./g, "-")}`;
        props["dataCode"] = code;
        // The space lives inside the code: read aloud and copied as "A.1 It is…", and when the code
        // hangs in the margin (an inline-block) the trailing space collapses, so no indent is left.
        inner.unshift(el("span", { className: ["spm-code"] }, [text(`${code} `)]));
      }
      const p = el("p", props, inner);
      return paragraph.hasLookup ? el("div", { className: ["lookup"] }, [p]) : p;
    }

    return { ...node, children: (node.children ?? []).map(transformBlock) };
  };

  tree.children = (tree.children ?? []).map(transformBlock);
  frontmatter["usedTerms"] = usedTerms;
};
