import { describe, expect, it } from "vitest";
import { headingTypo, typo } from "../../src/lib/typo.ts";

const NBSP = " ";
const WORD_JOINER = "⁠";

describe("typo keeps numbers with what belongs to them", () => {
  it("binds a unit after a closing bracket of a range", () => {
    expect(typo("1.09 [0.95 to 1.20] °C higher", "en")).toContain(`1.20]${NBSP}°C`);
  });

  it("binds a leading dash or minus to its number", () => {
    expect(typo("changed it by –0.2°C to +0.2°C", "en")).toContain(`–${WORD_JOINER}0.2`);
  });

  it("keeps a reference with its number", () => {
    expect(typo("Summary for Policymakers, footnote 4", "en")).toContain(`footnote${NBSP}4`);
    expect(typo("see Table SPM.1", "en")).toContain(`Table${NBSP}SPM`);
  });

  it("leaves a range dash between two numbers alone", () => {
    expect(typo("1850–1900", "en")).toBe("1850–1900");
  });
});

describe("typo keeps a one-letter English word off the end of a line", () => {
  it("binds the article a and an to the next word", () => {
    expect(typo("Each report has a home page and a sample chapter.", "en")).toBe(`Each report has a${NBSP}home page and a${NBSP}sample chapter.`);
    expect(typo("It is an open question.", "en")).toContain(`an${NBSP}open`);
  });

  it("leaves longer short words alone, so lines do not turn ragged", () => {
    expect(typo("the role of human influence in the climate", "en")).toBe("the role of human influence in the climate");
  });
});

describe("headingTypo", () => {
  it("keeps a hyphenated word whole in a heading", () => {
    expect(headingTypo("Scenario-based Projections and Near-term Information", "en")).toContain("Scenario-⁠based");
    expect(headingTypo("Scenario-based Projections and Near-term Information", "en")).toContain("Near-⁠term");
  });
});
