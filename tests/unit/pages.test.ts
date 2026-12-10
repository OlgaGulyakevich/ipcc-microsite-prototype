import { describe, expect, it } from "vitest";
import { formatPages } from "../../src/lib/i18n.ts";

// A page count reads as words in each language; Russian has three forms after a number.
describe("formatPages", () => {
  it("uses the three Russian forms", () => {
    expect(formatPages(1, "ru")).toBe("1 страница");
    expect(formatPages(32, "ru")).toBe("32 страницы");
    expect(formatPages(48, "ru")).toBe("48 страниц");
    expect(formatPages(2409, "ru")).toBe("2409 страниц");
  });
  it("says page or pages in English and French", () => {
    expect(formatPages(1, "en")).toBe("1 page");
    expect(formatPages(112, "en")).toBe("112 pages");
    expect(formatPages(308, "fr")).toBe("308 pages");
  });
});
