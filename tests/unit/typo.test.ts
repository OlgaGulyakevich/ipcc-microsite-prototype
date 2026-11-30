import { describe, expect, it } from "vitest";
import { typo } from "../../src/lib/typo.ts";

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
